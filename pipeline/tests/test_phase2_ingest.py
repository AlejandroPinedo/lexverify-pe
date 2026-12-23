"""Phase 2 tests: scalable registry, HTML/TXT connectors, and Peruvian law parser."""

from __future__ import annotations

import json
from datetime import date
from pathlib import Path

import pytest
from pydantic import ValidationError

from ingest.connectors import extract_text_from_html
from ingest.peruvian_parser import parse_peruvian_law
from ingest.runner import load_registry, run_ingestion
from schemas import LawRegistryEntry, LawsRegistry, NormType

REPO_ROOT = Path(__file__).resolve().parents[2]
REGISTRY_PATH = REPO_ROOT / "data" / "laws_registry.json"
CANONICAL_DIR = REPO_ROOT / "data" / "canonical"


def test_laws_registry_validates_and_rejects_duplicate_ids() -> None:
    """Validate `data/laws_registry.json` and enforce unique law IDs."""
    registry = load_registry(REGISTRY_PATH)
    ids = [entry.id for entry in registry.laws]
    assert ids == [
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
    ]

    first = registry.laws[0]
    with pytest.raises(ValidationError, match="Duplicate law registry IDs"):
        LawsRegistry(laws=[first, first])


def test_auto_ingest_dl_728_html_full_coverage(tmp_path: Path) -> None:
    """Verify automated HTML ingestion of TUO D.L. 728 achieves 100% article & inciso coverage."""
    registry = load_registry(REGISTRY_PATH)
    entry = registry.get_entry("dl_728_lpcl")
    assert entry is not None

    results = run_ingestion(
        registry_path=REGISTRY_PATH,
        repo_root=REPO_ROOT,
        law_ids=["dl_728_lpcl"],
        check_only=True,
    )
    assert len(results) == 1
    law_id, law, stats = results[0]
    assert law_id == "dl_728_lpcl"
    assert stats is not None
    assert stats.article_numbers == ["10", "22", "25", "34", "36", "38"]
    assert stats.disposiciones_complementarias == 1

    # Verify HTML boilerplate tags (<script>, <nav>, <header>, <footer>) were stripped.
    serialized = json.dumps(law.model_dump(mode="json"), indent=2, ensure_ascii=False) + "\n"
    assert "spij-analytics-noise" not in serialized
    assert "Descargar PDF" not in serialized
    assert "Portal SPIJ" not in serialized

    art_10 = law.get_article("10")
    assert art_10 is not None
    assert [inc.id for inc in art_10.incisos] == ["10.a", "10.b"]

    art_25 = law.get_article("25")
    assert art_25 is not None
    assert [inc.id for inc in art_25.incisos] == ["25.a", "25.b", "25.c", "25.h"]

    committed = (CANONICAL_DIR / "dl_728_lpcl.json").read_text(encoding="utf-8")
    assert serialized == committed


def test_auto_ingest_rnt_txt_nested_incisos_full_coverage() -> None:
    """Verify automated TXT ingestion of TUO RNT parses nested sub-incisos accurately."""
    results = run_ingestion(
        registry_path=REGISTRY_PATH,
        repo_root=REPO_ROOT,
        law_ids=["rnt_016_2009_mtc"],
        check_only=True,
    )
    assert len(results) == 1
    law_id, law, stats = results[0]
    assert law_id == "rnt_016_2009_mtc"
    assert stats is not None
    assert stats.article_numbers == ["296", "311", "313", "336"]
    assert stats.incisos == 4
    assert stats.sub_incisos == 8
    assert stats.disposiciones_complementarias == 1

    art_311 = law.get_article("311")
    assert art_311 is not None
    assert len(art_311.incisos) == 1
    assert [sub.id for sub in art_311.incisos[0].sub_incisos] == [
        "311.1.1",
        "311.1.2",
        "311.1.3",
    ]

    art_313 = law.get_article("313")
    assert art_313 is not None
    assert [sub.id for sub in art_313.incisos[0].sub_incisos] == [
        "313.1.1",
        "313.1.2",
        "313.1.3",
    ]

    art_336 = law.get_article("336")
    assert art_336 is not None
    assert [inc.id for inc in art_336.incisos] == ["336.1", "336.2"]
    assert [sub.id for sub in art_336.incisos[0].sub_incisos] == [
        "336.1.1",
        "336.1.2",
    ]

    serialized = json.dumps(law.model_dump(mode="json"), indent=2, ensure_ascii=False) + "\n"
    committed = (CANONICAL_DIR / "rnt_016_2009_mtc.json").read_text(encoding="utf-8")
    assert serialized == committed


