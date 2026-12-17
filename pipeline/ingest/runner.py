"""Automated multi-law ingestion runner driven by `data/laws_registry.json`."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from ingest.connectors import extract_source_text
from ingest.curated_loader import load_canonical_law
from ingest.peruvian_parser import ParseStats, parse_peruvian_law
from schemas.law_schema import CanonicalLaw
from schemas.registry_schema import LawRegistryEntry, LawsRegistry


def load_registry(path: Path) -> LawsRegistry:
    """Load and validate a `LawsRegistry` JSON file."""
    payload = json.loads(path.read_text(encoding="utf-8"))
    return LawsRegistry.model_validate(payload)


def ingest_entry(
    entry: LawRegistryEntry,
    repo_root: Path,
    write_output: bool = True,
) -> tuple[CanonicalLaw, ParseStats | None]:
    """Process one registry entry, verifying 100% expected article coverage."""
    output_path = repo_root / entry.output_canonical

    if entry.status == "curated":
        law = load_canonical_law(output_path, repo_root=repo_root)
        return law, None

    if entry.status == "pending":
        raise ValueError(f"Norm `{entry.id}` is marked `pending` and has no source ready.")

    text = extract_source_text(entry, repo_root=repo_root)
    law, stats = parse_peruvian_law(text, entry=entry)

    if entry.expected_articles:
        parsed_set = set(stats.article_numbers)
        missing = [num for num in entry.expected_articles if num not in parsed_set]
        if missing:
            raise ValueError(
                f"Incomplete article coverage for `{entry.id}`. Missing: {missing}"
            )

    if write_output:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        serialized = json.dumps(law.model_dump(mode="json"), indent=2, ensure_ascii=False)
        output_path.write_text(f"{serialized}\n", encoding="utf-8")

    return law, stats


def run_ingestion(
    registry_path: Path,
    repo_root: Path,
    law_ids: list[str] | None = None,
    check_only: bool = False,
) -> list[tuple[str, CanonicalLaw, ParseStats | None]]:
    """Run automated ingestion for all or selected entries in `laws_registry.json`."""
    registry = load_registry(registry_path)
    if law_ids:
        selected: list[LawRegistryEntry] = []
        for law_id in law_ids:
            entry = registry.get_entry(law_id)
            if entry is None:
                raise KeyError(f"Law ID `{law_id}` not found in registry {registry_path}")
            selected.append(entry)
    else:
        selected = [entry for entry in registry.laws if entry.status != "pending"]

    results: list[tuple[str, CanonicalLaw, ParseStats | None]] = []
    for entry in selected:
        law, stats = ingest_entry(entry, repo_root=repo_root, write_output=not check_only)
        results.append((entry.id, law, stats))
    return results


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for multi-law automated ingestion."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(
        description="Automated Peruvian legislation ingestion and canonical normalization."
    )
    parser.add_argument(
        "--registry",
        type=Path,
        default=repo_root / "data" / "laws_registry.json",
        help="Path to laws_registry.json.",
    )
    parser.add_argument(
        "--law-id",
        action="append",
        dest="law_ids",
        help="Specific law ID(s) to ingest. Defaults to all non-pending entries.",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Process all non-pending laws in the registry (default behavior).",
    )
    parser.add_argument(
        "--check-only",
        action="store_true",
        help="Validate and parse without writing output canonical JSON files.",
    )
    args = parser.parse_args(argv)

    results = run_ingestion(
        registry_path=args.registry,
        repo_root=repo_root,
        law_ids=args.law_ids,
        check_only=args.check_only,
    )
    for law_id, law, stats in results:
        if stats is None:
            print(f"[curated] {law_id}: {len(law.all_articles())} articles validated")
        else:
            print(
                f"[auto_ingested] {law_id}: {stats.articulos} articles, "
                f"{stats.incisos} incisos, {stats.sub_incisos} sub-incisos, "
                f"{stats.disposiciones_complementarias} disposiciones"
            )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
