from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.config import settings
from app.rag.loader import LoadedDocument


def split_documents(
    loaded_pages: list[LoadedDocument],
    *,
    doc_id: str,
    filename: str,
) -> list[Document]:
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=settings.chunk_size,
        chunk_overlap=settings.chunk_overlap,
        length_function=len,
    )

    chunks: list[Document] = []
    chunk_index = 0
    for page in loaded_pages:
        page_chunks = splitter.split_text(page.text)
        for chunk_text in page_chunks:
            if not chunk_text.strip():
                continue
            chunks.append(
                Document(
                    page_content=chunk_text,
                    metadata={
                        "doc_id": doc_id,
                        "filename": filename,
                        "page": page.page,
                        "chunk_index": chunk_index,
                    },
                )
            )
            chunk_index += 1
    return chunks
