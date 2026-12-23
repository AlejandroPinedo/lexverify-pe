"""Phase 4 tests: verify web bundle exporter stays in sync with Lean 4 & canonical JSON."""

from __future__ import annotations

import json
from pathlib import Path

from verifier.export_web_data import build_web_bundle

REPO_ROOT = Path(__file__).resolve().parents[2]
BUNDLE_PATH = REPO_ROOT / "web" / "src" / "data" / "lexverify-bundle.json"


def test_web_bundle_matches_exported_json() -> None:
    """Ensure `web/src/data/lexverify-bundle.json` reflects current repo artifacts."""
    assert BUNDLE_PATH.is_file()
    expected = json.dumps(build_web_bundle(REPO_ROOT), indent=2, ensure_ascii=False) + "\n"
    actual = BUNDLE_PATH.read_text(encoding="utf-8")
    assert actual == expected


def test_web_bundle_traceability_and_cves() -> None:
    """Verify all 29 laws, 35 Legal CVEs, 23 amendments, and Lean traceability ranges."""
    bundle = json.loads(BUNDLE_PATH.read_text(encoding="utf-8"))
    summary = bundle["summary"]
    assert summary["total_laws"] == 29
    assert summary["formalized_laws"] == 29
    assert summary["auto_ingested_laws"] == 27
    assert summary["total_articles"] == 78
    assert summary["total_cves"] == 35
    assert summary["sorry_count"] == 0
    assert len(bundle["amendments"]) == 23
    for amendment in bundle["amendments"]:
        assert amendment["report_markdown"]
        assert "REGRESIÓN DETECTADA" in amendment["report_markdown"]

    laws_by_id = {law["id"]: law for law in bundle["laws"]}
    assert set(laws_by_id) == {
        "lpag_27444",
        "lir_tuo",
        "dl_728_lpcl",
        "rnt_016_2009_mtc",
        "consumidor_29571",
        "codigo_tributario",
        "mype_013_2013",
        "constitucion_1993",
        "contrataciones_32069",
        "datos_personales_29733",
        "codigo_civil_295",
        "codigo_penal_635",
        "cts_gratificaciones",
        "igv_nrus",
        "ley_electoral_26859",
        "sistema_financiero_26702",
        "sbs_conducta_mercado_3274_2017",
        "transparencia_27806",
        "sst_29783",
        "libre_competencia_1034",
        "sociedades_26887",
        "cas_1057",
        "ambiente_28611",
        "responsabilidad_fiscal_1276",
        "ley_bcrp_26123",
        "salud_essalud_26790",
        "pensiones_spp_054_97",
        "municipalidades_27972",
        "procesal_constitucional_31307",
    }

    for law in bundle["laws"]:
        assert law["verification_status"] == "formalizado_auditado"
        assert law["article_traceability"], f"Expected traceability for {law['id']}"
        for trace in law["article_traceability"].values():
            assert 1 <= trace["start_line"] <= trace["end_line"]

    for cve in bundle["cves"]:
        excerpt = cve["lean_proof_excerpt"]
        assert cve["teorema_lean"] in excerpt["code"]
        assert "sorry" not in excerpt["code"]
