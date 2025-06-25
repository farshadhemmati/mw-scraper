import requests
from bs4 import BeautifulSoup
import json
import re
import pandas as pd
import ta
import os
import random
from datetime import datetime, date, timedelta
from jugaad_data.nse import stock_df
from config.env import config

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:121.0) Gecko/20100101 Firefox/121.0",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36 Edg/119.0.0.0",
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36"
]

def get_random_headers():
    """Get randomized headers with a random user agent."""
    return {
        "User-Agent": random.choice(USER_AGENTS),
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache",
        "Sec-Fetch-Dest": "document",
        "Sec-Fetch-Mode": "navigate",
        "Sec-Fetch-Site": "none",
        "Sec-Fetch-User": "?1",
        "Upgrade-Insecure-Requests": "1",
        "DNT": "1"
    }

def scrape_marketwatch_quote(symbol, max_retries=3):
    """Scrape live quote data from MarketWatch with retry logic."""
    for attempt in range(max_retries):
        try:
            url = f"https://www.marketwatch.com/investing/stock/{symbol.lower()}"
            headers = get_random_headers()

            response = requests.get(url, headers=headers, timeout=10)

            if not response.ok:
                if response.status_code == 401 and attempt < max_retries - 1:
                    print(f"401 error for {symbol}, retrying with different user agent... (attempt {attempt + 1})")
                    continue
                raise Exception(f"HTTP error! status: {response.status_code}")

            soup = BeautifulSoup(response.text, 'html.parser')

            price_selectors = [
                "bg-quote .value",
                ".intraday__price .value",
                ".quote__price .value",
                ".price-quote .value",
                "h2.intraday__price",
                ".intraday__price",
                '[data-module="IntraDay"] .value',
            ]

            current_price = 0
            for selector in price_selectors:
                element = soup.select_one(selector)
                if element:
                    price_text = element.get_text().strip()
                    try:
                        price = float(re.sub(r'[₹,\s]', '', price_text))
                        if price > 0:
                            current_price = price
                            break
                    except ValueError:
                        continue

            change_selectors = [
                "bg-quote .change--point--q .positive, bg-quote .change--point--q .negative",
                ".intraday__change .change--point--q",
                "bg-quote .change--point",
                ".intraday__change .change--point",
                ".quote__change .change--point",
                '[data-module="IntraDay"] .change--point',
            ]

            change = 0
            for selector in change_selectors:
                element = soup.select_one(selector)
                if element:
                    change_text = element.get_text().strip()
                    try:
                        change = float(re.sub(r'[₹,\s]', '', change_text))
                        break
                    except ValueError:
                        continue

            company_name_selectors = [
                "h1.company__name",
                ".symbol__name",
                ".company-name",
                "h1",
            ]

            company_name = symbol
            for selector in company_name_selectors:
                element = soup.select_one(selector)
                if element:
                    name_text = element.get_text().strip()
                    if len(name_text) > 2:
                        company_name = name_text
                        break

            previous_close = current_price - change if current_price > 0 and change != 0 else 0

            if current_price <= 0:
                if attempt < max_retries - 1:
                    print(f"Unable to extract price for {symbol}, retrying... (attempt {attempt + 1})")
                    continue
                raise Exception(f"Unable to extract current price for {symbol}")

            quote_data = {
                "symbol": symbol.upper(),
                "companyName": company_name,
                "currentPrice": current_price,
                "change": change,
                "changePercent": (change / previous_close * 100) if previous_close > 0 else 0,
                "previousClose": previous_close,
                "currency": "INR",
                "lastUpdated": datetime.now().isoformat()
            }

            return quote_data

        except Exception as e:
            if attempt == max_retries - 1:
                raise Exception(f"Failed to fetch live quote for {symbol} after {max_retries} attempts: {e}")
            print(f"Attempt {attempt + 1} failed for {symbol}: {e}")
            continue

def calculate_live_indicators(symbol, live_quote):
    """Calculate technical indicators using live data + recent historical data."""
    try:
        end_date = date.today() - timedelta(days=1)
        start_date = end_date - timedelta(days=60)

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

def save_live_data_to_json(symbol, data):
    """Save live data to JSON file for caching."""
    filename = f"{config.LIVE_DATA_DIR}/{symbol}_live.json"
    with open(filename, 'w') as f:
        json.dump(data, f, indent=2)
