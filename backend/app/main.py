from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import projects, traces
from app.db.session import engine, Base
import app.models  # Import models to register them with Base.metadata

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create tables on startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(title="AgentTrace API", lifespan=lifespan)
# Trigger reload for DB schema update

# CORS
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])
app.include_router(traces.router, prefix="/api/v1", tags=["traces"])

@app.get("/")
def read_root():
    return {
        "message": "Welcome to AgentTrace API",
        "docs": "/docs",
        "health": "/health",
        "version": "v1"
    }

@app.get("/health")
def health_check():
    return {"status": "ok"}
