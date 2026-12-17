"""Schemas for legislative amendment regression checks and LLM formalization loops (Phase 3)."""

from __future__ import annotations

from datetime import date

from pydantic import BaseModel, Field


class ArticlePatch(BaseModel):
    """Single article modification pairing legal text diff with Lean 4 patch."""

    article_numero: str = Field(..., min_length=1)
    inciso_id: str | None = None
    texto_anterior: str = Field(..., min_length=1)
    texto_nuevo: str = Field(..., min_length=1)
    lean_file: str = Field(..., min_length=1)
    lean_target_snippet: str = Field(..., min_length=1)
    lean_replacement_snippet: str = Field(..., min_length=1)


class AmendmentProposal(BaseModel):
    """Proposed or simulated legislative amendment modifying an audited law."""

    amendment_id: str = Field(..., min_length=1)
    norma_propuesta: str = Field(..., min_length=1)
    ley_afectada_id: str = Field(..., min_length=1)
    audit_module: str = Field(..., min_length=1)
    fecha_propuesta: date
    descripcion: str = Field(..., min_length=1)
    patches: list[ArticlePatch] = Field(..., min_length=1)


class BrokenTheorem(BaseModel):
    """A Lean 4 theorem or example broken by an amendment."""

    file: str = Field(..., min_length=1)
    line: int = Field(..., ge=1)
    theorem_name: str = Field(..., min_length=1)
    error_message: str = Field(..., min_length=1)


class RegressionReport(BaseModel):
    """Result of running `lake build` before and after applying an amendment."""

    amendment_id: str = Field(..., min_length=1)
    norma_propuesta: str = Field(..., min_length=1)
    ley_afectada_id: str = Field(..., min_length=1)
    audit_module: str = Field(..., min_length=1)
    baseline_passed: bool
    post_amendment_passed: bool
    regression_detected: bool
    broken_theorems: list[BrokenTheorem] = Field(default_factory=list)
    compiler_output: str
    unified_text_diff: str
    unified_lean_diff: str


class FormalizationAttempt(BaseModel):
    """One iteration of LLM synthesis -> sorry check -> Lean 4 compiler check."""

    attempt: int = Field(..., ge=1)
    succeeded: bool
    rejected_sorry: bool
    compiler_output: str
    lean_code: str


class FormalizationResult(BaseModel):
    """Final outcome of the compiler-in-the-loop article formalization pipeline."""

    law_id: str = Field(..., min_length=1)
    article_numero: str = Field(..., min_length=1)
    module_name: str = Field(..., min_length=1)
    succeeded: bool
    attempts: list[FormalizationAttempt] = Field(default_factory=list)
    final_lean_code: str | None = None
    target_path: str | None = None
