import chromadb
from chromadb.config import Settings as ChromaSettings
from langchain_core.documents import Document

from app.config import settings
from app.rag.embedder import get_embeddings


class VectorStore:
    def __init__(self) -> None:
        self._client = chromadb.PersistentClient(
            path=settings.chroma_persist_dir,
            settings=ChromaSettings(anonymized_telemetry=False),
        )
        self._collection = self._client.get_or_create_collection(
            name=settings.chroma_collection,
            metadata={"hnsw:space": "cosine"},
        )
        self._embeddings = get_embeddings()

    def add_documents(self, documents: list[Document]) -> None:
        if not documents:
            return

        texts = [doc.page_content for doc in documents]
        embeddings = self._embed_in_batches(texts)
        ids = [
            f"{doc.metadata['doc_id']}_{doc.metadata['chunk_index']}"
            for doc in documents
        ]
        metadatas = [
            {
                "doc_id": doc.metadata["doc_id"],
                "filename": doc.metadata["filename"],
                "page": doc.metadata.get("page") or 0,
                "chunk_index": doc.metadata["chunk_index"],
            }
            for doc in documents
        ]

        self._collection.add(
            ids=ids,
            embeddings=embeddings,
            documents=texts,
            metadatas=metadatas,
        )

    def _embed_in_batches(self, texts: list[str]) -> list[list[float]]:
        batch_size = settings.embedding_batch_size
        all_embeddings: list[list[float]] = []
        for start in range(0, len(texts), batch_size):
            batch = texts[start : start + batch_size]
            all_embeddings.extend(self._embeddings.embed_documents(batch))
        return all_embeddings

    def delete_by_doc_id(self, doc_id: str) -> None:
        self._collection.delete(where={"doc_id": doc_id})

    def get_chunks_by_doc_id(self, doc_id: str, *, limit: 5) -> list[dict]:
        result = self._collection.get(
            where={"doc_id": doc_id},
            include=["documents", "metadatas"],
            limit=limit,
        )
        chunks: list[dict] = []
        if not result["ids"]:
            return chunks

        for index, chunk_id in enumerate(result["ids"]):
            chunks.append(
                {
                    "id": chunk_id,
                    "content": result["documents"][index] if result["documents"] else "",
                    "metadata": result["metadatas"][index] if result["metadatas"] else {},
                }
            )
        return chunks

    def search(self, query: str, *, top_k: int) -> list[dict]:
        query_embedding = self._embeddings.embed_query(query)
        result = self._collection.query(
            query_embeddings=[query_embedding],
            n_results=top_k,
            include=["documents", "metadatas", "distances"],
        )

        hits: list[dict] = []
        if not result["ids"] or not result["ids"][0]:
            return hits

        for index, chunk_id in enumerate(result["ids"][0]):
            metadata = result["metadatas"][0][index] if result["metadatas"] else {}
            distance = result["distances"][0][index] if result["distances"] else None
            hits.append(
                {
                    "id": chunk_id,
                    "content": result["documents"][0][index] if result["documents"] else "",
                    "metadata": metadata or {},
                    "score": 1 - distance if distance is not None else None,
                }
            )
        return hits


_vector_store: VectorStore | None = None


def get_vector_store() -> VectorStore:
    global _vector_store
    if _vector_store is None:
        _vector_store = VectorStore()
    return _vector_store
