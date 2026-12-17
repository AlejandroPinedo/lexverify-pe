"""Legislative amendment regression detector powered by Lean 4 (`lake build`)."""

from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

from schemas.amendment_schema import (
    AmendmentProposal,
    BrokenTheorem,
    RegressionReport,
)

_ERR_PREFIX_RE = re.compile(
    r"^error(?:\([^)]*\))?:\s+([^:\n]+\.lean):(\d+):(\d+):\s*(.+)$"
)
_FILE_PREFIX_RE = re.compile(
    r"^([^:\n]+\.lean):(\d+):(\d+):\s*error(?:\([^)]*\))?:\s*(.+)$"
)
_DECL_RE = re.compile(
    r"^\s*(?:private\s+|protected\s+)?(theorem|lemma|example)\s*([A-Za-z0-9_'.]*)"
)


def _lean_env() -> dict[str, str]:
    env = os.environ.copy()
    elan_bin = str(Path.home() / ".elan" / "bin")
    if elan_bin not in env.get("PATH", "").split(os.pathsep):
        env["PATH"] = f"{elan_bin}{os.pathsep}{env.get('PATH', '')}"
    return env


def load_amendment_proposal(path: Path) -> AmendmentProposal:
    """Load and validate an `AmendmentProposal` JSON file."""
    payload = json.loads(path.read_text(encoding="utf-8"))
    return AmendmentProposal.model_validate(payload)


def map_line_to_theorem(lean_source: str, line_no: int) -> str:
    """Find the closest enclosing theorem/lemma/example declaration at or above `line_no`."""
    lines = lean_source.splitlines()
    start = min(max(line_no, 1), len(lines)) - 1
    for idx in range(start, -1, -1):
        match = _DECL_RE.match(lines[idx])
        if match:
            kind, name = match.group(1), match.group(2)
            if name:
                return name
            return f"{kind}@L{idx + 1}"
    return "<top-level>"


def parse_broken_theorems(
    compiler_output: str,
    shadow_lean_dir: Path,
) -> list[BrokenTheorem]:
    """Parse Lean 4 compiler errors and map each failure line to its theorem name."""
    results: list[BrokenTheorem] = []
    seen: set[tuple[str, str]] = set()

    for raw_line in compiler_output.splitlines():
        line = raw_line.strip()
        match = _ERR_PREFIX_RE.match(line) or _FILE_PREFIX_RE.match(line)
        if not match:
            continue

        rel_file = match.group(1).strip()
        line_no = int(match.group(2))
        error_msg = match.group(4).strip()

        candidate_path = shadow_lean_dir / rel_file
        if not candidate_path.is_file() and "LexVerify/" in rel_file:
            rel_file = rel_file[rel_file.index("LexVerify/") :]
            candidate_path = shadow_lean_dir / rel_file

        if candidate_path.is_file():
            theorem_name = map_line_to_theorem(
                candidate_path.read_text(encoding="utf-8"), line_no
            )
        else:
            theorem_name = "<unknown>"

        key = (rel_file, theorem_name)
        if key in seen:
            continue
        seen.add(key)
        results.append(
            BrokenTheorem(
                file=rel_file,
                line=line_no,
                theorem_name=theorem_name,
                error_message=error_msg,
            )
        )

    return results


def _run_lake_build_target(lean_dir: Path, target: str) -> tuple[bool, str]:
    res = subprocess.run(
        ["lake", "build", target],
        cwd=lean_dir,
        env=_lean_env(),
        capture_output=True,
        text=True,
        check=False,
    )
    output = "\n".join(part for part in (res.stdout.strip(), res.stderr.strip()) if part)
    return res.returncode == 0, output


