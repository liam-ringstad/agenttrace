from fastapi import APIRouter
from app.api.endpoints import traces, projects

api_router = APIRouter()
api_router.include_router(traces.router, tags=["traces"])
api_router.include_router(projects.router, prefix="/projects", tags=["projects"])
