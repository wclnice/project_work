from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.config import settings
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.chat import answer_question, async_sse_events

router = APIRouter(prefix="/chat", tags=["chat"])


def _check_api_key() -> None:
    if not settings.llm_api_key:
        raise HTTPException(
            status_code=500,
            detail="LLM_API_KEY is not configured. Set DASHSCOPE_API_KEY or LLM_API_KEY in environment.",
        )


@router.post("", response_model=ChatResponse)
async def chat(request: ChatRequest) -> ChatResponse:
    _check_api_key()
    try:
        return answer_question(request.question, top_k=request.top_k)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Chat failed: {exc}") from exc


@router.post("/stream")
async def chat_stream(request: ChatRequest) -> StreamingResponse:
    """SSE 流式问答。事件类型: token | tool_start | tool_end | sources | done | error"""
    _check_api_key()
    return StreamingResponse(
        async_sse_events(request.question),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