def test_registry_scales_to_new_law_without_core_changes(tmp_path: Path) -> None:
    """Adding a new law via registry + raw file requires zero core code changes."""
    raw_dir = tmp_path / "data" / "raw"
    raw_dir.mkdir(parents=True)
    raw_file = raw_dir / "mype_ejemplo.txt"
    raw_file.write_text(
        "TÍTULO PRELIMINAR\n"
        "Principios del régimen MYPE\n"
        "Artículo 1°.- Objeto de la Ley.\n"
        "La presente ley promueve la competitividad de las micro y pequeñas empresas.\n"
        "Artículo 5°.- Características de las MYPE.\n"
        "a) Microempresa: ventas anuales hasta el monto máximo de 150 UIT.\n"
        "b) Pequeña empresa: ventas anuales superiores a 150 UIT y hasta 1700 UIT.\n",
        encoding="utf-8",
    )

    entry = LawRegistryEntry(
        id="ley_mype_demo",
        codigo_oficial="D.S. N.° 013-2013-PRODUCE",
        titulo="TUO de la Ley MYPE",
        tipo=NormType.TUO,
        entidad_emisora="PRODUCE",
        fecha_publicacion=date(2013, 12, 28),
        fecha_vigencia=date(2013, 12, 29),
        fecha_corte=date(2026, 12, 16),
        fuente_oficial="SPIJ",
        fuente_url="https://spij.minjus.gob.pe/",
        source_kind="local_file",
        source_format="txt",
        source_path="data/raw/mype_ejemplo.txt",
        output_canonical="data/canonical/mype_demo.json",
        status="auto_ingested",
        expected_articles=["1", "5"],
    )
    registry_file = tmp_path / "laws_registry.json"
    registry_file.write_text(
        LawsRegistry(laws=[entry]).model_dump_json(indent=2),
        encoding="utf-8",
    )

    results = run_ingestion(registry_path=registry_file, repo_root=tmp_path)
    assert len(results) == 1
    _, law, stats = results[0]
    assert stats is not None
    assert stats.article_numbers == ["1", "5"]
    assert law.titulos[0].numero == "PRELIMINAR"
    assert (tmp_path / "data" / "canonical" / "mype_demo.json").is_file()


def test_parser_edge_cases_and_error_handling() -> None:
    """Verify HTML extraction preserves inline tags and empty text fails cleanly."""
    html = "<nav>Menu</nav><p><strong>Artículo 1°.-</strong> Vigencia inmediata.</p>"
    extracted = extract_text_from_html(html)
    assert extracted == "Artículo 1°.- Vigencia inmediata."

    entry = LawRegistryEntry(
        id="empty_test",
        codigo_oficial="Ley Test",
        titulo="Norma vacía",
        tipo=NormType.LEY,
        entidad_emisora="Congreso",
        fecha_publicacion=date(2026, 1, 1),
        fecha_vigencia=date(2026, 1, 2),
        fecha_corte=date(2026, 12, 16),
        fuente_oficial="El Peruano",
        fuente_url="https://elperuano.pe/",
        source_kind="local_file",
        source_format="txt",
        source_path="data/raw/empty.txt",
        output_canonical="data/canonical/empty.json",
        status="auto_ingested",
    )
    with pytest.raises(ValueError, match="No articles could be parsed"):
        parse_peruvian_law("TÍTULO I - SIN ARTÍCULOS", entry=entry)
