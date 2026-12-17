"""Scheduled CI monitor script checking ingestion, Lean build, and regressions."""

from __future__ import annotations

import argparse
from pathlib import Path

from ingest.runner import run_ingestion
from verifier.cve_reporter import run_lake_build
from verifier.regression import load_amendment_proposal, run_regression_check


def run_monitor(repo_root: Path) -> tuple[bool, str]:
    """Run full repository verification and summarize status in Markdown."""
    lines = [
        "# LexVerify-PE — Monitor Automatizado de Normas y Regresiones",
        "",
    ]
    all_ok = True

    ingest_results = run_ingestion(
        registry_path=repo_root / "data" / "laws_registry.json",
        repo_root=repo_root,
        check_only=True,
    )
    lines.append(f"- **Normas validadas (`laws_registry.json`):** {len(ingest_results)}")

    try:
        run_lake_build(repo_root)
        lines.append("- **Compilación Lean 4 (`lake build`):** OK (0 errores)")
    except Exception as exc:  # noqa: BLE001
        all_ok = False
        lines.append(f"- **Compilación Lean 4 (`lake build`):** FALLÓ ({exc})")

    lines.append("")
    lines.append("## Simulaciones de Regresión Legislativa")
    lines.append("")
    lines.append("| ID Modificatoria | Baseline | Post-Cambio | Teoremas Rotos |")
    lines.append("| :--- | :--- | :--- | :--- |")

    amendments_dir = repo_root / "data" / "amendments"
    for prop_path in sorted(amendments_dir.glob("*.json")):
        proposal = load_amendment_proposal(prop_path)
        report = run_regression_check(proposal, repo_root=repo_root)
        broken = ", ".join(bt.theorem_name for bt in report.broken_theorems) or "ninguno"
        if not report.baseline_passed:
            all_ok = False
        lines.append(
            f"| `{report.amendment_id}` | `{report.baseline_passed}` | "
            f"`{report.post_amendment_passed}` | `{broken}` |"
        )

    return all_ok, "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for weekly scheduled monitoring."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description="Run LexVerify-PE monitor checks.")
    parser.add_argument("--output-md", type=Path, default=None)
    args = parser.parse_args(argv)

    ok, summary = run_monitor(repo_root)
    if args.output_md is not None:
        args.output_md.parent.mkdir(parents=True, exist_ok=True)
        args.output_md.write_text(summary, encoding="utf-8")
    print(summary)
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
