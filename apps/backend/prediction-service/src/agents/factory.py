from swarm import Swarm, Agent

from .base import client
from config.env import config as env

swarm_client = Swarm(client=client)

def init_agent(name, instructions, functions=[], model=env.MODEL):
  agent = Agent(
    name=name,
    model=model,
    instructions=instructions,
    functions=functions,
  )

  return agent

def run_client(agent, messages):
  response = swarm_client.run(
    agent=agent,
    messages=messages,
  )

  return response.messages[-1]["content"]
