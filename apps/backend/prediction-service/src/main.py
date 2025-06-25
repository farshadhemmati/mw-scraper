from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from config.env import config
from config.logger import logger
from api.routes.analytics_routes import router as analytics_router

app = FastAPI(
    title="Stock Prediction Service",
    description="AI-powered stock prediction and portfolio analytics",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analytics_router)

@app.get("/")
async def root():
    return {"message": "Stock Prediction Service", "status": "running"}

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "prediction-service"}

if __name__ == "__main__":
    logger.info(f"Starting prediction service on port {config.PORT}")
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=config.PORT,
    )
