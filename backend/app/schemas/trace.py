from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from uuid import UUID
from datetime import datetime

class SpanBase(BaseModel):
    id: UUID
    run_id: UUID
    parent_id: Optional[UUID] = None
    name: Optional[str] = None
    type: Optional[str] = None # agent, tool, chain
    inputs: Optional[Dict[str, Any]] = None
    outputs: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    meta: Optional[Dict[str, Any]] = None

class RunUpdate(BaseModel):
    status: Optional[str] = None
    outputs: Optional[Dict[str, Any]] = None
    error: Optional[str] = None
    end_time: Optional[datetime] = None
    total_tokens: Optional[int] = None
    total_cost: Optional[float] = None

class TraceBatch(BaseModel):
    project_id: Optional[UUID] = None # Optional if inferred from API Key
    run_id: UUID
    spans: List[SpanBase]
    run_update: Optional[RunUpdate] = None

class RunSummary(BaseModel):
    id: UUID
    project_id: Optional[UUID]
    parent_run_id: Optional[UUID] = None
    name: Optional[str]
    status: str
    start_time: datetime
    end_time: Optional[datetime]
    total_tokens: int
    total_cost: float
    error: Optional[str]
    is_canonical: bool = False

class RunRead(RunSummary):
    inputs: Optional[Dict[str, Any]]
    outputs: Optional[Dict[str, Any]]
    spans: List[SpanBase]

class ReplayRequest(BaseModel):
    original_run_id: UUID
    span_id: UUID
    inputs: Dict[str, Any]

class MergeRequest(BaseModel):
    original_run_id: UUID
    final_run_id: UUID
