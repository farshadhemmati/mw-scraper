import sys
import json
import os
import joblib
import pandas as pd
import numpy as np
import ta
from datetime import date, timedelta
from training_data_prep import prepare_training_data
from stock_predictor import StockPredictor
from live_scraper import scrape_marketwatch_quote, save_live_data_to_json

def load_or_train_model(symbol):
    """Load existing model or train a new one."""
    model_path = f"models/{symbol}_model.pkl"
    os.makedirs("models", exist_ok=True)

    if os.path.exists(model_path):
        try:
            model_data = joblib.load(model_path)
            predictor = StockPredictor(model_type=model_data['model_type'])
            predictor.model = model_data['model']
            predictor.feature_columns = model_data['features']
            print(f"Loaded existing model for {symbol}")
            return predictor
        except Exception as e:
            print(f"Failed to load model for {symbol}: {e}")

    print(f"Training new model for {symbol}...")
    try:
        df = prepare_training_data(symbol, loopback_months=12)
        predictor = StockPredictor(model_type='xgboost')
        predictor.train(df, target='target_1d')
        predictor.save_model(model_path)
        print(f"Trained and saved new model for {symbol}")
        return predictor
    except Exception as e:
        raise Exception(f"Failed to train model for {symbol}: {e}")

def calculate_live_indicators(symbol, live_quote):
    """Calculate technical indicators using live data + recent historical data."""
    try:
        end_date = date.today() - timedelta(days=1)
        start_date = end_date - timedelta(days=60)

        from jugaad_data.nse import stock_df
        df = stock_df(symbol=symbol, from_date=start_date, to_date=end_date, series="EQ")

        if len(df) == 0:
            raise Exception(f"No historical data available for {symbol}")

        df = df.sort_values('DATE').reset_index(drop=True)

        live_row = {
            'DATE': date.today(),
            'OPEN': live_quote['currentPrice'],
            'HIGH': live_quote['currentPrice'],
            'LOW': live_quote['currentPrice'],
            'CLOSE': live_quote['currentPrice'],
            'PREV. CLOSE': live_quote['previousClose'],
            'VOLUME': df['VOLUME'].iloc[-1],
            'SYMBOL': symbol
        }

        live_df = pd.DataFrame([live_row])
        df = pd.concat([df, live_df], ignore_index=True)

        df['returns'] = df['CLOSE'].pct_change()
        df['high_low_pct'] = (df['HIGH'] - df['LOW']) / df['LOW'] * 100
        df['close_open_pct'] = (df['CLOSE'] - df['OPEN']) / df['OPEN'] * 100

        df['sma_5'] = ta.trend.sma_indicator(df['CLOSE'], window=5)
        df['sma_20'] = ta.trend.sma_indicator(df['CLOSE'], window=20)
        df['rsi'] = ta.momentum.rsi(df['CLOSE'], window=14)
        df['macd'] = ta.trend.macd_diff(df['CLOSE'])
        df['bb_upper'] = ta.volatility.bollinger_hband(df['CLOSE'])
        df['bb_lower'] = ta.volatility.bollinger_lband(df['CLOSE'])

        df['volume_sma'] = ta.trend.sma_indicator(df['VOLUME'], window=20)
        df['volume_ratio'] = df['VOLUME'] / df['volume_sma']

        df['price_position'] = (df['CLOSE'] - df['sma_20']) / df['sma_20'] * 100
        df['bb_position'] = (df['CLOSE'] - df['bb_lower']) / (df['bb_upper'] - df['bb_lower'])

        latest_data = df.iloc[-1:].copy()

        print(f"Calculated live indicators for {symbol}")
        print(f"Live price: {live_quote['currentPrice']}, RSI: {latest_data['rsi'].iloc[0]:.2f}")

        return latest_data, live_quote['currentPrice']

    except Exception as e:
        raise Exception(f"Failed to calculate live indicators for {symbol}: {e}")

def get_live_market_data(symbol):
    """Get live market data with technical indicators."""
    try:
        live_quote = scrape_marketwatch_quote(symbol)

        save_live_data_to_json(symbol, live_quote)

        latest_data, current_price = calculate_live_indicators(symbol, live_quote)

        return latest_data, current_price, live_quote

    except Exception as e:
        raise Exception(f"Failed to get live data for {symbol}: {e}")

def main():
    if len(sys.argv) != 4:
        print("Usage: python analytics_api.py <SYMBOL> <SHARES> <PURCHASE_PRICE>")
        sys.exit(1)

    symbol = sys.argv[1].upper()
    shares = int(sys.argv[2])
    purchase_price = float(sys.argv[3])

    try:
        latest_data, current_price, live_quote = get_live_market_data(symbol)

        predictor = load_or_train_model(symbol)

        prediction = predictor.predict(latest_data)
        predicted_return = float(prediction[0])

        predicted_price = current_price * (1 + predicted_return)

        purchase_value = shares * purchase_price
        current_value = shares * current_price
        predicted_value = shares * predicted_price

        impact = predicted_value - current_value

        total_return_from_purchase = ((predicted_price - purchase_price) / purchase_price) * 100
        current_return_from_purchase = ((current_price - purchase_price) / purchase_price) * 100

        print(f"Debug: {symbol}")
        print(f"Live company name: {live_quote['companyName']}")
        print(f"Purchase price: {purchase_price}")
        print(f"Current price (live): {current_price}")
        print(f"Previous close: {live_quote['previousClose']}")
        print(f"Today's change: {live_quote['change']} ({live_quote['changePercent']:.2f}%)")
        print(f"Predicted return: {predicted_return * 100:.2f}%")
        print(f"Predicted price: {predicted_price}")
        print(f"Current return from purchase: {current_return_from_purchase:.2f}%")
        print(f"Impact (change from current): {impact:.2f}")

        result = {
            "predicted_return": predicted_return * 100,
            "predicted_price": round(predicted_price, 2),
            "current_price": round(current_price, 2),
            "purchase_price": round(purchase_price, 2),
            "impact": round(impact, 2),
            "current_return_from_purchase": round(current_return_from_purchase, 2),
            "total_return_from_purchase": round(total_return_from_purchase, 2),
            "confidence": "medium",
            "model_used": "existing" if os.path.exists(f"models/{symbol}_model.pkl") else "new",
            "company_name": live_quote['companyName'],
            "live_change": live_quote['change'],
            "live_change_percent": live_quote['changePercent']
        }

        print(json.dumps(result))

    except Exception as e:
        error_result = {
            "error": str(e),
            "predicted_return": 0,
            "predicted_price": 0,
            "current_price": 0,
            "purchase_price": 0,
            "impact": 0,
            "current_return_from_purchase": 0,
            "total_return_from_purchase": 0,
            "confidence": "low"
        }
        print(json.dumps(error_result))
        sys.exit(1)

if __name__ == "__main__":
    main()
