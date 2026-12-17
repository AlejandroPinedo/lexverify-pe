"""Generate reproducible Markdown Legal CVE reports verified against Lean 4."""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
from pathlib import Path

from schemas.cve_schema import LegalCVE, LegalCVECatalog

_BLOCK_COMMENT_RE = re.compile(r"/-.*?-/", re.DOTALL)
_LINE_COMMENT_RE = re.compile(r"--[^\n]*")
_SORRY_WORD_RE = re.compile(r"\bsorry\b")

_SEVERITY_LABELS = {
    "critica": "Crítica",
    "alta": "Alta",
    "media": "Media",
    "baja": "Baja",
}


def load_cve_catalog(path: Path) -> LegalCVECatalog:
    """Load and validate a Legal CVE catalog JSON file."""
    payload = json.loads(path.read_text(encoding="utf-8"))
    return LegalCVECatalog.model_validate(payload)


def verify_cve_lean_reference(cve: LegalCVE, repo_root: Path) -> None:
    """Verify that the referenced Lean 4 file and theorem exist without `sorry`."""
    lean_file = repo_root / cve.archivo_lean
    if not lean_file.is_file():
        raise FileNotFoundError(
            f"Lean file referenced by {cve.cve_id} does not exist: {lean_file}"
        )

    source = lean_file.read_text(encoding="utf-8")
    theorem_pattern = re.compile(rf"\btheorem\s+{re.escape(cve.teorema_lean)}\b")
    if not theorem_pattern.search(source):
        raise ValueError(
            f"Theorem `{cve.teorema_lean}` not found in {cve.archivo_lean} for {cve.cve_id}"
        )

    if cve.estado == "verificado":
        cleaned = _LINE_COMMENT_RE.sub("", _BLOCK_COMMENT_RE.sub("", source))
        if _SORRY_WORD_RE.search(cleaned):
            raise ValueError(
                f"Verified CVE {cve.cve_id} references a file containing `sorry`: {cve.archivo_lean}"
            )


def run_lake_build(repo_root: Path) -> None:
    """Execute `lake build` in `lean/` to ensure all proofs compile cleanly."""
    lean_dir = repo_root / "lean"
    env = os.environ.copy()
    elan_bin = str(Path.home() / ".elan" / "bin")
    if elan_bin not in env.get("PATH", "").split(os.pathsep):
        env["PATH"] = f"{elan_bin}{os.pathsep}{env.get('PATH', '')}"

    result = subprocess.run(
        ["lake", "build"],
        cwd=lean_dir,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    if result.returncode != 0:
        raise RuntimeError(
            f"`lake build` failed with exit code {result.returncode}:\n"
            f"{result.stdout}\n{result.stderr}"
        )


def render_cve_markdown(cve: LegalCVE) -> str:
    """Render a single Legal CVE into a structured Markdown report."""
    severity_label = _SEVERITY_LABELS.get(cve.severidad, cve.severidad)
    affected_lines = "\n".join(f"- {art}" for art in cve.articulos_afectados)
    counterexample_rows = "\n".join(
        f"| `{key}` | `{value}` |" for key, value in cve.contraejemplo.items()
    )

    return (
        f"# {cve.cve_id}: {cve.titulo}\n\n"
        f"| Campo | Valor |\n"
        f"| :--- | :--- |\n"
        f"| **ID** | `{cve.cve_id}` |\n"
        f"| **Estado** | `{cve.estado}` |\n"
        f"| **Severidad** | {severity_label} (`{cve.severidad}`) |\n"
        f"| **Categoría** | `{cve.categoria}` |\n"
        f"| **Norma Oficial** | {cve.norma_oficial} |\n"
        f"| **Fecha de Detección** | `{cve.fecha_deteccion.isoformat()}` |\n\n"
        f"## Artículos Afectados\n\n"
        f"{affected_lines}\n\n"
        f"## Invariante Violado\n\n"
        f"{cve.invariante_violado}\n\n"
        f"## Descripción del Hallazgo\n\n"
        f"{cve.descripcion}\n\n"
        f"## Contraejemplo Verificado\n\n"
        f"| Parámetro / Resultado | Valor |\n"
        f"| :--- | :--- |\n"
        f"{counterexample_rows}\n\n"
        f"## Prueba Formal en Lean 4\n\n"
        f"- **Archivo:** `{cve.archivo_lean}`\n"
        f"- **Teorema:** `{cve.teorema_lean}`\n"
        f"- **Reproducibilidad:**\n\n"
        f"```bash\n"
        f"{cve.comando_verificacion}\n"
        f"```\n\n"
        f"## Recomendación Legislativa\n\n"
        f"{cve.recomendacion_legislativa}\n"
    )


def render_index_markdown(cves: list[LegalCVE]) -> str:
    """Render the `reports/README.md` catalog summary of Legal CVEs."""
    rows = "\n".join(
        f"| [{cve.cve_id}](./{cve.cve_id}.md) | `{cve.severidad}` | `{cve.categoria}` | "
        f"{cve.norma_oficial} | `{cve.teorema_lean}` | `{cve.estado}` |"
        for cve in cves
    )
    return (
        "# Catálogo de Legal CVEs — LexVerify-PE\n\n"
        "Inconsistencias normativas demostradas formalmente en Lean 4 sin `sorry`.\n\n"
        "| CVE ID | Severidad | Categoría | Norma | Teorema Lean 4 | Estado |\n"
        "| :--- | :--- | :--- | :--- | :--- | :--- |\n"
        f"{rows}\n"
    )


def generate_reports(
    catalog_path: Path,
    output_dir: Path,
    repo_root: Path,
    verify_lean: bool = False,
) -> list[Path]:
    """Validate Legal CVEs and write Markdown reports plus `README.md` index."""
    catalog = load_cve_catalog(catalog_path)
    for cve in catalog.cves:
        verify_cve_lean_reference(cve, repo_root=repo_root)

    if verify_lean:
        run_lake_build(repo_root=repo_root)

    output_dir.mkdir(parents=True, exist_ok=True)
    written_paths: list[Path] = []

    index_path = output_dir / "README.md"
    index_path.write_text(render_index_markdown(catalog.cves), encoding="utf-8")
    written_paths.append(index_path)

    for cve in catalog.cves:
        report_path = output_dir / f"{cve.cve_id}.md"
        report_path.write_text(render_cve_markdown(cve), encoding="utf-8")
        written_paths.append(report_path)

    return written_paths


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for generating Legal CVE Markdown reports."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(
        description="Generate Markdown Legal CVE reports verified against Lean 4 proofs."
    )
    parser.add_argument(
        "--catalog",
        type=Path,
        default=repo_root / "data" / "canonical" / "legal_cves.json",
        help="Path to legal_cves.json catalog.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=repo_root / "reports",
        help="Directory where Markdown reports will be written.",
    )
    parser.add_argument(
        "--verify-lean",
        action="store_true",
        help="Run `lake build` before generating reports.",
    )
    args = parser.parse_args(argv)

    written = generate_reports(
        catalog_path=args.catalog,
        output_dir=args.output_dir,
        repo_root=repo_root,
        verify_lean=args.verify_lean,
    )
    for path in written:
        print(f"Generated {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
