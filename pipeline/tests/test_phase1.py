"""Phase 1 tests: canonical schemas, curated pilot laws, and Legal CVE reporter."""

from __future__ import annotations

from datetime import date
from pathlib import Path

import pytest
from pydantic import ValidationError

from ingest.curated_loader import load_all_canonical_laws
from schemas import (
    Article,
    CanonicalLaw,
    NormMetadata,
    NormType,
    Title,
)
from verifier.cve_reporter import (
    generate_reports,
    load_cve_catalog,
    verify_cve_lean_reference,
)

REPO_ROOT = Path(__file__).resolve().parents[2]
CANONICAL_DIR = REPO_ROOT / "data" / "canonical"
REPORTS_DIR = REPO_ROOT / "reports"


def test_curated_canonical_laws_validate_and_cover_articles() -> None:
    """Validate LPAG 27444 and TUO LIR canonical JSON files and raw provenance."""
    laws = load_all_canonical_laws(CANONICAL_DIR, repo_root=REPO_ROOT)
    by_id = {law.metadata.id: law for law in laws}

    assert {"lpag_27444", "lir_tuo"}.issubset(set(by_id))

    lpag = by_id["lpag_27444"]
    lpag_articles = {art.numero for art in lpag.all_articles()}
    assert lpag_articles == {"24", "35", "38", "39", "145", "199", "218", "225"}
    art_218 = lpag.get_article("218")
    assert art_218 is not None
    assert len(art_218.incisos) == 2
    assert len(art_218.modificatorias) == 1
    assert len(lpag.disposiciones_complementarias) == 1

    lir = by_id["lir_tuo"]
    lir_articles = {art.numero for art in lir.all_articles()}
    assert lir_articles == {"46", "53", "75"}
    art_53 = lir.get_article("53")
    assert art_53 is not None
    assert len(art_53.incisos) == 5
    assert len(lir.historial_modificatorias) >= 4


def test_canonical_law_rejects_duplicate_articles() -> None:
    """Ensure `CanonicalLaw` fails validation if duplicate article numbers appear."""
    meta = NormMetadata(
        id="dup_test",
        codigo_oficial="Ley Test",
        titulo="Ley de Prueba",
        tipo=NormType.LEY,
        entidad_emisora="Congreso",
        fecha_publicacion=date(2026, 1, 1),
        fecha_vigencia=date(2026, 1, 2),
        fecha_corte=date(2026, 12, 16),
        fuente_oficial="El Peruano",
        fuente_url="https://elperuano.pe/",
        archivo_raw="data/raw/lpag_27444_tuo_2019_y_ley_31603.txt",
    )
    art = Article(
        numero="1",
        epigrafe="Objeto",
        texto="Texto de prueba",
        fecha_vigencia=date(2026, 1, 2),
    )
    with pytest.raises(ValidationError, match="Duplicate article numbers"):
        CanonicalLaw(
            metadata=meta,
            titulos=[Title(numero="I", titulo="General", articulos_directos=[art, art])],
        )


def test_legal_cves_catalog_and_lean_references() -> None:
    """Verify every Legal CVE in the catalog points to a real sorry-free Lean theorem."""
    catalog = load_cve_catalog(CANONICAL_DIR / "legal_cves.json")
    assert len(catalog.cves) == 8
    assert [c.cve_id for c in catalog.cves] == [
        "LEGAL-CVE-2026-0001",
        "LEGAL-CVE-2026-0002",
        "LEGAL-CVE-2026-0003",
        "LEGAL-CVE-2026-0004",
        "LEGAL-CVE-2026-0005",
        "LEGAL-CVE-2026-0006",
        "LEGAL-CVE-2026-0007",
        "LEGAL-CVE-2026-0008",
    ]
    for cve in catalog.cves:
        verify_cve_lean_reference(cve, repo_root=REPO_ROOT)


def test_cve_reporter_matches_committed_reports(tmp_path: Path) -> None:
    """Ensure deterministic Markdown output matches committed reports in `reports/`."""
    generated = generate_reports(
        catalog_path=CANONICAL_DIR / "legal_cves.json",
        output_dir=tmp_path,
        repo_root=REPO_ROOT,
        verify_lean=False,
    )
    assert len(generated) == 9

    for gen_path in generated:
        committed_path = REPORTS_DIR / gen_path.name
        assert committed_path.is_file(), f"Missing committed report: {committed_path}"
        assert gen_path.read_text(encoding="utf-8") == committed_path.read_text(
            encoding="utf-8"
        )
