from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session
import aws_scanner
import ai_analyzer
import models
import schemas
import auth
from database import engine, get_db
from fastapi.concurrency import run_in_threadpool
import json

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Cloud Cost Detective API")

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    region: str = "us-east-1"

@app.post("/api/auth/signup", response_model=schemas.Token)
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    
    hashed_password = auth.hash_password(user.password)
    new_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = auth.create_access_token(data={"sub": new_user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/auth/login", response_model=schemas.Token)
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    
    access_token = auth.create_access_token(data={"sub": db_user.username})
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/api/analyze")
async def analyze_resources(req: AnalyzeRequest):
    await broadcast_progress(json.dumps({"status": "progress", "message": f"Fetching entire AWS account inventory in region: {req.region}..."}))
    
    # 1. Fetch AWS resources (using run_in_threadpool since boto3 is synchronous)
    scan_result = await run_in_threadpool(aws_scanner.get_all_account_resources, req.region)
    if scan_result["status"] == "error":
        await broadcast_progress(json.dumps({"status": "error", "message": scan_result["message"]}))
        raise HTTPException(status_code=500, detail=scan_result["message"])
    
    resources = scan_result.get("resources", [])
    await broadcast_progress(json.dumps({"status": "progress", "message": f"Found {len(resources)} total resources. Analyzing with AI..."}))
    
    # 2. Analyze with OpenAI (using run_in_threadpool since openai is synchronous)
    analysis_result = await run_in_threadpool(ai_analyzer.analyze_cost, resources)
    
    if analysis_result["status"] == "error":
         await broadcast_progress(json.dumps({"status": "error", "message": analysis_result["message"]}))
         raise HTTPException(status_code=500, detail=analysis_result["message"])
         
    await broadcast_progress(json.dumps({"status": "completed", "message": "Analysis completed successfully!"}))
         
    return {
        "status": "success",
        "scanned_resources_count": len(resources),
        "report": analysis_result["analysis"]
    }

@app.get("/")
def read_root():
    return {"message": "AI Cloud Cost Detective API is running"}

# Active WebSocket connections
active_connections: list[WebSocket] = []

@app.websocket("/ws/progress")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)
    try:
        while True:
            # Keep the connection alive, waiting for frontend messages if any
            data = await websocket.receive_text()
    except WebSocketDisconnect:
        active_connections.remove(websocket)

# Helper function to broadcast progress
async def broadcast_progress(message: str):
    for connection in active_connections:
        await connection.send_text(message)
