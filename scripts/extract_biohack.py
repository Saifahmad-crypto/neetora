import argparse
import base64
import io
import json
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path
from pypdf import PdfReader, PdfWriter

ROOT = Path(__file__).resolve().parent.parent
ENV_FILE = ROOT / ".env.local"
OUT_FILE = Path(
    r"C:\Users\saif4\.gemini\antigravity\brain\05416cd5-9074-4014-9ef9-b4961aadd731\scratch\biohack_extracted.json"
)
PDF1 = Path(
    r"C:\Users\saif4\.gemini\antigravity\brain\05416cd5-9074-4014-9ef9-b4961aadd731\scratch\biohack1.pdf"
)
PDF2 = Path(
    r"C:\Users\saif4\.gemini\antigravity\brain\05416cd5-9074-4014-9ef9-b4961aadd731\scratch\biohack2.pdf"
)

PROMPT = """Extract all NCERT Biology active-recall questions (True/False and Fill-in-the-Blanks) from this PDF page.
Return ONLY a valid JSON array of objects with this exact schema:
[
  {
    "chapter": "Chapter Name",
    "classLevel": "11" or "12",
    "type": "tf" or "fib",
    "prompt": "Question text (use ___ for blanks in fib)",
    "answer": "True" or "False" or "exact blank answer(s)"
  }
]
If the page has no questions (e.g., cover/index/blank/only answers), return [].
Do not include markdown fences or extra text."""


def load_api_key() -> str:
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        if line.startswith("GEMINI_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("GEMINI_API_KEY not found in .env.local")


def call_gemini(api_key: str, pdf_bytes: bytes) -> list:
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key={api_key}"
    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "inlineData": {
                            "mimeType": "application/pdf",
                            "data": base64.b64encode(pdf_bytes).decode("ascii"),
                        }
                    },
                    {"text": PROMPT},
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
            "temperature": 0.1,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    text = data["candidates"][0]["content"]["parts"][0]["text"]
    return json.loads(text)


def extract_page(api_key: str, page_num: int, page_bytes: bytes, class_hint: str):
    try:
        items = call_gemini(api_key, page_bytes)
        valid = []
        if isinstance(items, list):
            for it in items:
                if isinstance(it, dict) and it.get("prompt") and it.get("answer"):
                    it.setdefault("classLevel", class_hint)
                    it["page"] = page_num
                    valid.append(it)
        return page_num, valid, None
    except Exception as e:
        return page_num, [], str(e)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--pdf", type=int, choices=[1, 2], required=True)
    parser.add_argument("--start", type=int, default=1)
    parser.add_argument("--end", type=int, default=50)
    parser.add_argument("--workers", type=int, default=5)
    args = parser.parse_args()

    api_key = load_api_key()
    pdf_path = PDF1 if args.pdf == 1 else PDF2
    class_hint = "11" if args.pdf == 1 else "12"
    reader = PdfReader(str(pdf_path))
    total = len(reader.pages)
    start = max(1, args.start)
    end = min(total, args.end)

    tasks = []
    for p in range(start, end + 1):
        writer = PdfWriter()
        writer.add_page(reader.pages[p - 1])
        buf = io.BytesIO()
        writer.write(buf)
        tasks.append((p, buf.getvalue()))

    existing = []
    if OUT_FILE.exists():
        try:
            existing = json.loads(OUT_FILE.read_text(encoding="utf-8"))
        except Exception:
            existing = []

    batch_items = []
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = [
            pool.submit(extract_page, api_key, p, b, class_hint)
            for p, b in tasks
        ]
        for fut in as_completed(futures):
            p, valid, err = fut.result()
            if err:
                print(f"[PDF{args.pdf} p.{p}] ERR: {err}", flush=True)
            else:
                batch_items.extend(valid)
                print(f"[PDF{args.pdf} p.{p}] +{len(valid)} items", flush=True)

    existing.extend(batch_items)
    OUT_FILE.write_text(
        json.dumps(existing, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    print(
        f"BATCH DONE (PDF{args.pdf} p.{start}-{end}): +{len(batch_items)} items (total saved: {len(existing)})",
        flush=True,
    )


if __name__ == "__main__":
    main()