def _build_unified_diffs(proposal: AmendmentProposal) -> tuple[str, str]:
    text_chunks: list[str] = []
    lean_chunks: list[str] = []

    for patch in proposal.patches:
        label = (
            f"Art. {patch.article_numero}"
            if patch.inciso_id is None
            else f"Art. {patch.article_numero} (inc. {patch.inciso_id})"
        )
        text_diff = "".join(
            difflib.unified_diff(
                [f"{ln}\n" for ln in patch.texto_anterior.splitlines()],
                [f"{ln}\n" for ln in patch.texto_nuevo.splitlines()],
                fromfile=f"a/{label}",
                tofile=f"b/{label}",
            )
        )
        if text_diff:
            text_chunks.append(text_diff)

        lean_diff = "".join(
            difflib.unified_diff(
                [f"{ln}\n" for ln in patch.lean_target_snippet.splitlines()],
                [f"{ln}\n" for ln in patch.lean_replacement_snippet.splitlines()],
                fromfile=f"a/{patch.lean_file}",
                tofile=f"b/{patch.lean_file}",
            )
        )
        if lean_diff:
            lean_chunks.append(lean_diff)

    return "\n".join(text_chunks).strip(), "\n".join(lean_chunks).strip()


def run_regression_check(
    proposal: AmendmentProposal,
    repo_root: Path,
) -> RegressionReport:
    """Apply amendment patches in an isolated shadow workspace and re-run `lake build`."""
    lean_dir = repo_root / "lean"
    text_diff, lean_diff = _build_unified_diffs(proposal)

    baseline_ok, baseline_output = _run_lake_build_target(
        lean_dir=lean_dir, target=proposal.audit_module
    )

    with tempfile.TemporaryDirectory(prefix="lexverify-shadow-") as tmp_str:
        shadow_root = Path(tmp_str)
        shadow_lean_dir = shadow_root / "lean"
        shutil.copytree(
            lean_dir,
            shadow_lean_dir,
            ignore=shutil.ignore_patterns(".lake"),
        )

        for patch in proposal.patches:
            target_file = shadow_root / patch.lean_file
            if not target_file.is_file():
                raise FileNotFoundError(
                    f"Patch target Lean file not found: {patch.lean_file}"
                )
            content = target_file.read_text(encoding="utf-8")
            if patch.lean_target_snippet not in content:
                raise ValueError(
                    f"Target snippet for Art. {patch.article_numero} not found in {patch.lean_file}"
                )
            updated = content.replace(
                patch.lean_target_snippet, patch.lean_replacement_snippet, 1
            )
            target_file.write_text(updated, encoding="utf-8")

        post_ok, post_output = _run_lake_build_target(
            lean_dir=shadow_lean_dir, target=proposal.audit_module
        )
        broken = (
            []
            if post_ok
            else parse_broken_theorems(post_output, shadow_lean_dir=shadow_lean_dir)
        )

    combined_output = post_output if not post_ok else baseline_output
    return RegressionReport(
        amendment_id=proposal.amendment_id,
        norma_propuesta=proposal.norma_propuesta,
        ley_afectada_id=proposal.ley_afectada_id,
        audit_module=proposal.audit_module,
        baseline_passed=baseline_ok,
        post_amendment_passed=post_ok,
        regression_detected=baseline_ok and not post_ok,
        broken_theorems=broken,
        compiler_output=combined_output,
        unified_text_diff=text_diff,
        unified_lean_diff=lean_diff,
    )


