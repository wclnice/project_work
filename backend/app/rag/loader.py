from dataclasses import dataclass
from pathlib import Path


SUPPORTED_EXTENSIONS = {".pdf", ".docx", ".md", ".txt", ".markdown"}


@dataclass
class LoadedDocument:
    text: str
    page: int | None = None


def load_document(file_path: Path) -> list[LoadedDocument]:
    suffix = file_path.suffix.lower()
    if suffix not in SUPPORTED_EXTENSIONS:
        raise ValueError(f"Unsupported file type: {suffix}")

    if suffix == ".pdf":
        return _load_pdf(file_path)
    if suffix == ".docx":
        return _load_docx(file_path)
    return _load_text(file_path)


def _load_pdf(file_path: Path) -> list[LoadedDocument]:
    from pypdf import PdfReader

    reader = PdfReader(str(file_path))
    pages: list[LoadedDocument] = []
    for index, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        if text.strip():
            pages.append(LoadedDocument(text=text.strip(), page=index + 1))
    return pages


def _load_docx(file_path: Path) -> list[LoadedDocument]:
    from docx import Document as DocxDocument

    doc = DocxDocument(str(file_path))
    paragraphs = [paragraph.text.strip() for paragraph in doc.paragraphs if paragraph.text.strip()]
    if not paragraphs:
        return []
    return [LoadedDocument(text="\n".join(paragraphs))]


def _load_text(file_path: Path) -> list[LoadedDocument]:
    text = file_path.read_text(encoding="utf-8", errors="ignore").strip()
    if not text:
        return []
    return [LoadedDocument(text=text)]
