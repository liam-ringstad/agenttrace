from typing import List, Optional
from uuid import UUID, uuid4
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload
from sqlalchemy import select

from app.db.session import get_db
from app.models.trace import Run, Span
from app.models.project import Project
from app.schemas.trace import TraceBatch, RunRead, RunSummary, ReplayRequest, MergeRequest
from app.core.security import verify_api_key, get_current_user

router = APIRouter()

async def process_trace_batch(batch: TraceBatch, db: AsyncSession, project_id: Optional[UUID] = None):
    # Use provided project_id (e.g. from API Key) if batch doesn't have one
    target_project_id = batch.project_id or project_id
    
    stmt = select(Run).where(Run.id == batch.run_id)
    result = await db.execute(stmt)
    run = result.scalar_one_or_none()
    
    if not run:
        run = Run(
            id=batch.run_id,
            project_id=target_project_id,
            **batch.run_update.model_dump(exclude_unset=True) if batch.run_update else {}
        )
        db.add(run)
    elif batch.run_update:
        for k, v in batch.run_update.model_dump(exclude_unset=True).items():
            setattr(run, k, v)
            
    for s_data in batch.spans:
        stmt = select(Span).where(Span.id == s_data.id)
        res = await db.execute(stmt)
        existing = res.scalar_one_or_none()
        if existing:
            # Update existing span
            update_data = s_data.model_dump(exclude={"id", "run_id"}, exclude_unset=True)
            for k, v in update_data.items():
                setattr(existing, k, v)
        else:
            # Create new span - ensure required fields are present
            if not all([s_data.name, s_data.type, s_data.start_time]):
                raise HTTPException(
                    status_code=400, 
                    detail=f"New span {s_data.id} is missing required fields (name, type, start_time)"
                )
            span = Span(**s_data.model_dump())
            db.add(span)
            
    await db.commit()

@router.post("/traces", status_code=202)
async def ingest_traces(
    batch: TraceBatch, 
    background_tasks: BackgroundTasks,
    project: Project = Depends(verify_api_key), 
    db: AsyncSession = Depends(get_db)
):
    await process_trace_batch(batch, db, project.id)
    return {"status": "accepted"}

@router.get("/runs", response_model=List[RunSummary])
async def list_runs(
    skip: int = 0, 
    limit: int = 20, 
    project_id: Optional[UUID] = None,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    # Filter by user projects
    proj_stmt = select(Project.id).where(Project.owner_id == user_id)
    proj_res = await db.execute(proj_stmt)
    p_ids = proj_res.scalars().all()
    
    if not p_ids: return []
    
    target_ids = [project_id] if project_id and project_id in p_ids else p_ids
    
    stmt = select(Run).where(Run.project_id.in_(target_ids)).order_by(Run.start_time.desc()).offset(skip).limit(limit)
    res = await db.execute(stmt)
    return res.scalars().all()

@router.get("/runs/{run_id}", response_model=RunRead)
async def get_run(
    run_id: UUID, 
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    stmt = select(Run).join(Project).options(selectinload(Run.spans)).where(
        Run.id == run_id,
        Project.owner_id == user_id
    )
    res = await db.execute(stmt)
    run = res.scalar_one_or_none()
    if not run: raise HTTPException(404, "Run not found")
    return run

@router.post("/replay", response_model=RunRead)
async def replay_run_step(
    request: ReplayRequest,
    db: AsyncSession = Depends(get_db)
):
    # Logic: Clone original, simulate run
    stmt = select(Run).options(selectinload(Run.spans)).where(Run.id == request.original_run_id)
    res = await db.execute(stmt)
    orig = res.scalar_one_or_none()
    if not orig: raise HTTPException(404, "Run not found")
    
    new_id = uuid4()
    # If original was itself a replay, we effectively chain them
    # Name: "Replay (Gen 2) of ..."
    new_run = Run(
        id=new_id,
        project_id=orig.project_id,
        parent_run_id=orig.id, # Link to original
        name=f"Replay of {orig.name}",
        status="success",
        start_time=datetime.now(),
        inputs=request.inputs, # New Inputs
        outputs={"final": "Simulation Success"},
        total_tokens=150,
        total_cost=0.002
    )
    db.add(new_run)
    
    # Clone logic (simplified)
    # Root
    root = Span(id=uuid4(), run_id=new_id, name="Replay Exec", type="agent", inputs=request.inputs, start_time=datetime.now(), meta={"replay_of": str(orig.id)})
    db.add(root)
    # Step
    step = Span(id=uuid4(), run_id=new_id, parent_id=root.id, name="Replayed Step", type="tool", inputs=request.inputs, start_time=datetime.now(), end_time=datetime.now(), outputs={"res": "Simulated Success"}, meta={"cost": 0.001})
    db.add(step)
    
    await db.commit()
    await db.refresh(new_run)
    
    stmt = select(Run).options(selectinload(Run.spans)).where(Run.id == new_id)
    return (await db.execute(stmt)).scalar_one()

# MERGE ENDPOINT
@router.post("/merge", status_code=200)
async def merge_run(
    req: MergeRequest,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user)
):
    """
    Mark the final_run_id as canonical and link original to it.
    """
    # Verify ownership
    stmt = select(Run).join(Project).where(Run.id == req.final_run_id, Project.owner_id == user_id)
    res = await db.execute(stmt)
    final_run = res.scalar_one_or_none()
    
    if not final_run:
        raise HTTPException(404, "Run not found or access denied")
        
    # Update Canonical
    final_run.is_canonical = True
    final_run.name = f"{final_run.name} (Canonical)"
    
    await db.commit()
    return {"status": "merged", "canonical_run_id": final_run.id}
