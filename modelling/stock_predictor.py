import joblib
import numpy as np
import xgboost as xgb
from sklearn.model_selection import train_test_split, TimeSeriesSplit
from sklearn.ensemble import RandomForestRegressor
from sklearn.metrics import mean_squared_error, mean_absolute_error

class StockPredictor:
  def __init__(self, model_type='xgboost'):
    self.model_type = model_type
    self.model = None
    self.feature_columns = None

  def train(self, df, target='target_1d'):
    """Train the model on historical data."""

    feature_columns = [
      'returns', 'high_low_pct', 'close_open_pct',
      'sma_5', 'sma_20', 'rsi', 'macd',
      'volume_ratio', 'price_position', 'bb_position'
    ]

    clean_df = df[feature_columns + [target]].dropna()
    X = clean_df[feature_columns]
    y = clean_df[target]

    tscv = TimeSeriesSplit(n_splits=5)

    if self.model_type == 'xgboost':
      self.model = xgb.XGBRegressor(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        random_state=42
      )
    elif self.model_type == 'random_forest':
      self.model = RandomForestRegressor(
        n_estimators=100,
        max_depth=10,
        random_state=42
      )

    self.model.fit(X, y)
    self.feature_columns = feature_columns

    cv_scores = []
    for train_index, val_index in tscv.split(X):
      X_train, X_val = X.iloc[train_index], X.iloc[val_index]
      y_train, y_val = y.iloc[train_index], y.iloc[val_index]

      temp_model = self.model.__class__(**self.model.get_params())
      temp_model.fit(X_train, y_train)

      pred = temp_model.predict(X_val)
      cv_scores.append(mean_squared_error(y_val, pred))

    print(f"CV MSE: {np.mean(cv_scores):.6f} (+/- {np.std(cv_scores) * 2:.6f})")

    return self

  def predict(self, df):
    """Predict next day returns."""
    if self.model is None:
      raise ValueError("Model has not been trained yet.")

    X = df[self.feature_columns]
    return self.model.predict(X)

  def save_model(self, filepath):
    """Save the trained model to a file."""
    joblib.dump({
      'model': self.model,
      'features': self.feature_columns,
      'model_type': self.model_type,
    }, filepath)
