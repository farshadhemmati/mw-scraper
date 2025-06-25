from fastapi import APIRouter
from api.dto.analytics import AnalyticsRequest, AnalyticsResponse, PortfolioAnalyticsRequest, PortfolioAnalyticsResponse
from api.handlers.analytics_handler import analytics_handler

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.post("/stock", response_model=AnalyticsResponse)
async def get_stock_analytics(request: AnalyticsRequest):
    """Get analytics for a single stock."""
    return await analytics_handler.get_stock_analytics(request)

@router.post("/portfolio", response_model=PortfolioAnalyticsResponse)
async def get_portfolio_analytics(request: PortfolioAnalyticsRequest):
    """Get analytics for a portfolio of stocks."""
    return await analytics_handler.get_portfolio_analytics(request)

@router.get("/health")
async def health_check():
    """Health check endpoint for analytics service."""
    return {"status": "healthy", "service": "analytics"}

@router.get("/models/{symbol}")
async def get_model_info(symbol: str):
    """Get information about a trained model for a symbol."""
    import os
    from ...config.env import config

    model_path = f"{config.MODEL_DIR}/{symbol.upper()}_model.pkl"

    if os.path.exists(model_path):
        stat = os.stat(model_path)
        return {
            "symbol": symbol.upper(),
            "model_exists": True,
            "model_size": stat.st_size,
            "last_modified": stat.st_mtime
        }
    else:
        return {
            "symbol": symbol.upper(),
            "model_exists": False
        }
