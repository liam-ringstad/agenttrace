import asyncio
import uuid
import os
import sys

# Add sdk to path for local testing
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../sdk")))

from agenttrace import AgentTraceClient, AgentTraceCallbackHandler
from langchain_core.callbacks import CallbackManager
from langchain_core.runnables import RunnableLambda

async def main():
    # 1. Setup Client
    client = AgentTraceClient(api_key="test-key", base_url="http://localhost:8000/api/v1")
    await client.start()
    
    print("AgentTrace client started.")

    # 2. Setup Callback Handler
    run_id = uuid.uuid4()
    handler = AgentTraceCallbackHandler(client=client, run_id=run_id, project_id="demo-project")
    callback_manager = CallbackManager([handler])

    # 3. Simulate a simple Chain/Graph
    # using RunnableLambda to simulate nodes
    
    def step_1(x):
        print(f"Executing Step 1 with {x}")
        return x + " World"

    def step_2(x):
        print(f"Executing Step 2 with {x}")
        return x.upper()

    chain = RunnableLambda(step_1) | RunnableLambda(step_2)

    print(f"Running chain with Run ID: {run_id}")
    try:
        # invoke with config containing callbacks
        result = await chain.ainvoke("Hello", config={"callbacks": callback_manager})
        print(f"Result: {result}")
    except Exception as e:
        print(f"Chain failed: {e}")

    # 4. Wait a bit for background worker to flush
    await asyncio.sleep(2)
    await client.stop()
    print("Done.")

if __name__ == "__main__":
    asyncio.run(main())
