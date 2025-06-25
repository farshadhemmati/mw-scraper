import json
import os
import asyncio
from typing import Dict, List, Optional
import httpx
from config.env import config
from config.logger import logger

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
        metadata_path = self.get_metadata_path(symbol)
        try:
            with open(metadata_path, 'w') as f:
                json.dump(metadata, f, indent=2)
            logger.info(f"Saved metadata for {symbol}")
        except Exception as e:
            logger.error(f"Error saving metadata for {symbol}: {e}")

    async def generate_metadata_with_llm(self, symbol: str, company_name: str) -> Dict:
        """Generate company metadata using Ollama LLM."""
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

        try:
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{config.OLLAMA_URL}/api/generate",
                    json={
                        "model": "llama3.2:1b",
                        "prompt": prompt,
                        "stream": False,
                    },
                    timeout=60.0
                )

                if response.status_code == 404:
                    logger.error(f"Ollama service not available (404) - Check if Ollama is running")
                    raise Exception("Ollama service not available - please start Ollama service")
                elif response.status_code != 200:
                    logger.error(f"LLM request failed for {symbol}: {response.status_code}")
                    raise Exception(f"LLM service error: {response.status_code}")

                result = response.json()
                metadata_text = result.get('response', '').strip()

                if metadata_text.startswith('```'):
                    lines = metadata_text.split('\n')
                    metadata_text = '\n'.join([line for line in lines if not line.startswith('```')])

                metadata_text = metadata_text.strip()

                try:
                    metadata = json.loads(metadata_text)
                    logger.info(f"Successfully generated metadata for {symbol}")
                    self.save_metadata(symbol, metadata)
                    return metadata
                except json.JSONDecodeError as e:
                    logger.error(f"Invalid JSON from LLM for {symbol}: {e}")
                    logger.error(f"Raw response: {metadata_text[:500]}")
                    raise Exception(f"LLM returned invalid JSON: {e}")

        except httpx.ConnectError:
            logger.error(f"Cannot connect to Ollama service at {config.OLLAMA_URL}")
            raise Exception("Cannot connect to Ollama service - check if service is running")
        except Exception as e:
            if "Ollama service" in str(e) or "LLM service" in str(e) or "Cannot connect" in str(e):
                raise e
            logger.error(f"Error generating metadata with LLM for {symbol}: {e}")
            raise Exception(f"Metadata generation failed: {e}")

    async def get_or_generate_metadata(self, symbol: str, company_name: str) -> Dict:
        """Get existing metadata or generate new one."""
        metadata = self.load_metadata(symbol)
        if metadata:
            return metadata

        logger.info(f"Generating metadata for {symbol} using LLM")
        return await self.generate_metadata_with_llm(symbol, company_name)

company_metadata = CompanyMetadata()
