from pydantic import BaseModel
from typing import List, Optional

class AnalyticsRequest(BaseModel):
    symbol: str
    shares: int
    purchase_price: float

class PortfolioItem(BaseModel):
    symbol: str
    shares: int
    purchase_price: float

class PortfolioAnalyticsRequest(BaseModel):
    portfolio: List[PortfolioItem]

class NewsAnalysis(BaseModel):
    sentiment_score: float
    relevance_score: float
    competitive_factor: float
    impact_score: float
    reasoning: str
    title: str
    url: str
    published_date: str
    source_symbol: str
    is_competitor_news: bool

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
    news_sentiment: Optional[List[NewsAnalysis]] = []
    overall_sentiment_score: Optional[float] = 0.0

class PortfolioAnalyticsResponse(BaseModel):
    analytics: List[AnalyticsResponse]
    total_portfolio_impact: float
