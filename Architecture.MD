## AI Cloud Cost Detective - Architecture

```
                              ┌──────────────┐
                              │     USER     │
                              └──────┬───────┘
                                     │
                                     ▼
                           ┌───────────────────┐
                           │  REACT FRONTEND   │
                           └────────┬──────────┘
                                    :
                                    : Login / Signup
                                    ▼
                           ┌───────────────────┐
                           │  PYTHON BACKEND   │
                           │    (FastAPI)      │
                           │                   │
                           │  · Custom JWT Auth│
                           └───┬───────┬───┬───┘
                               :       :   :
                ┌──────────────┘       :   └──────────────┐
                :                      :                  :
                ▼                      ▼                  ▼
         ┌─────────────┐     ┌──────────────┐    ┌──────────────┐
         │ BOTO3 / AWS │     │   FASTAPI    │    │  OPENROUTER  │
         │     API     │     │  WEBSOCKET   │    │    API       │
         │             │     │  (Progress)  │    │ (Fallback    │
         │ Account-wide│     └──────┬───────┘    │  Free Models)│
         │    Scan     │            :            └──────┬───────┘
         └──────┬──────┘            :                   :
                :                   : Live updates      :
                ▼                   ▼                   :
         ┌─────────────┐   ┌───────────────┐            :
         │   AWS       │   │    REACT      │            :
         │ (EC2, S3,   │   │  (Progress    │            :
         │ RDS, EBS,   │   │   Tracker)    │            :
         │ ElasticIPs) │   └───────────────┘            :
         └─────────────┘                                :
                                                        ▼
                                                 ┌──────────────┐
                                                 │ AMAZON RDS   │
                                                 │ (PostgreSQL) │
                                                 │              │
                                                 │              │
                                                 │ · users      │
                                                 │ · analyses   │
                                                 └──────┬───────┘
                                                        :
                                                        : Stored results
                                                        ▼
                                                 ┌───────────────┐
                                                 │    REACT      │
                                                 │ (Final Report │
                                                 │  + JSON Down- │
                                                 │  load + Fixes)│
                                                 └───────────────┘
```
