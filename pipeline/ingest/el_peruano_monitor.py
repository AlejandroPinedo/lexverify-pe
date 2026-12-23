"""Watchdog matching El Peruano legislative notices against registered Lean 4 laws."""

from __future__ import annotations

import argparse
import json
import re
import urllib.request
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Any

from ingest.runner import load_registry

EL_PERUANO_RSS_URL = "https://busquedas.elperuano.pe/rss"

_NORM_REF_RE = re.compile(
    r"\b(?P<kind>Ley(?:\s+Org[aá]nica)?|D\.?\s*L\.?|Decreto\s+Legislativo|D\.?\s*S\.?|Decreto\s+Supremo|Resoluci[oó]n\s+SBS)\s*"
    r"(?:N\.?[°ºo]?\s*)?(?P<num>\d+(?:-\d+)*(?:-[A-Z]{2,10})?)",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class WatchdogAlert:
    """Single detected legislative notice affecting a tracked Peruvian norm."""

    notice_title: str
    notice_date: str
    matched_law_id: str
    matched_codigo_oficial: str
    matched_ref: str
    impacted_lean_modules: list[str]
    notice_url: str


def extract_norm_identifiers(text: str) -> set[str]:
    """Extract normalized identifiers (e.g. `27444`, `3274-2017`, `004-2019-JUS`) from text."""
    found: set[str] = set()
    for match in _NORM_REF_RE.finditer(text):
        num = match.group("num").upper().strip(".")
        found.add(num)
    return found


def build_law_identifier_index(repo_root: Path) -> dict[str, tuple[str, str, list[str]]]:
    """Map normalized norm numbers to `(law_id, codigo_oficial, lean_modules)`."""
    registry = load_registry(repo_root / "data" / "laws_registry.json")
    index: dict[str, tuple[str, str, list[str]]] = {}
    for entry in registry.laws:
        mods = sorted(
            {
                ".".join(sym.split(".")[:3])
                for sym in entry.lean_symbols.values()
                if len(sym.split(".")) >= 3
            }
        )
        candidates = set(extract_norm_identifiers(entry.codigo_oficial))
        candidates |= set(extract_norm_identifiers(entry.titulo))
        for rec in entry.historial_modificatorias:
            candidates |= extract_norm_identifiers(rec.norma_modificatoria)
        for ident in candidates:
            index[ident] = (entry.id, entry.codigo_oficial, mods)
    return index


def detect_norm_impacts(
    notices: list[dict[str, Any]],
    repo_root: Path,
) -> list[WatchdogAlert]:
    """Match a list of `{title, summary, date, url}` notices against registered laws."""
    index = build_law_identifier_index(repo_root)
    alerts: list[WatchdogAlert] = []
    seen: set[tuple[str, str, str]] = set()

    for notice in notices:
        title = str(notice.get("title", ""))
        summary = str(notice.get("summary", ""))
        date_str = str(notice.get("date", ""))
        url = str(notice.get("url", ""))
        refs = extract_norm_identifiers(f"{title}\n{summary}")
        for ref in sorted(refs):
            hit = index.get(ref)
            if hit is None:
                continue
            law_id, codigo, mods = hit
            key = (title, law_id, ref)
            if key in seen:
                continue
            seen.add(key)
            alerts.append(
                WatchdogAlert(
                    notice_title=title,
                    notice_date=date_str,
                    matched_law_id=law_id,
                    matched_codigo_oficial=codigo,
                    matched_ref=ref,
                    impacted_lean_modules=mods,
                    notice_url=url,
                )
            )
    return alerts


def fetch_el_peruano_notices(url: str = EL_PERUANO_RSS_URL) -> list[dict[str, Any]]:
    """Fetch public El Peruano RSS/HTML notices safely without external dependencies."""
    from bs4 import BeautifulSoup

    req = urllib.request.Request(url, headers={"User-Agent": "LexVerify-PE-Watchdog/2.0"})
    with urllib.request.urlopen(req, timeout=20.0) as resp:
        raw = resp.read().decode("utf-8", errors="replace")

    soup = BeautifulSoup(raw, "html.parser")
    notices: list[dict[str, Any]] = []
    for item in soup.find_all(["item", "entry"]):
        title_el = item.find("title")
        desc_el = item.find(["description", "summary"])
        date_el = item.find(["pubdate", "updated", "published"])
        link_el = item.find("link")
        link = link_el.get("href") if link_el and link_el.has_attr("href") else (link_el.get_text(strip=True) if link_el else "")
        notices.append(
            {
                "title": title_el.get_text(" ", strip=True) if title_el else "",
                "summary": desc_el.get_text(" ", strip=True) if desc_el else "",
                "date": date_el.get_text(" ", strip=True) if date_el else "",
                "url": link,
            }
        )
    return notices


def render_watchdog_markdown(alerts: list[WatchdogAlert], source_label: str) -> str:
    """Render matched El Peruano impacts as a clean Markdown summary."""
    lines = [
        "# LexVerify-PE — Watchdog Diario Oficial El Peruano",
        "",
        f"- **Fuente:** `{source_label}`",
        f"- **Alertas sobre normas formalizadas:** {len(alerts)}",
        "",
    ]
    if not alerts:
        lines.append("Sin modificatorias detectadas contra las normas formalizadas actuales.")
        return "\n".join(lines) + "\n"

    lines.extend(
        [
            "| Fecha | Aviso | Norma Afectada (`id`) | Referencia | Módulos Lean Impactados |",
            "| :--- | :--- | :--- | :--- | :--- |",
        ]
    )
    for a in alerts:
        mods = ", ".join(a.impacted_lean_modules) or "revisar registro"
        lines.append(
            f"| {a.notice_date or '-'} | {a.notice_title} | `{a.matched_law_id}` | `{a.matched_ref}` | `{mods}` |"
        )
    return "\n".join(lines) + "\n"


def main(argv: list[str] | None = None) -> int:
    """CLI entrypoint for the El Peruano legislative watchdog."""
    repo_root = Path(__file__).resolve().parents[2]
    parser = argparse.ArgumentParser(description="Monitor El Peruano notices against tracked laws.")
    parser.add_argument("--fixture", type=Path, default=None, help="JSON list of notices.")
    parser.add_argument("--live", action="store_true", help="Fetch live El Peruano RSS.")
    parser.add_argument("--soft-fail", action="store_true", help="Exit 0 even if fetch fails.")
    parser.add_argument("--output-md", type=Path, default=None)
    args = parser.parse_args(argv)

    notices: list[dict[str, Any]] = []
    source_label = "offline"
    if args.fixture is not None:
        notices = json.loads(args.fixture.read_text(encoding="utf-8"))
        source_label = str(args.fixture)
    elif args.live:
        source_label = EL_PERUANO_RSS_URL
        try:
            notices = fetch_el_peruano_notices()
        except Exception as exc:  # noqa: BLE001
            print(f"[watchdog] aviso no bloqueante al consultar El Peruano: {exc}")
            if not args.soft_fail:
                return 1

    alerts = detect_norm_impacts(notices, repo_root=repo_root)
    md = render_watchdog_markdown(alerts, source_label=source_label)
    if args.output_md is not None:
        args.output_md.parent.mkdir(parents=True, exist_ok=True)
        args.output_md.write_text(md, encoding="utf-8")
    print(md)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
