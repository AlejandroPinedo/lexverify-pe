"""Phase 3 tests: LLM-to-Lean 4 repair loop and legislative regression detector."""

from __future__ import annotations

from datetime import date
from pathlib import Path

from ingest.curated_loader import load_canonical_law
from schemas.amendment_schema import AmendmentProposal, ArticlePatch
from verifier.formalizer import ScriptedRepairBackend, formalize_article_loop
from verifier.regression import load_amendment_proposal, run_regression_check

REPO_ROOT = Path(__file__).resolve().parents[2]
CANONICAL_DIR = REPO_ROOT / "data" / "canonical"
AMENDMENTS_DIR = REPO_ROOT / "data" / "amendments"
REGRESSION_REPORTS_DIR = REPO_ROOT / "reports" / "regressions"


def test_formalization_loop_rejects_sorry_and_repairs_lean_error() -> None:
    """Verify the loop rejects `sorry`, feeds Lean errors back, and compiles clean code."""
    law = load_canonical_law(CANONICAL_DIR / "dl_728_lpcl.json", repo_root=REPO_ROOT)

    draft_with_sorry = """```lean
import LexVerify.Core

namespace LexVerify.Laws.DL_728_Test
open LexVerify.Core

def refArt38 : NormRef :=
  { ley := "D.S. N.° 003-97-TR", articulo := "Art. 38", fechaVigencia := "1997-03-28", fuente := "SPIJ" }

theorem indemnizacion_acotada (remMes anios : Nat) : remMes ≤ 12 * remMes := by
  sorry
end LexVerify.Laws.DL_728_Test
```"""

    draft_with_compiler_error = """```lean
import LexVerify.Core

namespace LexVerify.Laws.DL_728_Test
open LexVerify.Core

def indemnizacionDespidoArbitrario (remMes anios : Nat) : MontoCentimos :=
  min (anios * (remMes + remMes / 2)) (12 * remMes)

theorem indemnizacion_acotada_12_remuneraciones (remMes anios : Nat) :
    indemnizacionDespidoArbitrario remMes anios ≤ 12 * remMes := by
  -- Intentional failure: forgot to unfold indemnizacionDespidoArbitrario
  omega
end LexVerify.Laws.DL_728_Test
```"""

    draft_valid = """```lean
import LexVerify.Core

namespace LexVerify.Laws.DL_728_Test
open LexVerify.Core

/-- Trazabilidad: D.S. N.° 003-97-TR (TUO D.L. 728), Art. 38°. -/
def refArt38 : NormRef :=
  { ley := "D.S. N.° 003-97-TR (TUO D.L. N.° 728)"
  , articulo := "Art. 38"
  , inciso := none
  , fechaVigencia := "1997-03-28"
  , fuente := "SPIJ / El Peruano"
  }

/-- Indemnización por despido arbitrario: 1.5 remuneraciones por año, tope 12 remuneraciones. -/
def indemnizacionDespidoArbitrario (remMes anios : Nat) : MontoCentimos :=
  min (anios * (remMes + remMes / 2)) (12 * remMes)

theorem indemnizacion_acotada_12_remuneraciones (remMes anios : Nat) :
    indemnizacionDespidoArbitrario remMes anios ≤ 12 * remMes := by
  unfold indemnizacionDespidoArbitrario
  dsimp only [MontoCentimos]
  omega
end LexVerify.Laws.DL_728_Test
```"""

    backend = ScriptedRepairBackend(
        [draft_with_sorry, draft_with_compiler_error, draft_valid]
    )
    result = formalize_article_loop(
        law=law,
        article_numero="38",
        module_name="LexVerify.Laws.DL_728_Test",
        backend=backend,
        repo_root=REPO_ROOT,
        max_attempts=3,
    )

    assert result.succeeded is True
    assert len(result.attempts) == 3
    assert result.attempts[0].rejected_sorry is True
    assert result.attempts[1].rejected_sorry is False
    assert result.attempts[1].succeeded is False
    assert result.attempts[2].succeeded is True
    assert result.final_lean_code is not None
    assert "indemnizacion_acotada_12_remuneraciones" in result.final_lean_code

    # Core context must be injected into prompts and compiler error fed into attempt 3.
    assert "NormRef" in backend.prompts_seen[0]
    assert backend.errors_seen[1] is not None and "sorry" in backend.errors_seen[1]
    assert backend.errors_seen[2] is not None and "omega" in backend.errors_seen[2]


