"""Prompt engineering and `LexVerify/Core` context extraction for LLM formalization."""

from __future__ import annotations

import json
import re
from pathlib import Path

from schemas.law_schema import Article, CanonicalLaw

_BLOCK_COMMENT_RE = re.compile(r"/-.*?-/", re.DOTALL)
_LINE_COMMENT_RE = re.compile(r"--[^\n]*")
_SORRY_WORD_RE = re.compile(r"\bsorry\b")
_LEAN_FENCE_RE = re.compile(r"```(?:lean4?|LEAN)?\s*\n(.*?)```", re.DOTALL)


def load_core_context(repo_root: Path) -> str:
    """Concatenate all `lean/LexVerify/Core/*.lean` modules into a prompt context."""
    core_dir = repo_root / "lean" / "LexVerify" / "Core"
    core_files = sorted(core_dir.glob("*.lean"))
    if not core_files:
        raise FileNotFoundError(f"No Lean Core modules found under {core_dir}")

    sections: list[str] = []
    for path in core_files:
        rel = path.relative_to(repo_root)
        sections.append(f"--- {rel} ---\n{path.read_text(encoding='utf-8').strip()}")
    return "\n\n".join(sections)


def extract_lean_code(response: str) -> str:
    """Extract Lean 4 source code from fenced Markdown blocks or raw text."""
    match = _LEAN_FENCE_RE.search(response)
    if match:
        return match.group(1).strip()
    return response.strip()


def contains_uncommented_sorry(lean_source: str) -> bool:
    """Return True if Lean source contains an uncommented `sorry` token."""
    cleaned = _LINE_COMMENT_RE.sub("", _BLOCK_COMMENT_RE.sub("", lean_source))
    return bool(_SORRY_WORD_RE.search(cleaned))


def build_formalization_prompt(
    law: CanonicalLaw,
    article: Article,
    module_name: str,
    core_context: str,
    previous_error: str | None = None,
) -> str:
    """Build a traceability-strict Lean 4 formalization prompt for a Peruvian article."""
    norm_payload = {
        "metadata": law.metadata.model_dump(mode="json"),
        "article": article.model_dump(mode="json"),
    }
    norm_json = json.dumps(norm_payload, indent=2, ensure_ascii=False)

    parts = [
        "Eres un ingeniero de verificación formal en Lean 4 para legislación peruana (LexVerify-PE).",
        f"Objetivo: Formalizar el Artículo {article.numero} en el namespace `{module_name}`.",
        "",
        "REGLAS OBLIGATORIAS:",
        "1. Cero alucinaciones normativas: usa exclusivamente los hechos del JSON canónico provisto.",
        "2. Incluye trazabilidad exacta mediante `NormRef` (`ley`, `articulo`, `inciso`, `fechaVigencia`, `fuente`).",
        "3. Importa `LexVerify.Core` y reutiliza sus tipos (`MontoCentimos`, `UITCentimos`, `PlazoDias`, etc.).",
        "4. NO importes `Mathlib`. Usa solo `Std` y tácticas nativas (`omega`, `decide`, `simp`).",
        "5. PROHIBIDO usar `sorry` bajo cualquier circunstancia.",
        "6. Responde únicamente con un bloque ```lean ... ``` compilable en Lean 4.",
        "",
        "CONTEXTO DE LexVerify/Core:",
        core_context,
        "",
        "ARTÍCULO EN JSON CANÓNICO:",
        norm_json,
    ]

    if previous_error:
        parts.extend(
            [
                "",
                "ERROR DEL COMPILADOR EN EL INTENTO ANTERIOR (CORRÍGELO SIN USAR `sorry`):",
                previous_error.strip(),
            ]
        )

    return "\n".join(parts)
