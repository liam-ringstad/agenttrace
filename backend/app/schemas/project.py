from datetime import datetime
from uuid import UUID
from typing import Optional
from pydantic import BaseModel, ConfigDict

class ProjectBase(BaseModel):
    name: str

class ProjectCreate(ProjectBase):
    pass

class ProjectRead(ProjectBase):
    id: UUID
    api_key: str
    owner_id: Optional[str] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
