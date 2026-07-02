import json
import sys
import urllib.error
import urllib.request

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8000"


def post_json(path: str, payload: dict) -> tuple[int, dict]:
    req = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, json.loads(resp.read().decode())
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read().decode())


def post_stream(path: str, payload: dict) -> list[dict]:
    req = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    events: list[dict] = []
    with urllib.request.urlopen(req) as resp:
        for line in resp:
            text = line.decode("utf-8").strip()
            if text.startswith("data: "):
                events.append(json.loads(text[6:]))
    return events


if __name__ == "__main__":
    print("1. Agent chat (sync)")
    status, data = post_json("/api/v1/chat", {"question": "这个项目的主要功能有哪些？"})
    print(f"   status={status}, sources={len(data.get('sources', []))}")
    print(f"   answer preview: {data.get('answer', '')[:120]}...")

    print("\n2. Agent chat (SSE stream)")
    events = post_stream("/api/v1/chat/stream", {"question": "知识库有哪些文档？"})
    types = [e.get("type") for e in events]
    token_count = sum(1 for e in events if e.get("type") == "token")
    print(f"   events={len(events)}, types={types}")
    print(f"   token chunks={token_count}")
    print(f"   has done={'done' in types}")

    if status != 200 or "done" not in types:
        raise SystemExit(1)
    print("\nPhase 2 verification passed.")
