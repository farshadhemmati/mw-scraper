from pydantic import BaseModel
from typing import Optional, List

class AnalyticsRequest(BaseModel):
    symbol: str
    shares: int = 1
    purchase_price: float

class PortfolioItem(BaseModel):
    symbol: str
    shares: int
    purchase_price: float

class PortfolioAnalyticsRequest(BaseModel):
    portfolio: List[PortfolioItem]

class AnalyticsResponse(BaseModel):
    symbol: str
    predicted_return: float
    predicted_price: float
    current_price: float
    purchase_price: float
    impact: float
    current_return_from_purchase: float
    total_return_from_purchase: float
    confidence: str
    model_used: str
    company_name: str
    live_change: float
    live_change_percent: float

class PortfolioAnalyticsResponse(BaseModel):
    analytics: List[AnalyticsResponse]
    total_portfolio_impact: float

class ErrorResponse(BaseModel):
    error: str
    details: Optional[str] = None
