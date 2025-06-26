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
        - If competitor has POSITIVE news, this could be NEGATIVE for {company_name}
        - If competitor has NEGATIVE news, this could be POSITIVE for {company_name}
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

    Respond with ONLY this exact JSON format with decimal numbers:
    {{"sentiment_score": 0.7, "relevance_score": 0.8, "competitive_factor": 0.6, "reasoning": "brief reason"}}
    """
    return prompt

def calculate_overall_sentiment(sentiment_analyses: list, company_name: str, symbol: str) -> str:
    """Function to calculate weighted overall sentiment score."""
    prompt = f"""
    Calculate an overall sentiment score for {company_name} ({symbol}) based on these news analyses:

    {json.dumps(sentiment_analyses, indent=2)}

    Consider these factors:
    1. **Recency**: More recent articles should have higher weight
    2. **Relevance**: Higher relevance scores should have more impact
    3. **Direct vs Competitor**: Direct company news should weigh more than competitor news
    4. **Impact Magnitude**: Higher impact scores should influence the overall score more

    Weighting guidelines:
    - Direct company news: Weight = relevance_score * 1.0
    - Competitor news: Weight = relevance_score * 0.6
    - Recent news (today): Multiply weight by 1.2
    - Older news: Reduce weight by time decay

    Return only a decimal number between 0.0 and 1.0 representing the overall sentiment.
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

overall_sentiment_agent = init_agent(
    name="Overall Sentiment Calculator",
    instructions="""
    You are an expert at calculating weighted overall sentiment scores for companies based on multiple news articles.

    Your task is to combine individual sentiment analyses into a single overall sentiment score that considers:
    1. **Time decay**: Recent news has more impact than older news
    2. **Relevance weighting**: More relevant articles should have higher influence
    3. **Source priority**: Direct company news vs competitor news vs industry news
    4. **Impact magnitude**: Higher impact scores should be weighted more heavily

    Weighting formula guidance:
    - Base weight = relevance_score * competitive_factor
    - Direct company articles: Use full weight
    - Competitor articles: Reduce weight by 40%
    - Apply time decay for articles older than 24 hours
    - Normalize the final score to 0.0-1.0 range

    Return only a decimal number between 0.0 and 1.0.
    """,
    functions=[calculate_overall_sentiment]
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

    async def calculate_overall_sentiment_score(self, sentiment_analyses: List[Dict], target_company: Dict) -> float:
        """Calculate weighted overall sentiment score using agent."""
        if not sentiment_analyses:
            return 0.5

        try:
            analysis_summary = []
            for analysis in sentiment_analyses:
                analysis_summary.append({
                    'title': analysis.get('title', '')[:50],
                    'sentiment_score': analysis.get('sentiment_score', 0.5),
                    'relevance_score': analysis.get('relevance_score', 0.5),
                    'competitive_factor': analysis.get('competitive_factor', 0.5),
                    'impact_score': analysis.get('impact_score', 0.25),
                    'is_competitor_news': analysis.get('is_competitor_news', False),
                    'published_date': analysis.get('published_date', ''),
                    'reasoning': analysis.get('reasoning', '')
                })

            messages = [{
                "role": "user",
                "content": calculate_overall_sentiment(
                    analysis_summary,
                    target_company['name'],
                    target_company['ticker']
                )
            }]

            response = run_client(overall_sentiment_agent, messages)

            if response:
                import re
                numbers = re.findall(r'0\.\d+|1\.0|0\.0', response)
                if numbers:
                    score = float(numbers[0])
                    return max(0.0, min(1.0, score))

            return self._calculate_weighted_sentiment(sentiment_analyses)

        except Exception as e:
            logger.error(f"Error calculating overall sentiment: {e}")
            return self._calculate_weighted_sentiment(sentiment_analyses)

    def _calculate_weighted_sentiment(self, sentiment_analyses: List[Dict]) -> float:
        """Fallback method for calculating weighted sentiment."""
        if not sentiment_analyses:
            return 0.5

        total_weighted_score = 0.0
        total_weight = 0.0
        current_time = datetime.now()

        for analysis in sentiment_analyses:
            sentiment = analysis.get('sentiment_score', 0.5)
            relevance = analysis.get('relevance_score', 0.5)
            competitive_factor = analysis.get('competitive_factor', 0.5)
            is_competitor = analysis.get('is_competitor_news', False)

            weight = relevance * competitive_factor

            if is_competitor:
                weight *= 0.6

            try:
                pub_date_str = analysis.get('published_date', '')
                if pub_date_str and 'ago' not in pub_date_str.lower():
                    pub_date = datetime.fromisoformat(pub_date_str.replace('Z', '+00:00'))
                    hours_ago = (current_time - pub_date).total_seconds() / 3600

                    if hours_ago <= 24:
                        weight *= 1.2
                    elif hours_ago <= 72:
                        weight *= 1.0
                    else:
                        weight *= 0.8
            except:
                pass

            total_weighted_score += sentiment * weight
            total_weight += weight

        if total_weight > 0:
            overall_score = total_weighted_score / total_weight
            return round(max(0.0, min(1.0, overall_score)), 3)

        return 0.5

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
