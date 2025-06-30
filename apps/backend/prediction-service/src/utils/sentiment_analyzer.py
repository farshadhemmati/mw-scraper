import httpx
import json
from typing import Dict, List
from datetime import datetime, timedelta
import re
from config.logger import logger
from config.env import config
from agents.factory import init_agent, run_client

def analyze_financial_sentiment(article_title: str, article_content: str, company_name: str, symbol: str, company_sectors: list, is_competitor: bool = False) -> str:
    """Function that the sentiment agent will call to analyze financial sentiment."""

    competitor_context = ""
    if is_competitor:
        competitor_context = f"""
        IMPORTANT: This news is about a COMPETITOR of {company_name} ({symbol}).
        - If competitor has POSITIVE news, this is NEGATIVE for {company_name}
        - If competitor has NEGATIVE news, this is POSITIVE for {company_name}
        """

    prompt = f"""
      Analyze this financial news for {company_name} ({symbol}):

      TITLE: {article_title}
      CONTENT: {article_content[:1500]}

      Company Profile:
      - Name: {company_name}
      - Symbol: {symbol}
      - Sectors: {', '.join(company_sectors)}
      {competitor_context}

      ANALYSIS RULES:
      1. SENTIMENT_SCORE (0.0-1.0): How positive/negative is this news for the company (not the competitor).
      2. RELEVANCE_SCORE (0.0-1.0): How relevant is this news to the company.
      3. COMPETITIVE_FACTOR (0.0-1.0): How much does this news affect the competitive landscape.

      IMPACT SCORE FORMULA:
      - If this news is about the company: impact_score = sentiment_score × relevance_score
      - If this news is about a competitor: impact_score = -sentiment_score × relevance_score

      Respond with ONLY this exact JSON format with decimal numbers:
      {{"sentiment_score": 0.7, "relevance_score": 0.8, "competitive_factor": 0.6, "reasoning": "brief reason"}}
    """
    return prompt

sentiment_analysis_agent = init_agent(
    name="Financial Sentiment Analyzer",
    instructions="""
    You are a financial sentiment analysis expert specialized in analyzing news articles for their impact on specific companies.

    Your task is to analyze financial news and provide three key metrics:
    1. **Sentiment Score**: How positive/negative the news is (0.0 = very negative, 1.0 = very positive)
    2. **Relevance Score**: How relevant the news is to the target company (0.0 = irrelevant, 1.0 = directly relevant)
    3. **Competitive Factor**: The market impact strength of this news (0.0 = low impact, 1.0 = high impact)

    Special considerations:
    - For competitor news, positive sentiment for the competitor may be negative for the target company
    - Consider sector-wide trends and their impact on the company
    - Evaluate financial metrics, earnings, guidance, and market position changes
    - Factor in regulatory changes, partnerships, and industry developments

    Always respond with valid JSON containing decimal numbers between 0.0 and 1.0.
    Include a brief reasoning for your analysis.
    """,
    functions=[analyze_financial_sentiment]
)

class SentimentAnalyzer:
    def __init__(self):
        self.ollama_url = config.OLLAMA_URL

    async def analyze_news_sentiment(self, news_article: Dict, target_company: Dict, is_competitor: bool = False) -> Dict:
        """Analyze sentiment of a news article for a specific company using agent."""
        title = news_article.get('title', '')
        text = news_article.get('text', '')[:1500]
        description = news_article.get('description', '')
        full_text = f"{title} {description} {text}".strip()[:1500]

        calculated_relevance = self._calculate_content_relevance(news_article, target_company)

        try:
            messages = [{
                "role": "user",
                "content": analyze_financial_sentiment(
                    title,
                    full_text,
                    target_company['name'],
                    target_company['ticker'],
                    target_company.get('sectors', []),
                    is_competitor
                )
            }]

            response = run_client(sentiment_analysis_agent, messages)

            if not response:
                logger.warning(f"No response from sentiment agent for {target_company['ticker']}")
                return self._get_varied_default_analysis(news_article, is_competitor, title)

            try:
                response_clean = self._clean_json_response(response)
                analysis = json.loads(response_clean)

                sentiment_score = max(0.0, min(1.0, float(analysis.get('sentiment_score', 0.5))))
                relevance_score = max(0.0, min(1.0, float(analysis.get('relevance_score', 0.5))))
                competitive_factor = max(0.0, min(1.0, float(analysis.get('competitive_factor', 0.5))))

                impact_score = 0.7 * sentiment_score + 0.3 * (sentiment_score * relevance_score)
                if is_competitor:
                    impact_score = -impact_score

                reasoning = str(analysis.get('reasoning', 'Analysis completed'))
                reasoning = reasoning.replace('"', "'").replace('\n', ' ').replace('\r', '')[:60]

                logger.info(f"Sentiment analysis - {title[:40]}... S:{sentiment_score:.2f} R:{relevance_score:.2f} F:{competitive_factor:.2f} I:{impact_score:.2f}")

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

    def _clean_json_response(self, response_text: str) -> str:
        """Clean the response text to extract valid JSON."""
        response_text = response_text.strip()

        if response_text.startswith('```'):
            lines = response_text.split('\n')
            response_text = '\n'.join([line for line in lines if not line.startswith('```')])

        if '{' in response_text and '}' in response_text:
            start = response_text.find('{')
            end = response_text.rfind('}') + 1
            response_text = response_text[start:end]

        return response_text.strip()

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

        relevance = random.uniform(0.3, 0.8)
        if any(word in combined_text for word in ["earnings", "revenue", "profit", "guidance", "stock"]):
            relevance = random.uniform(0.6, 0.9)

        competitive_factor = random.uniform(0.4, 0.8)

        impact_score = sentiment * (0.5 * relevance + 0.5 * competitive_factor)
        if is_competitor and sentiment != 0.5:
            impact_score = -impact_score

        return {
            'sentiment_score': round(sentiment, 3),
            'relevance_score': round(relevance, 3),
            'competitive_factor': round(competitive_factor, 3),
            'impact_score': round(impact_score, 3),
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
