import json
import re
from pathlib import Path

IN_FILE = Path(
    r"C:\Users\saif4\.gemini\antigravity\brain\05416cd5-9074-4014-9ef9-b4961aadd731\scratch\biohack_extracted.json"
)
OUT_FILE = (
    Path(__file__).resolve().parent.parent
    / "src"
    / "data"
    / "biohack"
    / "biohackPdfExtracted.ts"
)

KNOWN_SLUGS = [
    "the-living-world",
    "biological-classification",
    "plant-kingdom",
    "animal-kingdom",
    "morphology-of-flowering-plants",
    "anatomy-of-flowering-plants",
    "structural-organisation-in-animals",
    "cell-the-unit-of-life",
    "biomolecules",
    "cell-cycle-and-cell-division",
    "photosynthesis-in-higher-plants",
    "respiration-in-plants",
    "plant-growth-and-development",
    "breathing-and-exchange-of-gases",
    "body-fluids-and-circulation",
    "excretory-products-and-their-elimination",
    "locomotion-and-movement",
    "neural-control-and-coordination",
    "chemical-coordination-and-integration",
    "sexual-reproduction-in-flowering-plants",
    "human-reproduction",
    "reproductive-health",
    "principles-of-inheritance-and-variation",
    "molecular-basis-of-inheritance",
    "evolution",
    "human-health-and-disease",
    "microbes-in-human-welfare",
    "biotechnology-principles-and-processes",
    "biotechnology-and-its-applications",
    "organisms-and-populations",
    "ecosystem",
    "biodiversity-and-conservation",
]


def match_slug(chapter_name: str) -> str:
    norm = re.sub(r"[^a-z0-9]+", "-", chapter_name.lower()).strip("-")
    if norm in KNOWN_SLUGS:
        return norm
    for slug in KNOWN_SLUGS:
        if slug in norm or norm in slug:
            return slug
    # Fallback word overlap
    words = set(norm.split("-")) - {"and", "in", "of", "the", "its"}
    best_slug = KNOWN_SLUGS[0]
    best_score = 0
    for slug in KNOWN_SLUGS:
        score = len(words & set(slug.split("-")))
        if score > best_score:
            best_score = score
            best_slug = slug
    return best_slug


def main():
    if not IN_FILE.exists():
        print("No extracted JSON found.")
        return
    raw = json.loads(IN_FILE.read_text(encoding="utf-8"))
    grouped: dict[str, list[dict]] = {}
    seen_prompts: set[str] = set()
    idx = 0
    for item in raw:
        prompt = str(item.get("prompt", "")).strip()
        answer = str(item.get("answer", "")).strip()
        qtype = item.get("type", "fib")
        if qtype not in ("tf", "fib") or not prompt or not answer:
            continue
        key = prompt.lower()
        if key in seen_prompts:
            continue
        seen_prompts.add(key)
        idx += 1
        slug = match_slug(str(item.get("chapter", "")))
        grouped.setdefault(slug, []).append(
            {
                "id": f"bh-pdf-{idx}",
                "type": qtype,
                "prompt": prompt,
                "answer": answer,
            }
        )

    ts = (
        "import type { BioHackItem } from './biohackData'\n\n"
        "export const BIOHACK_PDF_EXTRACTED: Record<string, BioHackItem[]> = "
        + json.dumps(grouped, indent=2, ensure_ascii=False)
        + "\n"
    )
    OUT_FILE.write_text(ts, encoding="utf-8")
    total = sum(len(v) for v in grouped.values())
    print(f"Wrote {total} questions across {len(grouped)} chapters to {OUT_FILE}")


if __name__ == "__main__":
    main()
