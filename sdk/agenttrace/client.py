import asyncio
import os
import time
from typing import List, Dict, Any, Optional
import httpx

# Re-use schemas concepts, but defining them locally to avoid dependency on backend code
# or we could make a shared 'agenttrace-schema' package later.
# For now, simple dicts or minimal classes.

class AgentTraceClient:
    def __init__(self, api_key: Optional[str] = None, base_url: Optional[str] = None):
        self.api_key = api_key or os.getenv("AGENTTRACE_API_KEY")
        self.base_url = base_url or os.getenv("AGENTTRACE_API_URL", "http://localhost:8000/api/v1")
        
        if not self.api_key:
            print("[AgentTrace] Warning: No API Key provided or found in AGENTTRACE_API_KEY environment variable.")
            
        self.client = httpx.AsyncClient(
            base_url=self.base_url, 
            headers={"X-API-Key": self.api_key} if self.api_key else {}
        )
        self._queue = asyncio.Queue()
        self._worker_task = None
        self._running = False

    async def start(self):
        if not self._running:
            self._running = True
            self._worker_task = asyncio.create_task(self._worker())

    async def stop(self):
        self._running = False
        if self._worker_task:
            await self._queue.join()
            self._worker_task.cancel()
            try:
                await self._worker_task
            except asyncio.CancelledError:
                pass
        await self.client.aclose()

    def add_span(self, span_data: Dict[str, Any]):
        self._queue.put_nowait(span_data)

    async def _worker(self):
        batch = []
        while self._running:
            try:
                # Wait for items or timeout to flush
                try:
                    item = await asyncio.wait_for(self._queue.get(), timeout=1.0)
                    batch.append(item)
                    self._queue.task_done()
                except asyncio.TimeoutError:
                    pass
                
                if batch:
                    # Flush
                    await self._flush(batch)
                    batch = []
            except Exception as e:
                print(f"[AgentTrace] Worker error: {e}")
                # Don't crash the worker

    async def _flush(self, spans: List[Dict[str, Any]]):
        # We need to group specific span types if the API expects hierarchal or flat
        # API expects TraceBatch. 
        # For simplicity, let's assume one batch per run, or mixed. 
        # Our API endpoint expects a TraceBatch with a run_id.
        # So we should group by run_id.
        
        from collections import defaultdict
        grouped = defaultdict(list)
        for s in spans:
            run_id = s.get("run_id")
            if run_id:
                grouped[run_id].append(s)
        
        for run_id, run_spans in grouped.items():
            payload = {
                "run_id": run_id,
                "spans": run_spans
                # "run_update": ... could infer status from spans if needed
            }
            try:
                resp = await self.client.post("/traces", json=payload)
                if resp.status_code >= 400:
                    print(f"[AgentTrace] Error sending traces ({resp.status_code}): {resp.text}")
                    resp.raise_for_status()
            except Exception as e:
                import traceback
                traceback.print_exc()
                print(f"[AgentTrace] Failed to send traces: {e}")
