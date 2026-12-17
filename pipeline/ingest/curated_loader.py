"""Loader for curated canonical JSON laws and provenance verification."""

from __future__ import annotations

import json
from pathlib import Path

from schemas.law_schema import CanonicalLaw


def load_canonical_law(path: Path, repo_root: Path | None = None) -> CanonicalLaw:
    """Load and validate a canonical law JSON file against `CanonicalLaw`."""
    raw_payload = json.loads(path.read_text(encoding="utf-8"))
    law = CanonicalLaw.model_validate(raw_payload)
    if repo_root is not None:
        raw_path = repo_root / law.metadata.archivo_raw
        if not raw_path.is_file():
            raise FileNotFoundError(
                f"Missing curated raw source file for {law.metadata.id}: {raw_path}"
            )
    return law


def load_all_canonical_laws(
    canonical_dir: Path,
    repo_root: Path | None = None,
) -> list[CanonicalLaw]:
    """Load all canonical law JSON files (excluding non-law catalogs)."""
    laws: list[CanonicalLaw] = []
    for json_path in sorted(canonical_dir.glob("*.json")):
        if json_path.name == "legal_cves.json" or json_path.name == "laws_registry.json":
            continue
        laws.append(load_canonical_law(json_path, repo_root=repo_root))
    return laws