def render_regression_markdown(report: RegressionReport) -> str:
    """Render a `RegressionReport` as a clean Markdown audit artifact."""
    status_label = (
        "REGRESIÓN DETECTADA" if report.regression_detected else "SIN REGRESIONES"
    )
    if report.broken_theorems:
        theorem_rows = "\n".join(
            f"| `{bt.theorem_name}` | `{bt.file}` | {bt.line} | `{bt.error_message}` |"
            for bt in report.broken_theorems
        )
        theorems_section = (
            "| Teorema Roto | Archivo Lean | Línea | Error del Compilador |\n"
            "| :--- | :--- | ---: | :--- |\n"
            f"{theorem_rows}"
        )
    else:
        theorems_section = "Ningún teorema roto."

    return (
        f"# Reporte de Regresión Normativa: {report.amendment_id}\n\n"
        f"| Campo | Valor |\n"
        f"| :--- | :--- |\n"
        f"| **ID Modificatoria** | `{report.amendment_id}` |\n"
        f"| **Norma Propuesta** | {report.norma_propuesta} |\n"
        f"| **Ley Afectada** | `{report.ley_afectada_id}` |\n"
        f"| **Módulo Auditado** | `{report.audit_module}` |\n"
        f"| **Baseline (`lake build`)** | `{report.baseline_passed}` |\n"
        f"| **Post-Modificatoria** | `{report.post_amendment_passed}` |\n"
        f"| **Estado** | **{status_label}** |\n\n"
        f"## Teoremas e Invariantes Rotos\n\n"
        f"{theorems_section}\n\n"
        f"## Diff del Texto Legal\n\n"
        f"```diff\n{report.unified_text_diff}\n```\n\n"
        f"## Diff en Formalización Lean 4\n\n"
        f"```diff\n{report.unified_lean_diff}\n```\n\n"
        f"## Salida del Compilador (`lake build`)\n\n"
        f"```text\n{report.compiler_output}\n```\n"
    )


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for legislative amendment regression detection."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(
        description="Detect broken Lean 4 legal invariants caused by a normative amendment."
    )
    source_group = parser.add_mutually_exclusive_group(required=True)
    source_group.add_argument(
        "--proposal",
        type=Path,
        default=None,
        help="Path to AmendmentProposal JSON file.",
    )
    source_group.add_argument(
        "--all",
        action="store_true",
        help="Run regression detection against all proposals in data/amendments/*.json.",
    )
    parser.add_argument(
        "--output-md",
        type=Path,
        default=None,
        help="Optional output path for single-proposal Markdown regression report.",
    )
    parser.add_argument(
        "--output-json",
        type=Path,
        default=None,
        help="Optional output path for single-proposal JSON regression report.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=None,
        help="Optional directory to write <amendment_id>.md report(s) for batch runs.",
    )
    parser.add_argument(
        "--expect-regression",
        action="store_true",
        help="Exit 0 iff a regression with broken theorems is detected (CI gate demo mode).",
    )
    args = parser.parse_args(argv)

    if args.all:
        proposal_paths = sorted((repo_root / "data" / "amendments").glob("*.json"))
        if not proposal_paths:
            print("No amendment proposals found in data/amendments/")
            return 1
    else:
        proposal_paths = [args.proposal]

    exit_code = 0
    for prop_path in proposal_paths:
        proposal = load_amendment_proposal(prop_path)
        report = run_regression_check(proposal, repo_root=repo_root)

        if args.output_md is not None and not args.all:
            args.output_md.parent.mkdir(parents=True, exist_ok=True)
            args.output_md.write_text(render_regression_markdown(report), encoding="utf-8")

        if args.output_dir is not None:
            args.output_dir.mkdir(parents=True, exist_ok=True)
            out_path = args.output_dir / f"{report.amendment_id}.md"
            out_path.write_text(render_regression_markdown(report), encoding="utf-8")

        if args.output_json is not None and not args.all:
            args.output_json.parent.mkdir(parents=True, exist_ok=True)
            args.output_json.write_text(
                f"{report.model_dump_json(indent=2)}\n", encoding="utf-8"
            )

        broken_names = ", ".join(bt.theorem_name for bt in report.broken_theorems) or "none"
        print(
            f"[{report.amendment_id}] baseline={report.baseline_passed} "
            f"post={report.post_amendment_passed} regression={report.regression_detected} "
            f"broken_theorems=[{broken_names}]"
        )

        if args.expect_regression:
            if not (report.baseline_passed and report.regression_detected and report.broken_theorems):
                exit_code = 1
        elif not report.baseline_passed or report.regression_detected:
            exit_code = 1

    return exit_code


if __name__ == "__main__":
    raise SystemExit(main())
