import requests
from bs4 import BeautifulSoup
import json
import re
from datetime import datetime

def scrape_marketwatch_quote(symbol):
    """Scrape live quote data from MarketWatch."""
    try:
        url = f"https://www.marketwatch.com/investing/stock/{symbol.lower()}?countrycode=in"

        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.5",
            "Accept-Encoding": "gzip, deflate, br",
            "Cache-Control": "no-cache",
            "Pragma": "no-cache",
        }

        print(f"Scraping live data for {symbol} from: {url}")
        response = requests.get(url, headers=headers)

        if not response.ok:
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
                print(f"Found price with selector '{selector}': {price_text}")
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

        print(f"Live scraped data for {symbol}: {quote_data}")
        return quote_data

    except Exception as e:
        print(f"Error scraping quote for {symbol}: {e}")
        raise Exception(f"Failed to fetch live quote for {symbol}: {e}")

def save_live_data_to_json(symbol, data):
    """Save live data to JSON file for caching."""
    import os
    os.makedirs("live_data", exist_ok=True)

    filename = f"live_data/{symbol}_live.json"
    with open(filename, 'w') as f:
        json.dump(data, f, indent=2)

    print(f"Saved live data to {filename}")

def load_live_data_from_json(symbol):
    """Load live data from JSON file."""
    filename = f"live_data/{symbol}_live.json"
    try:
        with open(filename, 'r') as f:
            data = json.load(f)
        print(f"Loaded cached live data for {symbol}")
        return data
    except FileNotFoundError:
        return None
