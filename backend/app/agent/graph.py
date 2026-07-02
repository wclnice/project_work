from collections.abc import Iterator

from langchain_core.messages import AIMessage, HumanMessage, ToolMessage
from langchain_core.tools import StructuredTool
from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent

from app.agent.context import get_collected_sources, reset_sources
from app.agent.tools import get_document_summary, list_documents, search_knowledge_base
from app.config import settings

AGENT_SYSTEM_PROMPT = """你是一个智能知识库问答助手，可以调用工具访问用户上传的文档知识库。

工作原则：
1. 当用户询问文档内容、技术细节、政策条款等知识性问题时，必须先调用 search_knowledge_base 检索，再基于检索结果回答。
2. 当用户询问「有哪些文档」「上传了什么文件」时，调用 list_documents。
3. 当用户想了解某份文档的概况时，先 list_documents 获取 doc_id，再调用 get_document_summary。
4. 只使用工具返回的信息作答，不要编造内容；若无相关信息，明确告知用户。
5. 回答中标注引用来源，格式为 [来源: 文件名, 第X页] 或 [来源: 文件名]。
6. 回答使用中文，简洁准确。"""


def _build_tools() -> list[StructuredTool]:
    return [
        StructuredTool.from_function(
            func=search_knowledge_base,
            name="search_knowledge_base",
            description="在知识库中检索与问题相关的文档片段。回答文档内容问题前必须调用。",
        ),
        StructuredTool.from_function(
            func=list_documents,
            name="list_documents",
            description="列出知识库中所有已上传文档及入库状态。",
        ),
        StructuredTool.from_function(
            func=get_document_summary,
            name="get_document_summary",
            description="获取指定文档的内容概览。需要传入 doc_id（UUID 字符串）。",
        ),
    ]


def _build_llm(*, streaming: bool = True) -> ChatOpenAI:
    return ChatOpenAI(
        model=settings.llm_model,
        api_key=settings.llm_api_key,
        base_url=settings.llm_base_url,
        temperature=0.2,
        streaming=streaming,
    )


def create_agent(*, streaming: bool = True):
    return create_react_agent(
        _build_llm(streaming=streaming),
        _build_tools(),
        prompt=AGENT_SYSTEM_PROMPT,
    )


def run_agent(question: str) -> tuple[str, list]:
    reset_sources()
    agent = create_agent(streaming=False)
    result = agent.invoke({"messages": [HumanMessage(content=question)]})

    answer = ""
    for message in reversed(result["messages"]):
        if isinstance(message, AIMessage) and message.content and not message.tool_calls:
            answer = message.content if isinstance(message.content, str) else str(message.content)
            break

    return answer, get_collected_sources()


def stream_agent(question: str) -> Iterator[dict]:
    """Yield SSE event payloads: token | tool_start | tool_end | sources | done | error."""
    reset_sources()
    agent = create_agent(streaming=True)
    inputs = {"messages": [HumanMessage(content=question)]}
    seen_tool_starts: set[str] = set()

    try:
        for message, metadata in agent.stream(inputs, stream_mode="messages"):
            node = metadata.get("langgraph_node")

            if node == "agent" and isinstance(message, AIMessage):
                for tool_call in message.tool_calls or []:
                    name = tool_call.get("name")
                    if name and name not in seen_tool_starts:
                        seen_tool_starts.add(name)
                        yield {"type": "tool_start", "tool": name}

                for chunk in getattr(message, "tool_call_chunks", None) or []:
                    name = chunk.get("name")
                    if name and name not in seen_tool_starts:
                        seen_tool_starts.add(name)
                        yield {"type": "tool_start", "tool": name}

                content = message.content if isinstance(message.content, str) else ""
                if content:
                    yield {"type": "token", "content": content}

            elif node == "tools" and isinstance(message, ToolMessage):
                yield {"type": "tool_end", "tool": message.name or "unknown"}

        yield {"type": "sources", "sources": [s.model_dump() for s in get_collected_sources()]}
        yield {"type": "done"}
    except Exception as exc:
        yield {"type": "error", "message": str(exc)}
