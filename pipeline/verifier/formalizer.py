"""Compiler-in-the-loop LLM formalization pipeline (`lake env lean` / `lake build`)."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import tempfile
import urllib.request
from pathlib import Path
from typing import Protocol

from ingest.curated_loader import load_canonical_law
from schemas.amendment_schema import FormalizationAttempt, FormalizationResult
from schemas.law_schema import CanonicalLaw
from verifier.context_builder import (
    build_formalization_prompt,
    contains_uncommented_sorry,
    extract_lean_code,
    load_core_context,
)


class LLMBackend(Protocol):
    """Pluggable LLM synthesis backend."""

    def generate(self, prompt: str, attempt: int, previous_error: str | None) -> str:
        """Return candidate Lean 4 source (raw or fenced Markdown)."""


class ScriptedRepairBackend:
    """Deterministic backend for offline tests/demos simulating multi-turn repair."""

    def __init__(self, drafts: list[str]) -> None:
        if not drafts:
            raise ValueError("`drafts` must contain at least one candidate response.")
        self.drafts = drafts
        self.prompts_seen: list[str] = []
        self.errors_seen: list[str | None] = []

    def generate(self, prompt: str, attempt: int, previous_error: str | None) -> str:
        self.prompts_seen.append(prompt)
        self.errors_seen.append(previous_error)
        index = min(attempt - 1, len(self.drafts) - 1)
        return self.drafts[index]


class GeminiRESTBackend:
    """Gemini Generative Language REST API backend using `GEMINI_API_KEY`."""

    def __init__(self, api_key: str | None = None, model: str = "gemini-2.5-pro") -> None:
        self.api_key = api_key or os.environ.get("GEMINI_API_KEY", "")
        if not self.api_key:
            raise RuntimeError("Missing GEMINI_API_KEY for GeminiRESTBackend.")
        self.model = model

    def generate(self, prompt: str, attempt: int, previous_error: str | None) -> str:
        url = (
            f"https://generativelanguage.googleapis.com/v1beta/models/"
            f"{self.model}:generateContent?key={self.api_key}"
        )
        payload = json.dumps(
            {"contents": [{"parts": [{"text": prompt}]}]}
        ).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=60.0) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        return data["candidates"][0]["content"]["parts"][0]["text"]


class OpenAICompatibleBackend:
    """OpenAI-compatible Chat Completions REST backend using `OPENAI_API_KEY`."""

    def __init__(
        self,
        api_key: str | None = None,
        model: str = "gpt-4o",
        base_url: str = "https://api.openai.com/v1",
    ) -> None:
        self.api_key = api_key or os.environ.get("OPENAI_API_KEY", "")
        if not self.api_key:
            raise RuntimeError("Missing OPENAI_API_KEY for OpenAICompatibleBackend.")
        self.model = model
        self.base_url = base_url.rstrip("/")

    def generate(self, prompt: str, attempt: int, previous_error: str | None) -> str:
        url = f"{self.base_url}/chat/completions"
        payload = json.dumps(
            {
                "model": self.model,
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.1,
            }
        ).encode("utf-8")
        req = urllib.request.Request(
            url,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.api_key}",
            },
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=60.0) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        return data["choices"][0]["message"]["content"]


def _lean_env() -> dict[str, str]:
    env = os.environ.copy()
    elan_bin = str(Path.home() / ".elan" / "bin")
    if elan_bin not in env.get("PATH", "").split(os.pathsep):
        env["PATH"] = f"{elan_bin}{os.pathsep}{env.get('PATH', '')}"
    return env


def ensure_core_built(lean_dir: Path) -> None:
    """Build `LexVerify.Core` if its `.olean` artifact is not yet present."""
    core_olean = lean_dir / ".lake" / "build" / "lib" / "lean" / "LexVerify" / "Core.olean"
    if core_olean.is_file():
        return
    res = subprocess.run(
        ["lake", "build", "LexVerify.Core"],
        cwd=lean_dir,
        env=_lean_env(),
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        raise RuntimeError(
            f"Failed to build LexVerify.Core:\n{res.stdout}\n{res.stderr}"
        )


def check_lean_snippet(lean_code: str, repo_root: Path) -> tuple[bool, str]:
    """Typecheck a candidate Lean 4 snippet against `LexVerify.Core` using `lake env lean`."""
    lean_dir = repo_root / "lean"
    ensure_core_built(lean_dir)

    with tempfile.NamedTemporaryFile(
        mode="w", suffix=".lean", encoding="utf-8", delete=True
    ) as tmp_file:
        tmp_file.write(lean_code)
        tmp_file.flush()

        res = subprocess.run(
            ["lake", "env", "lean", tmp_file.name],
            cwd=lean_dir,
            env=_lean_env(),
            capture_output=True,
            text=True,
            check=False,
        )
    output = "\n".join(part for part in (res.stdout.strip(), res.stderr.strip()) if part)
    return res.returncode == 0, output


def formalize_article_loop(
    law: CanonicalLaw,
    article_numero: str,
    module_name: str,
    backend: LLMBackend,
    repo_root: Path,
    max_attempts: int = 3,
    target_path: Path | None = None,
) -> FormalizationResult:
    """Run LLM -> sorry-check -> Lean 4 compiler repair loop until compilation succeeds."""
    article = law.get_article(article_numero)
    if article is None:
        raise KeyError(
            f"Article `{article_numero}` not found in canonical law `{law.metadata.id}`."
        )

    core_context = load_core_context(repo_root)
    attempts: list[FormalizationAttempt] = []
    previous_error: str | None = None

    for attempt_num in range(1, max_attempts + 1):
        prompt = build_formalization_prompt(
            law=law,
            article=article,
            module_name=module_name,
            core_context=core_context,
            previous_error=previous_error,
        )
        raw_response = backend.generate(
            prompt=prompt, attempt=attempt_num, previous_error=previous_error
        )
        lean_code = extract_lean_code(raw_response)

        if contains_uncommented_sorry(lean_code):
            err = "Rejected candidate: uncommented `sorry` is forbidden in verified modules."
            attempts.append(
                FormalizationAttempt(
                    attempt=attempt_num,
                    succeeded=False,
                    rejected_sorry=True,
                    compiler_output=err,
                    lean_code=lean_code,
                )
            )
            previous_error = err
            continue

        ok, output = check_lean_snippet(lean_code, repo_root=repo_root)
        if not ok:
            attempts.append(
                FormalizationAttempt(
                    attempt=attempt_num,
                    succeeded=False,
                    rejected_sorry=False,
                    compiler_output=output or "Lean compiler returned non-zero status.",
                    lean_code=lean_code,
                )
            )
            previous_error = output or "Lean compiler returned non-zero status."
            continue

        written_rel: str | None = None
        if target_path is not None:
            target_path.parent.mkdir(parents=True, exist_ok=True)
            target_path.write_text(f"{lean_code}\n", encoding="utf-8")
            build_res = subprocess.run(
                ["lake", "build"],
                cwd=repo_root / "lean",
                env=_lean_env(),
                capture_output=True,
                text=True,
                check=False,
            )
            if build_res.returncode != 0:
                build_err = "\n".join(
                    p for p in (build_res.stdout.strip(), build_res.stderr.strip()) if p
                )
                attempts.append(
                    FormalizationAttempt(
                        attempt=attempt_num,
                        succeeded=False,
                        rejected_sorry=False,
                        compiler_output=build_err,
                        lean_code=lean_code,
                    )
                )
                previous_error = build_err
                continue
            written_rel = str(target_path.relative_to(repo_root))

        attempts.append(
            FormalizationAttempt(
                attempt=attempt_num,
                succeeded=True,
                rejected_sorry=False,
                compiler_output=output,
                lean_code=lean_code,
            )
        )
        return FormalizationResult(
            law_id=law.metadata.id,
            article_numero=article_numero,
            module_name=module_name,
            succeeded=True,
            attempts=attempts,
            final_lean_code=lean_code,
            target_path=written_rel,
        )

    return FormalizationResult(
        law_id=law.metadata.id,
        article_numero=article_numero,
        module_name=module_name,
        succeeded=False,
        attempts=attempts,
    )


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for LLM-assisted Lean 4 formalization."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(
        description="Formalize a Peruvian legal article into Lean 4 with compiler repair loop."
    )
    parser.add_argument("--law-json", type=Path, required=True, help="Canonical law JSON path.")
    parser.add_argument("--article", required=True, help="Article number to formalize.")
    parser.add_argument("--module", required=True, help="Target Lean namespace.")
    parser.add_argument(
        "--provider",
        choices=["gemini", "openai"],
        default="gemini",
        help="LLM REST provider.",
    )
    parser.add_argument("--max-attempts", type=int, default=3)
    parser.add_argument("--output", type=Path, default=None, help="Optional target .lean file.")
    args = parser.parse_args(argv)

    law = load_canonical_law(args.law_json, repo_root=repo_root)
    backend: LLMBackend = (
        GeminiRESTBackend() if args.provider == "gemini" else OpenAICompatibleBackend()
    )
    result = formalize_article_loop(
        law=law,
        article_numero=args.article,
        module_name=args.module,
        backend=backend,
        repo_root=repo_root,
        max_attempts=args.max_attempts,
        target_path=args.output,
    )
    print(result.model_dump_json(indent=2))
    return 0 if result.succeeded else 1


if __name__ == "__main__":
    raise SystemExit(main())
