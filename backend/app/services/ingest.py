from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.database import async_session
from app.models.document import Document
from app.rag.loader import load_document
from app.rag.splitter import split_documents
from app.rag.vectorstore import get_vector_store


async def ingest_document(doc_id: str) -> None:
    async with async_session() as db:
        await _ingest_document(doc_id, db)


async def _ingest_document(doc_id: str, db: AsyncSession) -> None:
    if not settings.llm_api_key:
        result = await db.execute(select(Document).where(Document.id == doc_id))
        document = result.scalar_one_or_none()
        if document is None:
            return
        document.status = "failed"
        document.error_message = "LLM_API_KEY is not configured"
        await db.commit()
        return

    result = await db.execute(select(Document).where(Document.id == doc_id))
    document = result.scalar_one_or_none()
    if document is None:
        return

    document.status = "processing"
    document.error_message = None
    await db.commit()

    try:
        loaded_pages = load_document(Path(document.file_path))
        if not loaded_pages:
            raise ValueError("No text could be extracted from the document")

        chunks = split_documents(
            loaded_pages,
            doc_id=document.id,
            filename=document.filename,
        )
        if not chunks:
            raise ValueError("Document produced no chunks after splitting")

        store = get_vector_store()
        store.delete_by_doc_id(document.id)
        store.add_documents(chunks)

        document.status = "ready"
        document.chunk_count = len(chunks)
        document.error_message = None
    except Exception as exc:
        document.status = "failed"
        document.chunk_count = 0
        document.error_message = str(exc)
    finally:
        await db.commit()


async def delete_document_vectors(doc_id: str) -> None:
    store = get_vector_store()
    store.delete_by_doc_id(doc_id)
