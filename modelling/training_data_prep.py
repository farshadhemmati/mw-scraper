import ta
import pandas as pd
import numpy as np
from jugaad_data.nse import stock_df
from datetime import date, timedelta

def prepare_training_data(symbol, loopback_months=12):
    end_date = date.today()
    start_date = end_date - timedelta(days=loopback_months * 30)

    df = stock_df(symbol=symbol, from_date=start_date, to_date=end_date, series="EQ")
    df = df.sort_values('DATE').reset_index(drop=True)

    df['returns'] = df['CLOSE'].pct_change()
    df['high_low_pct'] = (df['HIGH'] - df['LOW']) / df['LOW'] * 100
    df['close_open_pct'] = (df['CLOSE'] - df['OPEN']) / df['OPEN'] * 100

    df['sma_5'] = ta.trend.sma_indicator(df['CLOSE'], window=5)
    df['sma_20'] = ta.trend.sma_indicator(df['CLOSE'], window=20)
    df['rsi'] = ta.momentum.rsi(df['CLOSE'], window=14)
    df['macd'] = ta.trend.macd_diff(df['CLOSE'])
    df['bb_upper'], df['bb_lower'] = ta.volatility.bollinger_hband(df['CLOSE']), ta.volatility.bollinger_lband(df['CLOSE'])

    df['volume_sma'] = ta.trend.sma_indicator(df['VOLUME'], window=20)
    df['volume_ratio'] = df['VOLUME'] / df['volume_sma']

    df['price_position'] = (df['CLOSE'] - df['sma_20']) / df['sma_20'] * 100
    df['bb_position'] = (df['CLOSE'] - df['bb_lower']) / (df['bb_upper'] - df['bb_lower'])

    df['target_1d'] = df['returns'].shift(-1)
    df['target_3d'] = df['CLOSE'].pct_change(periods=-3)

    return df.dropna()
