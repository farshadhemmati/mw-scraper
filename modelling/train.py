import pandas as pd
from datetime import date
from training_data_prep import prepare_training_data
from stock_predictor import StockPredictor
from portfolio_analyzer import PortfolioAnalyzer

def main():
    print("📊 Preparing training data...")
    symbol = "SBIN"
    df = prepare_training_data(symbol, loopback_months=12)

    print(f"Data shape: {df.shape}")
    print(f"Date range: {df['DATE'].min()} to {df['DATE'].max()}")
    print("\nFeatures available:")
    print(df.columns.tolist())

    print("\n🤖 Training model...")
    predictor = StockPredictor(model_type='xgboost')
    predictor.train(df, target='target_1d')

    print("\n🔮 Making prediction...")

    latest_data = pd.DataFrame({
        'DATE': ["2025-06-22"],
        'SERIES': ["EQ"],
        'OPEN': [789.30],
        'HIGH': [798.55],
        'LOW': [786.60],
        'CLOSE': [796.15],
        'LTP': [796.15],
        'PREV. CLOSE': [788.45],
        'VWAP': [792.80],
        '52W H': [912.50],
        '52W L': [622.30],
        'VOLUME': [28500000],
        'VALUE': [2.26e+10],
        'NO OF TRADES': [185000],
        'SYMBOL': ['SBIN'],

        'returns': [(796.15 - 788.45) / 788.45],
        'high_low_pct': [(798.55 - 786.60) / 786.60 * 100],
        'close_open_pct': [(796.15 - 789.30) / 789.30 * 100],

        'sma_5': [792.50],
        'sma_20': [788.20],
        'rsi': [58.5],
        'macd': [0.85],
        'bb_upper': [805.30],
        'bb_lower': [775.10],

        'volume_sma': [25000000],
        'volume_ratio': [28500000 / 25000000],
        'price_position': [(796.15 - 788.20) / 788.20 * 100],
        'bb_position': [(796.15 - 775.10) / (805.30 - 775.10)],

        'target_1d': [None],
        'target_3d': [None]
    })
    print(f"Latest data for {symbol}:\n{latest_data}")
    prediction = predictor.predict(latest_data)

    print(f"Predicted 1-day return for {symbol}: {prediction[0]*100:.2f}%")

    print("\n💼 Testing portfolio analyzer...")
    holdings = {'SBIN': 100}
    # current_price = df['CLOSE'].iloc[-1]
    current_price = 796.15

    portfolio = PortfolioAnalyzer(holdings)
    portfolio.add_prediction(symbol, prediction[0], current_price)

    impact_df = portfolio.calculate_portfolio_impact()
    print("\nPortfolio Impact Analysis:")
    print(impact_df)

    print("\n💾 Saving model...")
    predictor.save_model(f'models/{symbol}_model.pkl')
    print(f"Model saved to models/{symbol}_model.pkl")

if __name__ == "__main__":
    main()
