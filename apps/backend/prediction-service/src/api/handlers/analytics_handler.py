import os
import json
import joblib
import pandas as pd
from typing import Tuple, Dict, Any
from fastapi import HTTPException

from config.logger import logger
from utils.data_preparation import prepare_training_data
from utils.stock_prediction import StockPredictor
from utils.market_data import get_live_market_data
from config.env import config
from api.dto.analytics import AnalyticsRequest, AnalyticsResponse, PortfolioAnalyticsRequest, PortfolioAnalyticsResponse

class AnalyticsHandler:
    def __init__(self):
        os.makedirs(config.MODEL_DIR, exist_ok=True)
        os.makedirs(config.LIVE_DATA_DIR, exist_ok=True)

    def load_or_train_model(self, symbol: str) -> StockPredictor:
        """Load existing model or train a new one."""
        model_path = f"{config.MODEL_DIR}/{symbol}_model.pkl"

        if os.path.exists(model_path):
            try:
                model_data = joblib.load(model_path)
                predictor = StockPredictor(model_type=model_data['model_type'])
                predictor.model = model_data['model']
                predictor.feature_columns = model_data['features']
                logger.info(f"Loaded existing model for {symbol}")
                return predictor
            except Exception as e:
                logger.warning(f"Failed to load model for {symbol}: {e}")

        logger.info(f"Training new model for {symbol}...")
        try:
            df = prepare_training_data(symbol, loopback_months=12)
            predictor = StockPredictor(model_type='xgboost')
            predictor.train(df, target='target_1d')
            predictor.save_model(model_path)
            logger.info(f"Trained and saved new model for {symbol}")
            return predictor
        except Exception as e:
            logger.error(f"Failed to train model for {symbol}: {e}")
            raise HTTPException(status_code=500, detail=f"Failed to train model for {symbol}: {e}")

    async def get_stock_analytics(self, request: AnalyticsRequest) -> AnalyticsResponse:
        """Get analytics for a single stock."""
        symbol = request.symbol.upper()

        try:
            latest_data, current_price, live_quote = get_live_market_data(symbol)

            predictor = self.load_or_train_model(symbol)

            prediction = predictor.predict(latest_data)
            predicted_return = float(prediction[0])

            predicted_price = current_price * (1 + predicted_return)

            purchase_value = request.shares * request.purchase_price
            current_value = request.shares * current_price
            predicted_value = request.shares * predicted_price

            impact = predicted_value - current_value

            total_return_from_purchase = ((predicted_price - request.purchase_price) / request.purchase_price) * 100
            current_return_from_purchase = ((current_price - request.purchase_price) / request.purchase_price) * 100

            logger.info(f"Analytics completed for {symbol}: predicted return {predicted_return * 100:.2f}%")

            return AnalyticsResponse(
                symbol=symbol,
                predicted_return=round(predicted_return * 100, 2),
                predicted_price=round(predicted_price, 2),
                current_price=round(current_price, 2),
                purchase_price=round(request.purchase_price, 2),
                impact=round(impact, 2),
                current_return_from_purchase=round(current_return_from_purchase, 2),
                total_return_from_purchase=round(total_return_from_purchase, 2),
                confidence="medium",
                model_used="existing" if os.path.exists(f"{config.MODEL_DIR}/{symbol}_model.pkl") else "new",
                company_name=live_quote['companyName'],
                live_change=live_quote['change'],
                live_change_percent=live_quote['changePercent']
            )

        except Exception as e:
            logger.error(f"Analytics failed for {symbol}: {e}")
            raise HTTPException(status_code=500, detail=f"Analytics failed for {symbol}: {str(e)}")

    async def get_portfolio_analytics(self, request: PortfolioAnalyticsRequest) -> PortfolioAnalyticsResponse:
        """Get analytics for a portfolio of stocks."""
        results = []
        total_impact = 0.0

        for item in request.portfolio:
            try:
                analytics_request = AnalyticsRequest(
                    symbol=item.symbol,
                    shares=item.shares,
                    purchase_price=item.purchase_price
                )
                result = await self.get_stock_analytics(analytics_request)
                results.append(result)
                total_impact += result.impact
            except Exception as e:
                logger.error(f"Failed to get analytics for {item.symbol}: {e}")
                results.append(AnalyticsResponse(
                    symbol=item.symbol.upper(),
                    predicted_return=0,
                    predicted_price=0,
                    current_price=0,
                    purchase_price=item.purchase_price,
                    impact=0,
                    current_return_from_purchase=0,
                    total_return_from_purchase=0,
                    confidence="low",
                    model_used="error",
                    company_name=item.symbol,
                    live_change=0,
                    live_change_percent=0
                ))

        return PortfolioAnalyticsResponse(
            analytics=results,
            total_portfolio_impact=round(total_impact, 2)
        )

analytics_handler = AnalyticsHandler()
