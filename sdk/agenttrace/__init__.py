from .client import AgentTraceClient

try:
    from .instrumentation import AgentTraceCallbackHandler
except ImportError:
    # LangChain instrumentation is optional
    class AgentTraceCallbackHandler:
        def __init__(self, *args, **kwargs):
            raise ImportError("AgentTraceCallbackHandler requires 'langchain-core' to be installed.")

__all__ = ["AgentTraceClient", "AgentTraceCallbackHandler"]