def test_regression_detector_catches_lir_art46_amendment() -> None:
    """Detect broken LIR theorems when Art. 46° fixed deduction drops from 7 to 5 UIT."""
    proposal = load_amendment_proposal(AMENDMENTS_DIR / "sim_dl_lir_art46_deduccion.json")
    report = run_regression_check(proposal, repo_root=REPO_ROOT)

    assert report.baseline_passed is True
    assert report.post_amendment_passed is False
    assert report.regression_detected is True

    broken_names = {bt.theorem_name for bt in report.broken_theorems}
    assert {"deduccion_art46_acotada", "inafecto_hasta_7_uit"}.issubset(broken_names)
    assert "-  multiplosUIT 7 uit" in report.unified_lean_diff
    assert "+  multiplosUIT 5 uit" in report.unified_lean_diff

    # Ensure the real workspace file was NOT modified.
    real_lir = (
        REPO_ROOT / "lean" / "LexVerify" / "Laws" / "LIR_TUO" / "QuintaCategoria.lean"
    ).read_text(encoding="utf-8")
    assert "multiplosUIT 7 uit" in real_lir


def test_regression_detector_catches_lpag_art218_amendment() -> None:
    """Detect broken LPAG theorems when Art. 218.2 reconsideration reverts to 30 days."""
    proposal = load_amendment_proposal(
        AMENDMENTS_DIR / "sim_ley_lpag_art218_reconsideracion.json"
    )
    report = run_regression_check(proposal, repo_root=REPO_ROOT)

    assert report.baseline_passed is True
    assert report.post_amendment_passed is False
    assert report.regression_detected is True

    broken_names = {bt.theorem_name for bt in report.broken_theorems}
    assert "reconsideracion_ley31603_menor_que_apelacion" in broken_names


def test_regression_detector_allows_safe_comment_edit() -> None:
    """Non-breaking documentation edits must pass with zero regressions."""
    safe_proposal = AmendmentProposal(
        amendment_id="SAFE-DOC-001",
        norma_propuesta="Actualización documental sin cambio normativo",
        ley_afectada_id="lpag_27444",
        audit_module="LexVerify.Audits.LPAG_Audit",
        fecha_propuesta=date(2026, 12, 16),
        descripcion="Actualiza un comentario sin alterar definiciones ni plazos.",
        patches=[
            ArticlePatch(
                article_numero="24",
                inciso_id="24.1",
                texto_anterior="Cinco días hábiles.",
                texto_nuevo="Cinco (5) días hábiles.",
                lean_file="lean/LexVerify/Laws/LPAG_27444/Plazos.lean",
                lean_target_snippet="def plazoNotificacionHabiles : Nat := 5",
                lean_replacement_snippet=(
                    "-- Verificado en revisión documental\n"
                    "def plazoNotificacionHabiles : Nat := 5"
                ),
            )
        ],
    )
    report = run_regression_check(safe_proposal, repo_root=REPO_ROOT)
    assert report.baseline_passed is True
    assert report.post_amendment_passed is True
    assert report.regression_detected is False
    assert report.broken_theorems == []


def test_regression_report_markdown_exists_and_is_complete() -> None:
    """Verify the generated Markdown regression report includes diffs and broken theorems."""
    report_path = REGRESSION_REPORTS_DIR / "SIM-DL-2026-001.md"
    assert report_path.is_file()
    content = report_path.read_text(encoding="utf-8")
    assert "SIM-DL-2026-001" in content
    assert "REGRESIÓN DETECTADA" in content
    assert "deduccion_art46_acotada" in content
    assert "inafecto_hasta_7_uit" in content
    assert "-  multiplosUIT 7 uit" in content
    assert "+  multiplosUIT 5 uit" in content


def test_regression_detector_catches_constitucion_art134_amendment() -> None:
    """Detect broken Art. 134 safety invariant if dissolution needs only 1 censure."""
    proposal = load_amendment_proposal(
        AMENDMENTS_DIR / "sim_const_art134_una_censura.json"
    )
    report = run_regression_check(proposal, repo_root=REPO_ROOT)

    assert report.baseline_passed is True
    assert report.post_amendment_passed is False
    assert report.regression_detected is True
    assert "no_disolucion_con_una_censura" in {
        bt.theorem_name for bt in report.broken_theorems
    }


def test_all_amendment_proposals_detect_regressions_and_have_reports() -> None:
    """Verify every amendment proposal in data/amendments/ detects a regression and has a report."""
    proposal_paths = sorted(AMENDMENTS_DIR.glob("*.json"))
    assert len(proposal_paths) >= 11

    for prop_path in proposal_paths:
        proposal = load_amendment_proposal(prop_path)
        report_md = REGRESSION_REPORTS_DIR / f"{proposal.amendment_id}.md"
        assert report_md.is_file(), f"Missing regression report for {proposal.amendment_id}"
        content = report_md.read_text(encoding="utf-8")
        assert "REGRESIÓN DETECTADA" in content

        report = run_regression_check(proposal, repo_root=REPO_ROOT)
        assert report.baseline_passed is True
        assert report.post_amendment_passed is False
        assert report.regression_detected is True
        assert report.broken_theorems
