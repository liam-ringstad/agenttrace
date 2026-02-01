# AgentTrace

**Open Source Observability for AI Agents**

AgentTrace is a lightweight, self-hostable observability platform designed for LangGraph and other agentic frameworks. It provides real-time trace visualization, cost tracking, and interactive replay capabilities to help you debug and optimize your AI agents.

## Features

- 🕵️ **Trace Visualization**: Interactive, tree-based view of agent execution steps, tool calls, and errors.
- 💰 **Cost & Token Tracking**: Monitor token usage and costs per step and per run.
- 🔄 **One-Click Replay**: Edit inputs and replay specific steps directly from the dashboard to test fixes.
- 🤖 **AI Insights**: Auto-suggestions for debugging common errors (e.g., timeouts, API failures).
- 🔐 **Secure**: Built-in authentication (Clerk) and API Key management for projects.
- 🚀 **Production Ready**: Dockerized backend (FastAPI + Postgres) and Next.js frontend.

## Architecture

- **Backend**: FastAPI, SQLAlchemy (Async), Postgres (Supabase ready).
- **Frontend**: Next.js 14, Tailwind CSS, Shadcn/UI, Clerk Auth.
- **SDK**: Python SDK for easy integration with LangGraph/LangChain.

## Getting Started

### Prerequisites

- Python 3.12+
- Node.js 18+
- [uv](https://github.com/astral-sh/uv) (recommended)
- Clerk Account (for auth)

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env to add DATABASE_URL (or use default SQLite for dev)
# CLERK_SECRET_KEY=sk_test_...

uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.local.example .env.local
# Add Clerk Keys:
# NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
# CLERK_SECRET_KEY=sk_test_...

npm install
npm run dev
```

Visit `http://localhost:3000` to see the dashboard.

### 3. SDK Integration

Install the SDK:

```bash
cd sdk
pip install -e .
```

Instrument your agent:

```python
from agenttrace import AgentTraceClient
from agenttrace.instrumentation import AgentTraceCallbackHandler

# 1. Initialize Client
client = AgentTraceClient(api_key="your_project_api_key")

# 2. Add Callback to LangChain/LangGraph
handler = AgentTraceCallbackHandler(client)
agent.invoke(inputs, config={"callbacks": [handler]})
```

## Deployment

### Backend (Render/Railway)
Use the included `Dockerfile` and `render.yaml`. Set `DATABASE_URL` to your Postgres instance.

### Frontend (Vercel)
Connect your repo to Vercel. Set the Environment Variables for Clerk.

## License

MIT
