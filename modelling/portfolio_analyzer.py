import pandas as pd
from typing import Dict, List

class PortfolioAnalyzer:
  def __init__(self, holdings: Dict[str, int]):
    """
    holdings: {'SYMBOL': quantity}
    e.g., {'SBIN': 100, 'RELIANCE': 50}
    """
    self.holdings = holdings
    self.predictions = {}
    self.current_prices = {}

  def add_prediction(self, symbol: str, predicted_return: float, current_price: float):
    """Add prediction for a stock."""
    self.predictions[symbol] = predicted_return
    self.current_prices[symbol] = current_price

  def calculate_portfolio_impact(self) -> pd.DataFrame:
    """Calculate predicted impact on portfolio."""
    results = []

    for symbol, quantity in self.holdings.items():
      if symbol in self.predictions:
        current_price = self.current_prices[symbol]
        predicted_return = self.predictions[symbol]

        predicted_price = current_price * (1 + predicted_return)
        position_value = quantity * current_price
        predicted_value = quantity * predicted_price
        impact = predicted_value - position_value

        results.append({
            'symbol': symbol,
            'quantity': quantity,
            'current_price': current_price,
            'predicted_return': predicted_return * 100,
            'predicted_price': predicted_price,
            'current_value': position_value,
            'predicted_value': predicted_value,
            'impact': impact
        })

    df = pd.DataFrame(results)
    total_impact = df['impact'].sum()

    print(f"Total Portfolio Impact: {total_impact:.2f}")
    return df
