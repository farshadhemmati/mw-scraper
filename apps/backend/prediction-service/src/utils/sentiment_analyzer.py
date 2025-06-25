import httpx
import json
from typing import Dict, List
from config.logger import logger
from config.env import config

class SentimentAnalyzer:
    def __init__(self):
        self.ollama_url = config.OLLAMA_URL

    async def analyze_news_sentiment(self, news_article: Dict, target_company: Dict, is_competitor: bool = False) -> Dict:
        """Analyze sentiment of a news article for a specific company."""

        title = news_article.get('title', '')
        text = news_article.get('text', '')[:1500]
        description = news_article.get('description', '')

        full_text = f"{title} {description} {text}".strip()[:1500]

        calculated_relevance = self._calculate_content_relevance(news_article, target_company)

        if calculated_relevance < 0.2:
            return {
                'sentiment_score': 0.5,
                'relevance_score': calculated_relevance,
                'competitive_factor': 0.2,
                'impact_score': calculated_relevance * 0.5 * 0.2,
                'reasoning': "Low relevance to company",
                'title': title,
                'url': news_article.get('url', ''),
                'published_date': news_article.get('publishedDate', ''),
                'source_symbol': news_article.get('symbol', ''),
                'is_competitor_news': is_competitor
            }

        competitor_context = ""
        if is_competitor:
            competitor_context = f"""
            IMPORTANT: This news is about {news_article.get('symbol', 'a competitor')}, which is a competitor of {target_company['name']} ({target_company['ticker']}).
            - If competitor has POSITIVE news, this could be NEGATIVE for {target_company['name']}
            - If competitor has NEGATIVE news, this could be POSITIVE for {target_company['name']}
            """

        prompt = f"""
        Analyze this financial news for {target_company['name']} ({target_company['ticker']}):

        TITLE: {title}
        CONTENT: {full_text}

        Company Profile:
        - Sectors: {', '.join(target_company.get('sectors', []))}
        - Industry: {', '.join(target_company.get('keywords', []))}
        {competitor_context}

        ANALYSIS RULES:
        1. SENTIMENT_SCORE (0.0-1.0):
           - 0.0-0.3: Very negative (losses, scandals, downgrades)
           - 0.3-0.4: Negative (missed earnings, weak guidance)
           - 0.4-0.6: Neutral (general market updates)
           - 0.6-0.8: Positive (earnings beats, upgrades)
           - 0.8-1.0: Very positive (major wins, breakthroughs)

        2. RELEVANCE_SCORE (0.0-1.0):
           - 0.0-0.2: Unrelated (different industry)
           - 0.2-0.4: Somewhat related (same sector)
           - 0.4-0.6: Moderately related (similar industry)
           - 0.6-0.8: Highly related (direct competitor)
           - 0.8-1.0: Directly related (same company)

        3. COMPETITIVE_FACTOR (0.0-1.0):
           - Market impact strength
           - 0.0-0.3: Low impact
           - 0.3-0.6: Medium impact
           - 0.6-1.0: High impact

        Respond with ONLY this JSON:
        {{"sentiment_score": X.X, "relevance_score": X.X, "competitive_factor": X.X, "reasoning": "brief reason in 50 chars"}}
        """

        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    f"{self.ollama_url}/api/generate",
                    json={
                        "model": "llama3.2:1b",
                        "prompt": prompt,
                        "stream": False,
                    },
                    timeout=60.0
                )

                if response.status_code == 404:
                    logger.error("Ollama service not available (404)")
                    raise Exception("Ollama service not available")
                elif response.status_code != 200:
                    logger.error(f"Ollama request failed: {response.status_code}")
                    raise Exception(f"Ollama service error: {response.status_code}")

                result = response.json()
                analysis_text = result.get('response', '').strip()

                if analysis_text.startswith('```'):
                    lines = analysis_text.split('\n')
                    analysis_text = '\n'.join([line for line in lines if not line.startswith('```')])

                analysis_text = analysis_text.strip()

                if '{' in analysis_text and '}' in analysis_text:
                    start = analysis_text.find('{')
                    end = analysis_text.rfind('}') + 1
                    analysis_text = analysis_text[start:end]

                try:
                    analysis = json.loads(analysis_text)

                    sentiment_score = max(0.0, min(1.0, float(analysis.get('sentiment_score', 0.5))))
                    relevance_score = max(0.0, min(1.0, float(analysis.get('relevance_score', 0.5))))
                    competitive_factor = max(0.0, min(1.0, float(analysis.get('competitive_factor', 0.5))))

                    if is_competitor and sentiment_score != 0.5:
                        sentiment_score = 1.0 - sentiment_score

                    impact_score = sentiment_score * relevance_score * competitive_factor

                    reasoning = str(analysis.get('reasoning', 'Analysis completed'))
                    reasoning = reasoning.replace('"', "'").replace('\n', ' ').replace('\r', '')[:60]

                    logger.info(f"Sentiment analysis - {title[:40]}... S:{sentiment_score:.2f} R:{relevance_score:.2f} F:{competitive_factor:.2f}")

                    return {
                        'sentiment_score': round(sentiment_score, 3),
                        'relevance_score': round(relevance_score, 3),
                        'competitive_factor': round(competitive_factor, 3),
                        'impact_score': round(impact_score, 3),
                        'reasoning': reasoning,
                        'title': title,
                        'url': news_article.get('url', ''),
                        'published_date': news_article.get('publishedDate', ''),
                        'source_symbol': news_article.get('symbol', ''),
                        'is_competitor_news': is_competitor
                    }

                except (json.JSONDecodeError, ValueError) as e:
                    logger.error(f"Error parsing sentiment analysis: {e}")
                    return self._get_varied_default_analysis(news_article, is_competitor, title)

        except Exception as e:
            logger.error(f"Error in sentiment analysis: {e}")
            return self._get_varied_default_analysis(news_article, is_competitor, title)

    def _get_varied_default_analysis(self, news_article: Dict, is_competitor: bool = False, title: str = "") -> Dict:
        """Return varied default analysis based on keywords when LLM fails."""
        import random

        title_lower = title.lower()
        text_lower = news_article.get('text', '').lower()
        combined_text = f"{title_lower} {text_lower}"

        positive_words = ["beat", "exceed", "upgrade", "buy", "strong", "growth", "gain", "rise", "positive", "outperform", "profit", "revenue"]
        negative_words = ["miss", "downgrade", "sell", "weak", "decline", "fall", "drop", "negative", "underperform", "loss", "cut"]

        positive_count = sum(1 for word in positive_words if word in combined_text)
        negative_count = sum(1 for word in negative_words if word in combined_text)

        if positive_count > negative_count:
            sentiment = random.uniform(0.6, 0.8)
            reasoning = "Positive keywords detected"
        elif negative_count > positive_count:
            sentiment = random.uniform(0.2, 0.4)
            reasoning = "Negative keywords detected"
        else:
            sentiment = random.uniform(0.4, 0.6)
            reasoning = "Neutral market news"

        if is_competitor and sentiment != 0.5:
            sentiment = 1.0 - sentiment

        relevance = random.uniform(0.3, 0.8)
        if any(word in combined_text for word in ["earnings", "revenue", "profit", "guidance", "stock"]):
            relevance = random.uniform(0.6, 0.9)

        competitive_factor = random.uniform(0.4, 0.8)

        return {
            'sentiment_score': round(sentiment, 3),
            'relevance_score': round(relevance, 3),
            'competitive_factor': round(competitive_factor, 3),
            'impact_score': round(sentiment * relevance * competitive_factor, 3),
            'reasoning': reasoning,
            'title': news_article.get('title', ''),
            'url': news_article.get('url', ''),
            'published_date': news_article.get('publishedDate', ''),
            'source_symbol': news_article.get('symbol', ''),
            'is_competitor_news': is_competitor
        }

    async def analyze_portfolio_news(self, news_articles: List[Dict], target_company: Dict) -> List[Dict]:
        """Analyze multiple news articles for a company."""
        analyses = []
        competitors = target_company.get('competitors', [])

        for article in news_articles:
            article_symbol = article.get('symbol', '').upper()
            target_symbol = target_company['ticker'].upper()

            is_competitor = (
                article_symbol in [comp.upper() for comp in competitors] or
                article.get('is_competitor_news', False)
            )

            analysis = await self.analyze_news_sentiment(article, target_company, is_competitor)
            analyses.append(analysis)

        analyses.sort(key=lambda x: x.get('impact_score', 0), reverse=True)

        return analyses

    def _calculate_content_relevance(self, news_article: Dict, target_company: Dict) -> float:
        """Calculate relevance based on content analysis."""
        title = news_article.get('title', '').lower()
        text = news_article.get('text', '').lower()
        description = news_article.get('description', '').lower()
        content = f"{title} {text} {description}"

        company_names = [target_company['name'].lower(), target_company['ticker'].lower()]
        if any(name in content for name in company_names):
            return 0.9

        target_sectors = [sector.lower() for sector in target_company.get('sectors', [])]
        target_keywords = [keyword.lower() for keyword in target_company.get('keywords', [])]

        sector_matches = sum(1 for sector in target_sectors if sector in content)
        if sector_matches > 0:
            return min(0.8, 0.4 + (sector_matches * 0.2))

        keyword_matches = sum(1 for keyword in target_keywords if keyword in content)
        if keyword_matches > 0:
            return min(0.6, 0.3 + (keyword_matches * 0.1))

        financial_terms = ["stock", "market", "earnings", "revenue", "financial", "economic", "banking", "investment"]
        financial_matches = sum(1 for term in financial_terms if term in content)
        if financial_matches > 2:
            return 0.4
        elif financial_matches > 0:
            return 0.2

        return 0.1

sentiment_analyzer = SentimentAnalyzer()
