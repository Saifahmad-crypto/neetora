import base64
import io
import json
import os
import sys
import urllib.request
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


def load_api_key() -> str:
    for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
        if line.startswith("GEMINI_API_KEY="):
            return line.split("=", 1)[1].strip().strip('"').strip("'")
    raise RuntimeError("GEMINI_API_KEY not found in .env.local")


PROMPT = """Extract all NCERT Biology active-recall questions (True/False and Fill-in-the-Blanks) from these PDF pages.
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
If a page has no questions (e.g., cover/index/blank), return [].
Do not include markdown fences or extra text."""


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


def process_pdf(api_key: str, pdf_path: Path, class_hint: str, max_chunks: int = 0):
    reader = PdfReader(str(pdf_path))
    total = len(reader.pages)
    chunk_size = 2
    results = []
    chunk_idx = 0
    for start in range(0, total, chunk_size):
        chunk_idx += 1
        if max_chunks and chunk_idx > max_chunks:
            break
        end = min(start + chunk_size, total)
        writer = PdfWriter()
        for p in range(start, end):
            writer.add_page(reader.pages[p])
        buf = io.BytesIO()
        writer.write(buf)
        try:
            items = call_gemini(api_key, buf.getvalue())
            if isinstance(items, list):
                for it in items:
                    if isinstance(it, dict) and it.get("prompt") and it.get("answer"):
                        it.setdefault("classLevel", class_hint)
                        results.append(it)
            print(f"[{pdf_path.name}] pages {start+1}-{end}/{total}: +{len(items)} items (total {len(results)})", flush=True)
        except Exception as e:
            print(f"[{pdf_path.name}] pages {start+1}-{end} ERROR: {e}", flush=True)
    return results


def main():
    api_key = load_api_key()
    max_chunks = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    all_items = []
    all_items.extend(process_pdf(api_key, PDF1, "11", max_chunks=max_chunks))
    if not max_chunks:
        all_items.extend(process_pdf(api_key, PDF2, "12", max_chunks=0))
    OUT_FILE.write_text(json.dumps(all_items, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"DONE. Total extracted: {len(all_items)} -> {OUT_FILE}", flush=True)


if __name__ == "__main__":
    main()
