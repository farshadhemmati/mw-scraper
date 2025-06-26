import json
import os
from typing import Dict, Optional

from agents.factory import init_agent, run_client
from config.logger import logger

def generate_company_metadata(symbol: str, company_name: str) -> str:
    """Function that the agent will call to generate metadata."""
    prompt = f"""
    Generate metadata for {company_name} ({symbol}) as valid JSON:

    {{
        "ticker": "{symbol}",
        "name": "{company_name}",
        "sectors": ["sector1", "sector2", "sector3"],
        "locations": ["location1", "location2"],
        "keywords": ["keyword1", "keyword2", "keyword3"],
        "suppliers": ["supplier1", "supplier2"],
        "competitors": ["competitor1", "competitor2"],
        "dependencies": ["dependency1", "dependency2"]
    }}

    Replace the example values with real data for {company_name}.
    Return only valid JSON without any explanation or markdown formatting.
    """
    return prompt

company_metadata_agent = init_agent(
    name="Company Metadata Generator",
    instructions="""
    You are a financial analyst specialized in generating comprehensive company metadata.

    When given a company symbol and name, you must generate detailed metadata as valid JSON.

    The metadata should include:
    - ticker: The stock symbol
    - name: Full company name
    - sectors: 3-5 relevant business sectors/industries
    - locations: Key geographic locations where the company operates
    - keywords: Important keywords related to the company's business
    - suppliers: Major suppliers or business partners
    - competitors: Main competitors in the same industry
    - dependencies: Key dependencies (regulations, commodities, etc.)

    Always return ONLY valid JSON without any explanation, markdown formatting, or code blocks.
    Base your information on real knowledge about the company.
    """,
)

news_relevance_agent = init_agent(
    name="News Company Checker",
    instructions="""
    Check if the news article given is actually relevant to the company in question.
    If the article is relevant, return True.
    If the article is not relevant, return False.
    """
)
class CompanyMetadata:
    def __init__(self):
        self.metadata_dir = "company_metadata"
        os.makedirs(self.metadata_dir, exist_ok=True)

    def get_metadata_path(self, symbol: str) -> str:
        return f"{self.metadata_dir}/{symbol.upper()}_metadata.json"

    def load_metadata(self, symbol: str) -> Optional[Dict]:
        """Load company metadata from file."""
        metadata_path = self.get_metadata_path(symbol)
        if os.path.exists(metadata_path):
            try:
                with open(metadata_path, 'r') as f:
                    return json.load(f)
            except Exception as e:
                logger.error(f"Error loading metadata for {symbol}: {e}")
        return None

    def save_metadata(self, symbol: str, metadata: Dict):
        """Save company metadata to file."""
        if not metadata:
            logger.error(f"No metadata to save for {symbol}")
            return

        metadata_path = self.get_metadata_path(symbol)
        try:
            with open(metadata_path, 'w') as f:
                json.dump(metadata, f, indent=2)
            logger.info(f"Saved metadata for {symbol}")
        except Exception as e:
            logger.error(f"Error saving metadata for {symbol}: {e}")

    def validate_metadata(self, metadata: Dict, symbol: str) -> bool:
        """Validate that metadata has all required fields and proper structure."""
        required_fields = [
            'ticker', 'name', 'sectors', 'locations',
            'keywords', 'suppliers', 'competitors', 'dependencies'
        ]

        try:
            for field in required_fields:
                if field not in metadata:
                    logger.error(f"Missing required field '{field}' in metadata for {symbol}")
                    return False

            if metadata['ticker'].upper() != symbol.upper():
                logger.error(f"Ticker mismatch for {symbol}: expected {symbol}, got {metadata['ticker']}")
                return False

            list_fields = ['sectors', 'locations', 'keywords', 'suppliers', 'competitors', 'dependencies']
            for field in list_fields:
                if not isinstance(metadata[field], list) or len(metadata[field]) == 0:
                    logger.error(f"Field '{field}' must be a non-empty list for {symbol}")
                    return False

            string_fields = ['ticker', 'name']
            for field in string_fields:
                if not isinstance(metadata[field], str) or not metadata[field].strip():
                    logger.error(f"Field '{field}' must be a non-empty string for {symbol}")
                    return False

            logger.info(f"Metadata validation passed for {symbol}")
            return True

        except Exception as e:
            logger.error(f"Error validating metadata for {symbol}: {e}")
            return False

    def clean_json_response(self, response_text: str) -> str:
        """Clean the response text to extract valid JSON."""
        response_text = response_text.strip()

        if response_text.startswith('```'):
            lines = response_text.split('\n')
            response_text = '\n'.join([line for line in lines if not line.startswith('```')])

        start_idx = response_text.find('{')
        end_idx = response_text.rfind('}')

        if start_idx != -1 and end_idx != -1:
            response_text = response_text[start_idx:end_idx + 1]

        return response_text.strip()

    async def generate_metadata_with_agent(self, symbol: str, company_name: str) -> Dict:
        """Generate company metadata using the agent system."""
        try:
            response = run_client(
                company_metadata_agent,
                [{"role": "user", "content": generate_company_metadata(symbol, company_name)}]
            )

            if not response:
                raise Exception("No response from metadata agent")

            cleaned_response = self.clean_json_response(response)

            try:
                metadata = json.loads(cleaned_response)
            except json.JSONDecodeError as e:
                logger.error(f"Invalid JSON from agent for {symbol}: {e}")
                logger.error(f"Raw response: {cleaned_response[:500]}")
                raise Exception(f"Agent returned invalid JSON: {e}")

            if not self.validate_metadata(metadata, symbol):
                raise Exception("Generated metadata failed validation")

            self.save_metadata(symbol, metadata)
            logger.info(f"Successfully generated and saved metadata for {symbol}")

            return metadata

        except Exception as e:
            logger.error(f"Error generating metadata with agent for {symbol}: {e}")
            raise Exception(f"Metadata generation failed: {e}")

    async def get_or_generate_metadata(self, symbol: str, company_name: str) -> Dict:
        """Get existing metadata or generate new one using agent."""
        metadata = self.load_metadata(symbol)
        if metadata:
            if self.validate_metadata(metadata, symbol):
                return metadata
            else:
                logger.warning(f"Existing metadata for {symbol} failed validation, regenerating...")

        logger.info(f"Generating metadata for {symbol} using agent")
        return await self.generate_metadata_with_agent(symbol, company_name)

    async def check_news_relevance(self, article_text: str, company_name: str, symbol: str) -> bool:
        """Check if a news article is relevant to the company using agent."""
        try:
            response = run_client(
                news_relevance_agent,
            )

            if not response:
                return False

            response_clean = response.strip().lower()
            return response_clean == 'true' or response_clean.startswith('true')

        except Exception as e:
            logger.error(f"Error checking news relevance for {symbol}: {e}")
            return False

company_metadata = CompanyMetadata()
