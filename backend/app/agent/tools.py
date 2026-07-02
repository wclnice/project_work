from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session

from app.config import settings
from app.models.document import Document
from app.rag.retriever import retrieve_relevant_chunks
from app.rag.vectorstore import get_vector_store


def _sync_session() -> Session:
    sync_url = settings.database_url.replace("sqlite+aiosqlite", "sqlite")
    engine = create_engine(sync_url)
    return Session(engine)


def search_knowledge_base(query: str) -> str:
    """在知识库中检索与 query 相关的文档片段。回答文档内容相关问题前必须先调用此工具。"""
    from app.agent.context import add_sources

    sources = retrieve_relevant_chunks(query)
    add_sources(sources)

    if not sources:
        return "未在知识库中找到与问题相关的内容。"

    blocks: list[str] = []
    for index, source in enumerate(sources, start=1):
        page_label = f", 第{source.page}页" if source.page else ""
        blocks.append(
            f"[片段{index}] 来源: {source.filename}{page_label}\n{source.content}"
        )
    return "\n\n".join(blocks)


def list_documents() -> str:
    """列出知识库中所有已上传文档及其入库状态。"""
    with _sync_session() as session:
        documents = session.scalars(select(Document).order_by(Document.created_at.desc())).all()

    if not documents:
        return "知识库中暂无文档，请先上传 PDF、Word、Markdown 或 TXT 文件。"

    lines: list[str] = []
    for doc in documents:
        size_kb = round(doc.file_size / 1024, 1)
        lines.append(
            f"- {doc.filename} | 状态: {doc.status} | 分块数: {doc.chunk_count} | 大小: {size_kb} KB | ID: {doc.id}"
        )
    return "\n".join(lines)


def get_document_summary(doc_id: str) -> str:
    """获取指定文档的前几个内容片段，用于了解文档概况。参数 doc_id 为文档 UUID。"""
    with _sync_session() as session:
        document = session.scalar(select(Document).where(Document.id == doc_id))

    if document is None:
        return f"未找到 ID 为 {doc_id} 的文档。"

    if document.status != "ready":
        return f"文档「{document.filename}」尚未入库完成，当前状态: {document.status}。"

    store = get_vector_store()
    chunks = store.get_chunks_by_doc_id(doc_id, limit=3)
    if not chunks:
        return f"文档「{document.filename}」已入库但未找到可读取的内容片段。"

    preview_blocks: list[str] = []
    for index, chunk in enumerate(chunks, start=1):
        preview_blocks.append(f"[片段{index}]\n{chunk['content'][:500]}")

    return (
        f"文档: {document.filename}\n"
        f"分块总数: {document.chunk_count}\n\n"
        + "\n\n".join(preview_blocks)
    )
