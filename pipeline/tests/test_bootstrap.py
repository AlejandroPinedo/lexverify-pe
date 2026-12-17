"""Phase 0 bootstrap and structural integrity checks for LexVerify-PE."""

from __future__ import annotations

import re
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
LEAN_ROOT = REPO_ROOT / "lean"
CONJECTURES_DIR = LEAN_ROOT / "LexVerify" / "Conjectures"

_BLOCK_COMMENT_RE = re.compile(r"/-.*?-/", re.DOTALL)
_LINE_COMMENT_RE = re.compile(r"--[^\n]*")
_SORRY_WORD_RE = re.compile(r"\bsorry\b")


def _strip_lean_comments(source: str) -> str:
    """Remove Lean 4 line and block comments before scanning for `sorry`."""
    without_blocks = _BLOCK_COMMENT_RE.sub("", source)
    return _LINE_COMMENT_RE.sub("", without_blocks)


def test_python_runtime_and_packages() -> None:
    """Verify Python >= 3.12 and core pipeline imports work cleanly."""
    assert sys.version_info >= (3, 12), f"Expected Python >= 3.12, got {sys.version}"

    import bs4  # noqa: F401
    import pydantic  # noqa: F401
    import ingest  # noqa: F401
    import schemas  # noqa: F401
    import verifier  # noqa: F401


def test_monorepo_structure_exists() -> None:
    """Verify all required Phase 0 monorepo paths exist."""
    expected_paths = [
        REPO_ROOT / "lean" / "lakefile.lean",
        REPO_ROOT / "lean" / "lean-toolchain",
        REPO_ROOT / "lean" / "LexVerify" / "Core" / "Basic.lean",
        REPO_ROOT / "data" / "raw",
        REPO_ROOT / "data" / "canonical",
        REPO_ROOT / "reports",
        REPO_ROOT / "web",
        REPO_ROOT / "Dockerfile",
        REPO_ROOT / ".github" / "workflows" / "ci.yml",
    ]
    missing = [str(path.relative_to(REPO_ROOT)) for path in expected_paths if not path.exists()]
    assert not missing, f"Missing expected monorepo paths: {missing}"


def test_no_sorry_outside_conjectures() -> None:
    """Ensure verified Lean modules do not use uncommented `sorry`."""
    lean_files = [
        path
        for path in LEAN_ROOT.rglob("*.lean")
        if ".lake" not in path.parts and not path.is_relative_to(CONJECTURES_DIR)
    ]
    assert lean_files, "Expected at least one .lean file in lean/"

    offenders: list[str] = []
    for lean_file in lean_files:
        cleaned = _strip_lean_comments(lean_file.read_text(encoding="utf-8"))
        if _SORRY_WORD_RE.search(cleaned):
            offenders.append(str(lean_file.relative_to(REPO_ROOT)))

    assert not offenders, f"Found uncommented `sorry` outside Conjectures/: {offenders}"
