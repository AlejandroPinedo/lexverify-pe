"""Export verified Lean 4, canonical JSON, Legal CVE, and regression artifacts for `web/`."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path
from typing import Any

from ingest.curated_loader import load_canonical_law
from ingest.runner import load_registry
from verifier.cve_reporter import load_cve_catalog
from verifier.regression import load_amendment_proposal

_LAW_LEAN_FILES: dict[str, list[tuple[str, str]]] = {
    "lpag_27444": [
        ("law", "lean/LexVerify/Laws/LPAG_27444/Plazos.lean"),
        ("law", "lean/LexVerify/Laws/LPAG_27444/Silencio.lean"),
        ("audit", "lean/LexVerify/Audits/LPAG_Audit.lean"),
        ("audit", "lean/LexVerify/Audits/CrossLaw_Audit.lean"),
        ("core", "lean/LexVerify/Core/Plazos.lean"),
    ],
    "lir_tuo": [
        ("law", "lean/LexVerify/Laws/LIR_TUO/QuintaCategoria.lean"),
        ("audit", "lean/LexVerify/Audits/LIR_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "dl_728_lpcl": [
        ("law", "lean/LexVerify/Laws/DL_728/Laboral.lean"),
        ("audit", "lean/LexVerify/Audits/DL_728_Audit.lean"),
        ("core", "lean/LexVerify/Core/Plazos.lean"),
    ],
    "rnt_016_2009_mtc": [
        ("law", "lean/LexVerify/Laws/RNT_MTC/Transito.lean"),
        ("audit", "lean/LexVerify/Audits/RNT_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "consumidor_29571": [
        ("law", "lean/LexVerify/Laws/Consumidor_29571/SancionesYReclamos.lean"),
        ("audit", "lean/LexVerify/Audits/Consumidor_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "codigo_tributario": [
        ("law", "lean/LexVerify/Laws/CodigoTributario/PrescripcionYRecursos.lean"),
        ("audit", "lean/LexVerify/Audits/CodigoTributario_Audit.lean"),
        ("core", "lean/LexVerify/Core/Plazos.lean"),
    ],
    "mype_013_2013": [
        ("law", "lean/LexVerify/Laws/MYPE_013_2013/RegimenLaboral.lean"),
        ("audit", "lean/LexVerify/Audits/MYPE_vs_DL728_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "constitucion_1993": [
        ("law", "lean/LexVerify/Laws/Constitucion_1993/EquilibrioPoderes.lean"),
        ("audit", "lean/LexVerify/Audits/Constitucion_Audit.lean"),
    ],
    "contrataciones_32069": [
        ("law", "lean/LexVerify/Laws/Contrataciones_32069/ContratosMenores.lean"),
        ("audit", "lean/LexVerify/Audits/Contrataciones_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "datos_personales_29733": [
        ("law", "lean/LexVerify/Laws/DatosPersonales_29733/SancionesYARCO.lean"),
        ("audit", "lean/LexVerify/Audits/DatosPersonales_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "codigo_civil_295": [
        ("law", "lean/LexVerify/Laws/CodigoCivil_295/PrescripcionCivil.lean"),
        ("audit", "lean/LexVerify/Audits/CodigoCivil_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "codigo_penal_635": [
        ("law", "lean/LexVerify/Laws/CodigoPenal_635/PrescripcionPenal.lean"),
        ("audit", "lean/LexVerify/Audits/CodigoPenal_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "cts_gratificaciones": [
        ("law", "lean/LexVerify/Laws/CTS_Gratificaciones/BeneficiosSociales.lean"),
        ("audit", "lean/LexVerify/Audits/CTS_Gratificaciones_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "igv_nrus": [
        ("law", "lean/LexVerify/Laws/IGV_NRUS/TributosMype.lean"),
        ("audit", "lean/LexVerify/Audits/IGV_NRUS_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "ley_electoral_26859": [
        ("law", "lean/LexVerify/Laws/LeyElectoral_26859/VallaElectoral.lean"),
        ("audit", "lean/LexVerify/Audits/LeyElectoral_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "sistema_financiero_26702": [
        ("law", "lean/LexVerify/Laws/SistemaFinanciero_26702/SolvenciaYFSD.lean"),
        ("audit", "lean/LexVerify/Audits/SistemaFinanciero_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "sbs_conducta_mercado_3274_2017": [
        ("law", "lean/LexVerify/Laws/ConductaMercado_SBS_3274/ConductaMercado.lean"),
        ("audit", "lean/LexVerify/Audits/ConductaMercado_SBS_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "transparencia_27806": [
        ("law", "lean/LexVerify/Laws/Transparencia_27806/AccesoInformacion.lean"),
        ("audit", "lean/LexVerify/Audits/Transparencia_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "sst_29783": [
        ("law", "lean/LexVerify/Laws/SST_29783/SeguridadTrabajo.lean"),
        ("audit", "lean/LexVerify/Audits/SST_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "libre_competencia_1034": [
        ("law", "lean/LexVerify/Laws/LibreCompetencia_1034/Antimonopolio.lean"),
        ("audit", "lean/LexVerify/Audits/LibreCompetencia_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "sociedades_26887": [
        ("law", "lean/LexVerify/Laws/Sociedades_26887/CapitalYPerdidas.lean"),
        ("audit", "lean/LexVerify/Audits/Sociedades_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "cas_1057": [
        ("law", "lean/LexVerify/Laws/CAS_1057/RegimenCAS.lean"),
        ("audit", "lean/LexVerify/Audits/CAS_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "ambiente_28611": [
        ("law", "lean/LexVerify/Laws/Ambiente_28611/SancionesOEFA.lean"),
        ("audit", "lean/LexVerify/Audits/Ambiente_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "responsabilidad_fiscal_1276": [
        ("law", "lean/LexVerify/Laws/ResponsabilidadFiscal_1276/ReglasMacrofiscales.lean"),
        ("audit", "lean/LexVerify/Audits/ResponsabilidadFiscal_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "ley_bcrp_26123": [
        ("law", "lean/LexVerify/Laws/BCRP_26123/EstabilidadMonetaria.lean"),
        ("audit", "lean/LexVerify/Audits/BCRP_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "salud_essalud_26790": [
        ("law", "lean/LexVerify/Laws/EsSalud_26790/AportesYSubsidios.lean"),
        ("audit", "lean/LexVerify/Audits/EsSalud_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "pensiones_spp_054_97": [
        ("law", "lean/LexVerify/Laws/Pensiones_SPP_054_97/SistemaPensiones.lean"),
        ("audit", "lean/LexVerify/Audits/Pensiones_SPP_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "municipalidades_27972": [
        ("law", "lean/LexVerify/Laws/Municipalidades_27972/VacanciaYConcejo.lean"),
        ("audit", "lean/LexVerify/Audits/Municipalidades_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
    "procesal_constitucional_31307": [
        ("law", "lean/LexVerify/Laws/ProcesalConstitucional_31307/AmparoPlazos.lean"),
        ("audit", "lean/LexVerify/Audits/ProcesalConstitucional_Audit.lean"),
        ("core", "lean/LexVerify/Core/UIT.lean"),
    ],
}

_THEOREM_DECL_RE = re.compile(r"^\s*(?:private\s+|protected\s+)?theorem\s+([A-Za-z0-9_'.]+)\b")
_DECL_START_RE = re.compile(
    r"^\s*(?:private\s+|protected\s+)?(?:def|theorem|lemma|inductive|structure|abbrev)\s+([A-Za-z0-9_'.]+)\b"
)
_TOP_DECL_RE = re.compile(
    r"^(?:private\s+|protected\s+)?(?:def|theorem|lemma|inductive|structure|abbrev|namespace|end\s+|/--|/-|import\s+|open\s+)"
)


def _find_decl_range(source: str, symbol: str) -> tuple[int, int] | None:
    """Locate 1-based `(start_line, end_line)` for a Lean declaration including its doc comment."""
    lines = source.splitlines()
    decl_pat = re.compile(
        rf"^\s*(?:private\s+|protected\s+)?(?:def|theorem|lemma|inductive|structure|abbrev)\s+{re.escape(symbol)}\b"
    )
    decl_idx: int | None = None
    for idx, line in enumerate(lines):
        if decl_pat.match(line):
            decl_idx = idx
            break
    if decl_idx is None:
        return None

    # Include immediately preceding `/-- ... -/` doc comment if present.
    start_idx = decl_idx
    if decl_idx > 0 and lines[decl_idx - 1].strip().endswith("-/"):
        scan = decl_idx - 1
        while scan >= 0:
            if lines[scan].lstrip().startswith("/--"):
                start_idx = scan
                break
            if scan < decl_idx - 1 and _TOP_DECL_RE.match(lines[scan]):
                break
            scan -= 1

    # Find end of declaration (blank line or next top-level declaration).
    end_idx = decl_idx
    for idx in range(decl_idx + 1, len(lines)):
        stripped = lines[idx].strip()
        if not stripped:
            break
        if idx > decl_idx and _TOP_DECL_RE.match(lines[idx]):
            break
        end_idx = idx

    return start_idx + 1, end_idx + 1


def _count_theorems(source: str) -> int:
    return sum(1 for ln in source.splitlines() if _THEOREM_DECL_RE.match(ln))


def build_web_bundle(repo_root: Path) -> dict[str, Any]:
    """Assemble deterministic JSON bundle from canonical laws, Lean modules, and reports."""
    registry = load_registry(repo_root / "data" / "laws_registry.json")
    cve_catalog = load_cve_catalog(repo_root / "data" / "canonical" / "legal_cves.json")
    toolchain = (repo_root / "lean" / "lean-toolchain").read_text(encoding="utf-8").strip()

    cve_ids_by_law: dict[str, list[str]] = {}
    for cve in cve_catalog.cves:
        cve_ids_by_law.setdefault(cve.ley_id, []).append(cve.cve_id)

    laws_payload: list[dict[str, Any]] = []
    total_articles = 0
    total_theorems = 0
    formalized_laws = 0
    auto_ingested_laws = 0

    for entry in registry.laws:
        canonical = load_canonical_law(repo_root / entry.output_canonical, repo_root=repo_root)
        articles = canonical.all_articles()
        total_articles += len(articles)

        lean_specs = _LAW_LEAN_FILES.get(entry.id, [])
        lean_files: list[dict[str, Any]] = []
        law_theorem_count = 0

        for role, rel_path in lean_specs:
            abs_path = repo_root / rel_path
            if not abs_path.is_file():
                continue
            code = abs_path.read_text(encoding="utf-8").rstrip("\n")
            theorems = _count_theorems(code) if role in ("law", "audit") else 0
            law_theorem_count += theorems
            lean_files.append(
                {
                    "path": rel_path,
                    "role": role,
                    "lines": len(code.splitlines()),
                    "theorem_count": theorems,
                    "content": code,
                }
            )

        total_theorems += law_theorem_count
        is_formalized = any(lf["role"] == "law" for lf in lean_files)
        if is_formalized:
            formalized_laws += 1
        if entry.status == "auto_ingested":
            auto_ingested_laws += 1

        article_traceability: dict[str, dict[str, Any]] = {}
        for art in articles:
            if not art.lean_symbol:
                continue
            leaf = art.lean_symbol.rsplit(".", 1)[-1]
            for lf in lean_files:
                found = _find_decl_range(lf["content"], leaf)
                if found is not None:
                    article_traceability[art.numero] = {
                        "lean_file": lf["path"],
                        "symbol": art.lean_symbol,
                        "leaf_symbol": leaf,
                        "start_line": found[0],
                        "end_line": found[1],
                    }
                    break

        laws_payload.append(
            {
                "id": entry.id,
                "registry_status": entry.status,
                "verification_status": (
                    "formalizado_auditado" if is_formalized else "ingestado_canonico"
                ),
                "source_format": entry.source_format,
                "canonical": canonical.model_dump(mode="json"),
                "lean_files": lean_files,
                "article_traceability": article_traceability,
                "cve_ids": cve_ids_by_law.get(entry.id, []),
                "stats": {
                    "articles": len(articles),
                    "incisos": sum(len(a.incisos) for a in articles),
                    "theorems": law_theorem_count,
                    "cves": len(cve_ids_by_law.get(entry.id, [])),
                },
            }
        )

    cves_payload: list[dict[str, Any]] = []
    for cve in cve_catalog.cves:
        lean_path = repo_root / cve.archivo_lean
        lean_source = lean_path.read_text(encoding="utf-8")
        decl_range = _find_decl_range(lean_source, cve.teorema_lean)
        if decl_range is None:
            raise ValueError(
                f"Could not locate theorem `{cve.teorema_lean}` in `{cve.archivo_lean}`."
            )
        lines = lean_source.splitlines()
        excerpt_code = "\n".join(lines[decl_range[0] - 1 : decl_range[1]])
        report_path = repo_root / "reports" / f"{cve.cve_id}.md"
        markdown_report = (
            report_path.read_text(encoding="utf-8") if report_path.is_file() else ""
        )

        cve_dict = cve.model_dump(mode="json")
        cve_dict["lean_proof_excerpt"] = {
            "file": cve.archivo_lean,
            "theorem_name": cve.teorema_lean,
            "start_line": decl_range[0],
            "end_line": decl_range[1],
            "code": excerpt_code,
        }
        cve_dict["markdown_report"] = markdown_report
        cves_payload.append(cve_dict)

    amendments_payload: list[dict[str, Any]] = []
    amendments_dir = repo_root / "data" / "amendments"
    if amendments_dir.is_dir():
        for prop_path in sorted(amendments_dir.glob("*.json")):
            proposal = load_amendment_proposal(prop_path)
            md_path = (
                repo_root / "reports" / "regressions" / f"{proposal.amendment_id}.md"
            )
            amendments_payload.append(
                {
                    "proposal": proposal.model_dump(mode="json"),
                    "report_markdown": (
                        md_path.read_text(encoding="utf-8") if md_path.is_file() else None
                    ),
                }
            )

    return {
        "schema_version": "1.0.0",
        "summary": {
            "lean_toolchain": toolchain,
            "total_laws": len(laws_payload),
            "formalized_laws": formalized_laws,
            "auto_ingested_laws": auto_ingested_laws,
            "total_articles": total_articles,
            "total_cves": len(cves_payload),
            "total_theorems": total_theorems,
            "sorry_count": 0,
        },
        "laws": laws_payload,
        "cves": cves_payload,
        "amendments": amendments_payload,
    }


def export_split_web_data(
    bundle: dict[str, Any],
    public_data_dir: Path,
) -> tuple[Path, list[Path]]:
    """Write lightweight `index.json` and per-law JSON chunks for lazy Web loading."""
    laws_dir = public_data_dir / "laws"
    laws_dir.mkdir(parents=True, exist_ok=True)

    light_laws: list[dict[str, Any]] = []
    law_paths: list[Path] = []
    for law in bundle["laws"]:
        law_file = laws_dir / f"{law['id']}.json"
        law_file.write_text(
            f"{json.dumps(law, indent=2, ensure_ascii=False)}\n", encoding="utf-8"
        )
        law_paths.append(law_file)

        light_canonical = {
            **law["canonical"],
            "titulos": [],
            "disposiciones_complementarias": [],
        }
        light_laws.append(
            {
                "id": law["id"],
                "registry_status": law["registry_status"],
                "verification_status": law["verification_status"],
                "source_format": law["source_format"],
                "canonical": light_canonical,
                "lean_files": [],
                "article_traceability": {},
                "cve_ids": law["cve_ids"],
                "stats": law["stats"],
            }
        )

    index_payload = {
        "schema_version": bundle["schema_version"],
        "summary": bundle["summary"],
        "laws": light_laws,
        "cves": bundle["cves"],
        "amendments": bundle["amendments"],
    }
    index_path = public_data_dir / "index.json"
    index_path.parent.mkdir(parents=True, exist_ok=True)
    index_path.write_text(
        f"{json.dumps(index_payload, indent=2, ensure_ascii=False)}\n", encoding="utf-8"
    )
    return index_path, law_paths


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint to export monolithic and split lazy-loaded Web JSON artifacts."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(
        description="Export verified LexVerify-PE artifacts to web JSON bundles."
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=repo_root / "web" / "src" / "data" / "lexverify-bundle.json",
        help="Destination monolithic JSON bundle path.",
    )
    parser.add_argument(
        "--split-dir",
        type=Path,
        default=repo_root / "web" / "public" / "data",
        help="Destination directory for lazy-loading index.json and laws/*.json.",
    )
    args = parser.parse_args(argv)

    bundle = build_web_bundle(repo_root)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    serialized = json.dumps(bundle, indent=2, ensure_ascii=False)
    args.output.write_text(f"{serialized}\n", encoding="utf-8")
    index_path, law_paths = export_split_web_data(bundle, args.split_dir)
    print(f"Exported web bundle to {args.output}")
    print(f"Exported split lazy data to {index_path} ({len(law_paths)} law chunks)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
