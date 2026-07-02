import json
from collections.abc import AsyncGenerator, Iterator

from app.agent.graph import run_agent, stream_agent
from app.schemas.chat import ChatResponse, SourceCitation


def answer_question(question: str, *, top_k: int | None = None) -> ChatResponse:
    # top_k 由 Agent 内部 search_knowledge_base 工具使用默认配置
    _ = top_k
    answer, sources = run_agent(question)
    return ChatResponse(answer=answer, sources=sources)


def iter_sse_events(question: str) -> Iterator[str]:
    for event in stream_agent(question):
        yield f"data: {json.dumps(event, ensure_ascii=False)}\n\n"


async def async_sse_events(question: str) -> AsyncGenerator[str, None]:
    for line in iter_sse_events(question):
        yield line
