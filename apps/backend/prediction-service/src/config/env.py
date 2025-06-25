import os
from typing import Optional

class Config:
    PORT: int = int(os.getenv("PORT", 8001))
    LOG_LEVEL: str = os.getenv("LOG_LEVEL", "INFO").upper()
    MODEL_DIR: str = os.getenv("MODEL_DIR", "models")
    LIVE_DATA_DIR: str = os.getenv("LIVE_DATA_DIR", "live_data")
    OLLAMA_URL: str = os.getenv("OLLAMA_URL", "http://localhost:11434")

config = Config()
