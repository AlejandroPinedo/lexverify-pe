"""Phase 5 / v2.0 tests: zero-token filter, El Peruano watchdog, and split web JSON."""

from __future__ import annotations

import json
from pathlib import Path

from ingest.el_peruano_monitor import (
    detect_norm_impacts,
    extract_norm_identifiers,
    render_watchdog_markdown,
)
from ingest.formalizability_filter import run_filter_all

REPO_ROOT = Path(__file__).resolve().parents[2]
PUBLIC_DATA_DIR = REPO_ROOT / "web" / "public" / "data"
BUNDLE_PATH = REPO_ROOT / "web" / "src" / "data" / "lexverify-bundle.json"


def test_formalizability_filter_prioritizes_numeric_articles() -> None:
    """Verify zero-token filter finds >= 12 high-value candidates and ranks DP Art. 39."""
    candidates = run_filter_all(REPO_ROOT, min_score=40)
    selected = [c for c in candidates if c.recommended_for_llm]
    assert len(selected) >= 12
    dp_39 = [
        c
        for c in selected
        if c.law_id == "datos_personales_29733" and c.article_numero == "39"
    ]
    assert len(dp_39) == 1
    assert dp_39[0].score >= 60


def test_el_peruano_monitor_detects_known_norm_impacts() -> None:
    """Verify norm identifier extraction matches notices to registered laws."""
    ids = extract_norm_identifiers(
        "Decreto Legislativo N.° 1276 modifica Ley N.° 27444 y Resolución SBS N.° 3274-2017"
    )
    assert {"1276", "27444", "3274-2017"} <= ids

    notices = [
        {
            "title": "Modifican artículos de la Ley N.° 27444 y Decreto Legislativo N.° 1276",
            "url": "https://elperuano.pe/norma-simulada",
            "date": "2026-12-23",
            "summary": "También referencia Resolución SBS N.° 3274-2017.",
        }
    ]
    alerts = detect_norm_impacts(notices, repo_root=REPO_ROOT)
    impacted_ids = {a.matched_law_id for a in alerts}
    assert {
        "lpag_27444",
        "responsabilidad_fiscal_1276",
        "sbs_conducta_mercado_3274_2017",
    } <= impacted_ids

    md = render_watchdog_markdown(alerts, source_label="test-fixture")
    assert "lpag_27444" in md
    assert "Watchdog Diario Oficial El Peruano" in md


def test_split_web_data_matches_bundle() -> None:
    """Verify lazy-loaded `web/public/data/index.json` and 29 `laws/*.json` files match bundle."""
    index_path = PUBLIC_DATA_DIR / "index.json"
    laws_dir = PUBLIC_DATA_DIR / "laws"
    assert index_path.is_file()
    assert laws_dir.is_dir()

    bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
    index_data = json.loads(index_path.read_text(encoding="utf-8"))

    assert index_data["summary"] == bundle["summary"]
    assert len(index_data["cves"]) == 35
    assert len(index_data["laws"]) == 29

    for light_law in index_data["laws"]:
        assert light_law["lean_files"] == []
        assert light_law["canonical"]["titulos"] == []
        assert light_law["canonical"]["disposiciones_complementarias"] == []

        chunk_path = laws_dir / f"{light_law['id']}.json"
        assert chunk_path.is_file(), f"Missing split law chunk: {chunk_path}"
        chunk_data = json.loads(chunk_path.read_text(encoding="utf-8"))
        full_law = next(l for l in bundle["laws"] if l["id"] == light_law["id"])
        assert chunk_data == full_law
