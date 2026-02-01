# AgentTrace SDK

Lightweight Python SDK for tracing LangGraph multi-agent workflows to AgentTrace dashboard.

## Features

- **Automatic Tracing**: Seamlessly trace LangGraph workflows with minimal configuration.
- **Real-time Visualization**: Stream execution steps, state changes, and agent interactions to the matching dashboard.
- **Low Overhead**: Designed to be lightweight and unobtrusive.

## Installation

To install the SDK in editable mode for development:

```bash
pip install -e .
```

## Quick Start

Integrate `AgentTraceClient` into your LangGraph workflow:

```python
from agenttrace_sdk import AgentTraceClient
from langgraph.graph import StateGraph

# Initialize the client
client = AgentTraceClient(project="my-agent-project")

# Add the tracing callback to your workflow execution
workflow = StateGraph(...)
app = workflow.compile()

# When invoking the graph, pass the callback
result = app.invoke(inputs, config={"callbacks": [client.callback()]})
```

## Configuration

The SDK can be configured via environment variables or direct initialization parameters.

| Variable | Description | Default |
|----------|-------------|---------|
| `AGENTTRACE_URL` | URL of the AgentTrace collector | `http://localhost:8000` |
| `AGENTTRACE_PROJECT` | Project name for grouping traces | `default` |

## License

MIT License