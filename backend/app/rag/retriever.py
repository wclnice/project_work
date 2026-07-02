from app.config import settings
from app.rag.vectorstore import get_vector_store
from app.schemas.chat import SourceCitation


def retrieve_relevant_chunks(query: str, *, top_k: int | None = None) -> list[SourceCitation]:
    store = get_vector_store()
    hits = store.search(query, top_k=top_k or settings.retrieval_top_k)

    citations: list[SourceCitation] = []
    for hit in hits:
        metadata = hit["metadata"]
        page = metadata.get("page")
        citations.append(
            SourceCitation(
                doc_id=str(metadata.get("doc_id", "")),
                filename=str(metadata.get("filename", "unknown")),
                page=int(page) if page else None,
                chunk_index=int(metadata.get("chunk_index", 0)),
                content=hit["content"],
                score=hit.get("score"),
            )
        )
    return citations
