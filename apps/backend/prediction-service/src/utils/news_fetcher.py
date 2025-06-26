import json
import os
import asyncio
import time
import re
import random
from typing import List, Dict, Optional
import httpx
from datetime import datetime, timedelta
from bs4 import BeautifulSoup

from config.env import config
from config.logger import logger

class NewsFetcher:
    def __init__(self):
        self.news_cache_dir = "news_cache"
        os.makedirs(self.news_cache_dir, exist_ok=True)
        self.cache_expiry_hours = 2
        self.bing_news_url = "https://www.bing.com/news/search"

    USER_AGENTS = [
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0"
    ]

    def get_random_headers(self):
        """Get randomized headers with a random user agent."""
        return {
            "User-Agent": random.choice(self.USER_AGENTS),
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

    def get_cache_path(self, symbol: str) -> str:
        return f"{self.news_cache_dir}/{symbol.upper()}_news.json"

    def is_cache_valid(self, cache_path: str) -> bool:
        """Check if cached news is still valid (within 2 hours)."""
        if not os.path.exists(cache_path):
            return False

        try:
            with open(cache_path, 'r') as f:
                cache_data = json.load(f)

            cache_time = datetime.fromisoformat(cache_data.get('timestamp', ''))
            return datetime.now() - cache_time < timedelta(hours=self.cache_expiry_hours)
        except Exception:
            return False

    def load_cached_news(self, symbol: str) -> Optional[List[Dict]]:
        """Load news from cache if valid."""
        cache_path = self.get_cache_path(symbol)
        if self.is_cache_valid(cache_path):
            try:
                with open(cache_path, 'r') as f:
                    cache_data = json.load(f)
                logger.info(f"Using cached news for {symbol}")
                return cache_data.get('news', [])
            except Exception as e:
                logger.error(f"Error loading cached news for {symbol}: {e}")
        return None

    def save_news_to_cache(self, symbol: str, news: List[Dict]):
        """Save news to cache with timestamp."""
        cache_path = self.get_cache_path(symbol)
        cache_data = {
            'timestamp': datetime.now().isoformat(),
            'symbol': symbol.upper(),
            'news': news
        }
        try:
            with open(cache_path, 'w') as f:
                json.dump(cache_data, f, indent=2)
            logger.info(f"Cached {len(news)} news articles for {symbol}")
        except Exception as e:
            logger.error(f"Error caching news for {symbol}: {e}")

    async def search_bing_news(self, query: str, limit: int = 3) -> List[Dict]:
        """Search for news using Bing News section with retry logic."""
        news_articles = []

        for attempt in range(3):
            try:
                headers = self.get_random_headers()

                async with httpx.AsyncClient(timeout=30.0, headers=headers) as client:
                    params = {
                        'q': f'{query} stock news',
                        'FORM': 'HDRSC7'
                    }

                    response = await client.get(self.bing_news_url, params=params)

                    if response.status_code == 401 and attempt < 2:
                        logger.warning(f"401 error for {query}, retrying with different user agent... (attempt {attempt + 1})")
                        await asyncio.sleep(2)
                        continue

                    if response.status_code != 200:
                        logger.error(f"Bing news search failed: {response.status_code}")
                        if attempt < 2:
                            await asyncio.sleep(2)
                            continue
                        return []

                    soup = BeautifulSoup(response.text, 'html.parser')

                    news_container = soup.find('div', {'class': 'algocore'})
                    if not news_container:
                        logger.warning("Could not find news container")
                        if attempt < 2:
                            continue
                        return []

                    news_cards = news_container.find_all('div', class_='news-card newsitem cardcommon')

                    extracted_count = 0
                    for card in news_cards:
                        if extracted_count >= limit:
                            break

                        try:
                            url = card.get('url') or card.get('data-url', '')
                            if not url or not url.startswith('http'):
                                continue

                            title_elem = card.find('a', class_='title')
                            if not title_elem:
                                continue
                            title = title_elem.get_text().strip()

                            snippet_elem = card.find('div', class_='snippet')
                            snippet = snippet_elem.get_text().strip() if snippet_elem else ''

                            source_elem = card.find('div', class_='source')
                            source = 'Bing News'
                            if source_elem:
                                source_link = source_elem.find('a')
                                if source_link:
                                    source = source_link.get_text().strip()

                            published_date = datetime.now().isoformat()
                            date_spans = card.find_all('span', tabindex='0')
                            for span in date_spans:
                                date_text = span.get_text().strip()
                                if any(word in date_text.lower() for word in ['ago', 'd', 'h', 'min', 'mon']):
                                    published_date = date_text
                                    break

                            full_content = await self.extract_article_content(client, url)

                            article = {
                                'title': title,
                                'text': full_content or snippet,
                                'description': snippet,
                                'url': url,
                                'publishedDate': published_date,
                                'symbol': query.upper(),
                                'source': source,
                                'uuid': f"bing_{extracted_count}_{int(time.time())}",
                                'entities': [],
                                'language': 'en',
                                'source_type': 'BING_NEWS'
                            }

                            news_articles.append(article)
                            extracted_count += 1

                            await asyncio.sleep(0.5)

                        except Exception as e:
                            logger.warning(f"Error processing news card: {e}")
                            continue

                    logger.info(f"Found {len(news_articles)} articles for query: {query}")
                    return news_articles

            except Exception as e:
                if attempt == 2:
                    logger.error(f"Error searching Bing for {query} after 3 attempts: {e}")
                    return []
                logger.warning(f"Attempt {attempt + 1} failed for {query}: {e}")
                await asyncio.sleep(2)

        return news_articles

    async def extract_article_content(self, client: httpx.AsyncClient, url: str) -> str:
        """Extract article content from URL."""
        try:
            response = await client.get(url, timeout=15.0)
            if response.status_code != 200:
                return ""

            soup = BeautifulSoup(response.text, 'html.parser')

            for script in soup(["script", "style", "nav", "header", "footer", "aside"]):
                script.decompose()

            content_selectors = [
                'article',
                '.article-content',
                '.post-content',
                '.entry-content',
                '.content',
                '[data-module="ArticleBody"]',
                '.story-body',
                '.article-body'
            ]

            content = ""
            for selector in content_selectors:
                elements = soup.select(selector)
                if elements:
                    content = ' '.join([elem.get_text().strip() for elem in elements])
                    break

            if not content:
                paragraphs = soup.find_all('p')
                content = ' '.join([p.get_text().strip() for p in paragraphs if len(p.get_text().strip()) > 50])

            content = re.sub(r'\s+', ' ', content).strip()
            return content[:2000]

        except Exception as e:
            logger.warning(f"Error extracting content from {url}: {e}")
            return ""

    async def get_company_news(self, company_name: str, symbol: str, metadata: Dict, limit: int = 3) -> List[Dict]:
        """Get news for a specific company."""
        search_queries = [
            f'"{company_name}" {symbol}',
            f'{company_name} stock',
            f'{symbol} stock news'
        ]

        all_news = []
        for query in search_queries:
            if len(all_news) >= limit:
                break

            news = await self.search_bing_news(query, limit * 2)

            for article in news:
                article['symbol'] = symbol.upper()
                article['company_name'] = company_name

            all_news.extend(news)

        seen_urls = set()
        unique_news = []
        for article in all_news:
            if article['url'] not in seen_urls:
                seen_urls.add(article['url'])
                unique_news.append(article)

        return unique_news[:limit]

    async def get_news(self, symbol: str, competitors: List[str] = None) -> List[Dict]:
        """Get news for symbol and competitors, using cache when possible."""
        cached_news = self.load_cached_news(symbol)
        if cached_news:
            return cached_news

        from .company_metadata import company_metadata
        metadata = await company_metadata.get_or_generate_metadata(symbol, symbol)

        company_name = metadata.get('name', symbol)
        all_news = []

        logger.info(f"Fetching news for {company_name} ({symbol})")
        company_news = await self.get_company_news(company_name, symbol, metadata, limit=3)
        all_news.extend(company_news)

        if competitors:
            competitor_symbols = competitors[:2]

            for competitor_symbol in competitor_symbols:
                try:
                    competitor_metadata = await company_metadata.get_or_generate_metadata(
                        competitor_symbol, competitor_symbol
                    )
                    competitor_name = competitor_metadata.get('name', competitor_symbol)

                    logger.info(f"Fetching competitor news for {competitor_name} ({competitor_symbol})")
                    competitor_news = await self.get_company_news(
                        competitor_name, competitor_symbol, competitor_metadata, limit=3
                    )

                    for article in competitor_news:
                        article['is_competitor_news'] = True
                        article['target_symbol'] = symbol.upper()

                    all_news.extend(competitor_news)

                except Exception as e:
                    logger.error(f"Error fetching news for competitor {competitor_symbol}: {e}")

        try:
            all_news.sort(key=lambda x: x.get('publishedDate', ''), reverse=True)
        except:
            pass

        if all_news:
            self.save_news_to_cache(symbol, all_news)
            logger.info(f"Fetched {len(all_news)} total relevant articles for {symbol} and competitors")
        else:
            logger.warning(f"No relevant news found for {symbol}")

        return all_news

news_fetcher = NewsFetcher()
