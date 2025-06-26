import ollama
from openai import OpenAI
from config.env import config as env

client = OpenAI(
  api_key="ollama",
  base_url=env.OLLAMA_URL,
)
