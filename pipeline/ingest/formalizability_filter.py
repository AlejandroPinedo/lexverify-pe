"""Zero-token heuristic classifier identifying formally verifiable Peruvian articles."""

from __future__ import annotations

import argparse
import json
import re
from dataclasses import asdict, dataclass
from pathlib import Path

from ingest.curated_loader import load_canonical_law
from ingest.runner import load_registry
from schemas.law_schema import Article, CanonicalLaw

_SIGNAL_PATTERNS: list[tuple[str, int, re.Pattern[str]]] = [
    (
        "plazos",
        25,
        re.compile(
            r"\b\d+\s*(?:\([^)]+\)\s*)?(?:d[ií]as?(?:\s+h[aá]biles|\s+calendario|\s+naturales)?|mes(?:es)?|a[nñ]os?|horas?|minutos?)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "uit_moneda",
        25,
        re.compile(r"\b(?:UIT|S/|RMV|remuneraci[oó]n\s+m[ií]nima)\b", re.IGNORECASE),
    ),
    (
        "porcentajes",
        20,
        re.compile(r"\b\d+(?:\.\d+)?\s*%|\bpor\s+ciento\b", re.IGNORECASE),
    ),
    (
        "fracciones_quorum",
        20,
        re.compile(
            r"\b(?:tercio|tercera\s+parte|dos\s+tercios|quinta\s+parte|mitad|1/3|2/3|qu[oó]rum|mayor[ií]a\s+absoluta|unanimidad)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "umbrales_comparativos",
        15,
        re.compile(
            r"\b(?:mayor|menor|igual|superior|inferior|m[ií]nimo|m[aá]ximo|al\s+menos|no\s+exceda|tope|l[ií]mite)\b",
            re.IGNORECASE,
        ),
    ),
    (
        "sanciones_edades",
        15,
        re.compile(
            r"\b(?:multa|sanci[oó]n|indemnizaci[oó]n|prescripci[oó]n|caducidad|edad|\d+\s+a[nñ]os\s+de\s+edad)\b",
            re.IGNORECASE,
        ),
    ),
]


@dataclass(frozen=True)
class ArticleFormalizability:
    """Formalizability score for a canonical article without spending LLM tokens."""

    law_id: str
    article_numero: str
    epigrafe: str
    score: int
    matched_signals: list[str]
    recommended_for_llm: bool


def _collect_article_text(article: Article) -> str:
    parts = [article.epigrafe, article.texto]
    for inc in article.incisos:
        parts.append(inc.texto)
        for sub in inc.sub_incisos:
            parts.append(sub.texto)
    return "\n".join(parts)


def score_article_formalizability(
    law_id: str,
    article: Article,
    threshold: int = 40,
) -> ArticleFormalizability:
    """Score how amenable an article is to deterministic Lean 4 modeling (0-100)."""
    text = _collect_article_text(article)
    raw_score = 0
    signals: list[str] = []
    for name, weight, pattern in _SIGNAL_PATTERNS:
        if pattern.search(text):
            raw_score += weight
            signals.append(name)

    score = min(100, raw_score)
    return ArticleFormalizability(
        law_id=law_id,
        article_numero=article.numero,
        epigrafe=article.epigrafe,
        score=score,
        matched_signals=signals,
        recommended_for_llm=score >= threshold,
    )


def filter_canonical_law(
    law: CanonicalLaw,
    threshold: int = 40,
) -> list[ArticleFormalizability]:
    """Score every article across titles and chapters of a `CanonicalLaw`."""
    results: list[ArticleFormalizability] = []
    for title in law.titulos:
        for art in title.articulos_directos:
            results.append(score_article_formalizability(law.metadata.id, art, threshold))
        for chap in title.capitulos:
            for art in chap.articulos:
                results.append(score_article_formalizability(law.metadata.id, art, threshold))
    return sorted(results, key=lambda item: (-item.score, item.article_numero))


def run_filter_all(
    repo_root: Path,
    min_score: int = 40,
) -> list[ArticleFormalizability]:
    """Scan all canonical laws in `data/laws_registry.json` and rank formalizable articles."""
    registry = load_registry(repo_root / "data" / "laws_registry.json")
    all_items: list[ArticleFormalizability] = []
    for entry in registry.laws:
        canonical_path = repo_root / entry.output_canonical
        if not canonical_path.is_file():
            continue
        law = load_canonical_law(canonical_path, repo_root=repo_root)
        all_items.extend(filter_canonical_law(law, threshold=min_score))
    return sorted(all_items, key=lambda item: (-item.score, item.law_id, item.article_numero))


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint to rank formalizable articles with zero LLM token cost."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(
        description="Filter Peruvian articles suitable for deterministic Lean 4 formalization."
    )
    parser.add_argument("--all", action="store_true", help="Scan all registered canonical laws.")
    parser.add_argument("--law", type=Path, default=None, help="Scan a single canonical JSON file.")
    parser.add_argument("--min-score", type=int, default=40)
    parser.add_argument("--output-json", type=Path, default=None)
    args = parser.parse_args(argv)

    if args.law is not None:
        law = load_canonical_law(args.law, repo_root=repo_root)
        items = filter_canonical_law(law, threshold=args.min_score)
    else:
        items = run_filter_all(repo_root=repo_root, min_score=args.min_score)

    selected = [item for item in items if item.recommended_for_llm]
    print(f"Scanned {len(items)} articles; {len(selected)} scored >= {args.min_score}.")
    for item in selected[:15]:
        print(
            f"  [{item.score:3d}] {item.law_id} Art. {item.article_numero} "
            f"({', '.join(item.matched_signals)})"
        )

    if args.output_json is not None:
        args.output_json.parent.mkdir(parents=True, exist_ok=True)
        args.output_json.write_text(
            json.dumps([asdict(item) for item in selected], indent=2, ensure_ascii=False) + "\n",
            encoding="utf-8",
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
