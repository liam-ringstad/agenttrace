import asyncio
import uuid
import datetime
import os
import sys

# Add sdk to path for local testing
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "../sdk")))

from agenttrace import AgentTraceClient

# Helper to generate IDs
def new_id():
    return uuid.uuid4()

async def run_complex_simulation():
    # Debug: Check environment
    api_key = os.getenv("AGENTTRACE_API_KEY")
    api_url = os.getenv("AGENTTRACE_API_URL")
    print(f"Environment Check:")
    print(f"  - AGENTTRACE_API_KEY: {'[SET]' if api_key else '[MISSING]'}")
    print(f"  - AGENTTRACE_API_URL: {api_url or '[DEFAULT]'}")
    print("-" * 30)

    # Initialize client (will read AGENTTRACE_API_KEY from env)
    client = AgentTraceClient()
    await client.start()
    
    # 1. Root Run (Agent)
    run_id = new_id()
    
    print(f"Starting Run: {run_id}")
    
    # Root Span
    root_span_id = new_id()
    client.add_span({
        "id": str(root_span_id),
        "run_id": str(run_id),
        "name": "Research Agent",
        "type": "agent",
        "inputs": {"query": "Explain Quantum Entanglement"},
        "start_time": datetime.datetime.now().isoformat(),
        "parent_id": None,
        "meta": {"cost": 0.005, "tokens": 150}
    })
    
    await asyncio.sleep(0.5)
    
    # Child 1: Planning Step
    plan_span_id = new_id()
    client.add_span({
        "id": str(plan_span_id),
        "run_id": str(run_id),
        "name": "Planner",
        "type": "chain",
        "inputs": {"context": "User query received"},
        "start_time": datetime.datetime.now().isoformat(),
        "parent_id": str(root_span_id),
        "meta": {"cost": 0.001, "tokens": 30}
    })
    
    await asyncio.sleep(0.2)
    client.add_span({
        "id": str(plan_span_id),
        "run_id": str(run_id),
        "outputs": {"plan": ["Search Wikipedia", "Summarize"]},
        "end_time": datetime.datetime.now().isoformat()
    })
    
    # Child 2: Execeution Step (Search)
    search_span_id = new_id()
    client.add_span({
        "id": str(search_span_id),
        "run_id": str(run_id),
        "name": "Tool: Wikipedia",
        "type": "tool",
        "inputs": {"query": "Quantum Entanglement"},
        "start_time": datetime.datetime.now().isoformat(),
        "parent_id": str(root_span_id),
        "meta": {"cost": 0.002, "tokens": 60}
    })
    
    await asyncio.sleep(0.8)
    
    # Grandchild: HTTP Request (simulated failure)
    http_span_id = new_id()
    client.add_span({
        "id": str(http_span_id),
        "run_id": str(run_id),
        "name": "HTTP GET /wiki",
        "type": "network",
        "inputs": {"url": "https://en.wikipedia.org/api/..."},
        "start_time": datetime.datetime.now().isoformat(),
        "parent_id": str(search_span_id)
    })
    
    await asyncio.sleep(1.0)
    
    # Failure!
    error_msg = "TimeoutError: Connection timed out after 1000ms"
    client.add_span({
        "id": str(http_span_id),
        "run_id": str(run_id),
        "error": error_msg,
        "end_time": datetime.datetime.now().isoformat()
    })
    
    # Bubble up failure
    client.add_span({
        "id": str(search_span_id),
        "run_id": str(run_id),
        "error": "ToolExecutionError: Failed to fetch data",
        "end_time": datetime.datetime.now().isoformat()
    })
    
    # Root failure
    client.add_span({
        "id": str(root_span_id),
        "run_id": str(run_id),
        "error": "AgentExecutionError: Step 2 failed",
        "end_time": datetime.datetime.now().isoformat()
    })

    # Graceful shutdown
    print("Flushing traces...")
    await client.stop()
    print("Done generating traces.")

if __name__ == "__main__":
    asyncio.run(run_complex_simulation())
