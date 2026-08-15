# AI Cloud Cost Detective - Backend

This is the FastAPI backend for the AI Cloud Cost Detective project. It handles fetching resources from AWS and analyzing them with OpenAI to provide cost-saving recommendations.

## Setup Instructions

### 1. Prerequisites
- Python 3.10+
- AWS CLI installed and configured (`aws configure`). Your AWS user needs permissions to read Resource Groups.
- An OpenAI API Key.

### 2. Installation

Navigate to this `backend` directory and install the required packages:

```bash
pip install -r requirements.txt
```

### 3. Environment Variables

Create a file named `.env` in this directory (you can copy `.env.example`) and fill in your details:

```env
OPENAI_API_KEY=sk-your-openai-api-key-here
DATABASE_URL=sqlite:///./cost_detective.db
```

*(Note: SQLite is used for local development so you do not need to install PostgreSQL yet).*

### 4. Running the Server

Start the FastAPI server using Uvicorn:

```bash
uvicorn main:app --reload
```

The API will be available at `http://127.0.0.1:8000`. You can view the interactive documentation at `http://127.0.0.1:8000/docs`.
