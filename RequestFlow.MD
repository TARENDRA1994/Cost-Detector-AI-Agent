## AI Cloud Cost Detective - Request Flow

```
①  User ─·─·─► React ─·─·─► FastAPI Auth ─·─·─► JWT (Amazon RDS PostgreSQL)

②  User selects AWS Resource Group ─·─·─► Python Backend

③  Python (Boto3) ─·─·─► AWS Compute Optimizer API ─·─·─► Fetches cost recommendations & unused resources

④  Python ─·─·─► FastAPI WebSocket ─·─·─► React (live progress)

⑤  Python ─·─·─► OpenAI API ─·─·─► Generates human-readable cost analysis & fixes from AWS data

⑥  Python ─·─·─► Amazon RDS (PostgreSQL) ─·─·─► Stores analysis history

⑦  React ◄·─·─·─ Final report with suggestions & fixes
```
