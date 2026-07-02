from contextvars import ContextVar

from app.schemas.chat import SourceCitation

_collected_sources: ContextVar[list[SourceCitation]] = ContextVar("collected_sources")


def reset_sources() -> None:
    _collected_sources.set([])


def add_sources(sources: list[SourceCitation]) -> None:
    current = _collected_sources.get([])
    seen = {(s.doc_id, s.chunk_index) for s in current}
    for source in sources:
        key = (source.doc_id, source.chunk_index)
        if key not in seen:
            current.append(source)
            seen.add(key)
    _collected_sources.set(current)


def get_collected_sources() -> list[SourceCitation]:
    return list(_collected_sources.get([]))
