import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:8001"


def post_json(path: str, payload: dict) -> tuple[int, str]:
    req = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req) as resp:
            return resp.status, resp.read().decode()
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read().decode()


def upload_file(path: Path) -> dict:
    boundary = "----BoundaryTest123"
    content = path.read_bytes()
    body = (
        f"--{boundary}\r\n"
        f'Content-Disposition: form-data; name="file"; filename="{path.name}"\r\n'
        "Content-Type: text/plain\r\n\r\n"
    ).encode("utf-8") + content + f"\r\n--{boundary}--\r\n".encode("utf-8")

    req = urllib.request.Request(
        f"{BASE}/api/v1/documents/upload",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
        method="POST",
    )
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode())


def get_json(path: str) -> dict:
    with urllib.request.urlopen(f"{BASE}{path}") as resp:
        return json.loads(resp.read().decode())


if __name__ == "__main__":
    print("1. Health check")
    print(get_json("/health"))

    print("\n2. Upload sample document")
    uploaded = upload_file(Path(__file__).parent / "test_data" / "sample.txt")
    print(uploaded)
    doc_id = uploaded["id"]

    print("\n3. Wait for ingestion")
    for _ in range(30):
        time.sleep(2)
        doc = get_json(f"/api/v1/documents/{doc_id}")
        print(f"   status={doc['status']} chunks={doc['chunk_count']}")
        if doc["status"] in {"ready", "failed"}:
            if doc["status"] == "failed":
                print("   error:", doc.get("error_message"))
                raise SystemExit(1)
            break
    else:
        raise SystemExit("Ingestion timeout")

    print("\n4. Ask question")
    status, body = post_json("/api/v1/chat", {"question": "这个项目的主要功能有哪些？"})
    print(f"   status={status}")
    data = json.loads(body)
    print("   answer:", data.get("answer", body)[:300])
    print("   sources:", len(data.get("sources", [])))
