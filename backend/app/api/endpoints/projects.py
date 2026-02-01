from typing import List
import secrets
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.project import Project
from app.schemas.project import ProjectCreate, ProjectRead
from app.core.security import get_current_user

router = APIRouter()

@router.get("", response_model=List[ProjectRead])
async def list_projects(
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    stmt = select(Project).where(Project.owner_id == user_id)
    return (await db.execute(stmt)).scalars().all()

@router.post("", response_model=ProjectRead)
async def create_project(
    project_in: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    key = f"at_{secrets.token_urlsafe(32)}"
    project = Project(name=project_in.name, owner_id=user_id, api_key=key)
    db.add(project)
    await db.commit()
    await db.refresh(project)
    return project
