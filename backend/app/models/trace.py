import uuid
from datetime import datetime
from typing import Optional, Dict, Any, List
from sqlalchemy import String, DateTime, ForeignKey, JSON, Float, Integer, Boolean
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base

class Run(Base):
    __tablename__ = "runs"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    project_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("projects.id"), index=True, nullable=True) # made nullable for loose traces
    parent_run_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("runs.id"), nullable=True) # Link for Replay/Fork
    name: Mapped[str] = mapped_column(String, index=True, nullable=True)
    status: Mapped[str] = mapped_column(String, default="running")
    inputs: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)
    outputs: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)
    error: Mapped[str] = mapped_column(String, nullable=True)
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.now)
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    
    total_tokens: Mapped[int] = mapped_column(Integer, default=0)
    total_cost: Mapped[float] = mapped_column(Float, default=0.0)

    # Merge support
    is_canonical: Mapped[bool] = mapped_column(Boolean, default=False)
    
    spans: Mapped[List["Span"]] = relationship("Span", back_populates="run", cascade="all, delete-orphan")
    project = relationship("Project", back_populates="runs")

class Span(Base):
    __tablename__ = "spans"
    
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    run_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("runs.id"), index=True)
    parent_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("spans.id"), nullable=True)
    
    name: Mapped[str] = mapped_column(String)
    type: Mapped[str] = mapped_column(String) # agent, tool, chain
    inputs: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)
    outputs: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)
    error: Mapped[str] = mapped_column(String, nullable=True)
    start_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.now)
    end_time: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=True)
    meta: Mapped[Dict[str, Any]] = mapped_column(JSON, nullable=True)

    run = relationship("Run", back_populates="spans")
    children = relationship("Span", backref="parent", remote_side=[id])
