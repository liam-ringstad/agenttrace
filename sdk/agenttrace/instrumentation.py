import uuid
import datetime
from typing import Any, Dict, List, Optional, Union
from uuid import UUID

from langchain_core.callbacks import BaseCallbackHandler
from langchain_core.outputs import LLMResult

from agenttrace.client import AgentTraceClient

class AgentTraceCallbackHandler(BaseCallbackHandler):
    def __init__(self, client: AgentTraceClient, run_id: Optional[UUID] = None, project_id: Optional[str] = None):
        self.client = client
        self.root_run_id = run_id or uuid.uuid4()
        self.project_id = project_id
        
        # Ensure client background worker is running (user should stick to async context manager ideally)
        # But we can try to fire and forget if needed.
        
    def _now(self):
        return datetime.datetime.utcnow().isoformat()

    def on_chain_start(
        self, serialized: Dict[str, Any], inputs: Dict[str, Any], *, run_id: UUID, parent_run_id: Optional[UUID] = None, **kwargs: Any
    ) -> Any:
        # Map run_id to our persistent Run or just allow LangChain's ID
        # LangChain generates new run_ids for every step. 
        # We want to link them to our 'root' run if possible.
        
        safe_inputs = inputs if isinstance(inputs, dict) else {"input": inputs}
        
        span = {
            "id": str(run_id),
            "run_id": str(self.root_run_id),
            "parent_id": str(parent_run_id) if parent_run_id else None,
            "name": serialized.get("name", "Chain") if serialized else "Chain",
            "type": "chain",
            "inputs": safe_inputs,
            "start_time": self._now(),
        }
        self.client.add_span(span)

    def on_chain_end(
        self, outputs: Dict[str, Any], *, run_id: UUID, parent_run_id: Optional[UUID] = None, **kwargs: Any
    ) -> Any:
        safe_outputs = outputs if isinstance(outputs, dict) else {"output": outputs}
        span = {
            "id": str(run_id),
            "run_id": str(self.root_run_id),
            "outputs": safe_outputs,
            "end_time": self._now(),
        }
        self.client.add_span(span)

    def on_chain_error(
        self, error: Union[Exception, KeyboardInterrupt], *, run_id: UUID, parent_run_id: Optional[UUID] = None, **kwargs: Any
    ) -> Any:
        span = {
            "id": str(run_id),
            "run_id": str(self.root_run_id),
            "error": str(error),
            "end_time": self._now(),
        }
        self.client.add_span(span)

    # Implement tool and llm callbacks similarly...
    def on_tool_start(self, serialized: Dict[str, Any], input_str: str, *, run_id: UUID, parent_run_id: Optional[UUID] = None, **kwargs: Any) -> Any:
         span = {
            "id": str(run_id),
            "run_id": str(self.root_run_id),
            "parent_id": str(parent_run_id) if parent_run_id else None,
            "name": serialized.get("name", "Tool"),
            "type": "tool",
            "inputs": {"input": input_str},
            "start_time": self._now(),
        }
         self.client.add_span(span)

    def on_tool_end(self, output: Any, *, run_id: UUID, parent_run_id: Optional[UUID] = None, **kwargs: Any) -> Any:
        span = {
            "id": str(run_id),
            "run_id": str(self.root_run_id),
            "outputs": {"output": str(output)},
            "end_time": self._now(),
        }
        self.client.add_span(span)

    def on_tool_error(self, error: Union[Exception, KeyboardInterrupt], *, run_id: UUID, parent_run_id: Optional[UUID] = None, **kwargs: Any) -> Any:
        span = {
            "id": str(run_id),
            "run_id": str(self.root_run_id),
            "error": str(error),
            "end_time": self._now(),
        }
        self.client.add_span(span)
