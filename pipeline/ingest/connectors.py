"""Source connectors for HTML, plain text, PDF, and official web endpoints."""

from __future__ import annotations

import re
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup

from schemas.registry_schema import LawRegistryEntry

_NOISE_TAGS = ("script", "style", "nav", "header", "footer")
_BLOCK_TAGS = (
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "p",
    "li",
    "div",
    "section",
    "article",
    "tr",
    "blockquote",
)


def extract_text_from_html(html: str) -> str:
    """Strip navigation/script boilerplate and extract clean line-structured legal text."""
    soup = BeautifulSoup(html, "html.parser")
    for tag in soup.find_all(_NOISE_TAGS):
        tag.decompose()

    for br in soup.find_all("br"):
        br.replace_with("\n")

    for block in soup.find_all(_BLOCK_TAGS):
        block.insert_before("\n")
        block.insert_after("\n")

    raw_text = soup.get_text()
    lines: list[str] = []
    previous_blank = True
    for raw_line in raw_text.splitlines():
        cleaned = re.sub(r"[ \t]+", " ", raw_line).strip()
        if not cleaned:
            if not previous_blank:
                lines.append("")
                previous_blank = True
            continue
        lines.append(cleaned)
        previous_blank = False

    return "\n".join(lines).strip()


class HtmlFileConnector:
    """Reads a local HTML file (SPIJ / El Peruano snapshot) into normalized text."""

    def read(self, path: Path) -> str:
        html = path.read_text(encoding="utf-8")
        return extract_text_from_html(html)


class TextFileConnector:
    """Reads a local plain-text file normalizing line endings."""

    def read(self, path: Path) -> str:
        raw = path.read_text(encoding="utf-8")
        return raw.replace("\r\n", "\n").replace("\r", "\n").strip()


class PdfFileConnector:
    """Extracts text from a local PDF file using `pypdf` if available."""

    def read(self, path: Path) -> str:
        try:
            from pypdf import PdfReader  # type: ignore[import-not-found]
        except ImportError as exc:
            raise RuntimeError(
                "PDF ingestion requires `pypdf`. Install it in the pipeline environment."
            ) from exc

        reader = PdfReader(str(path))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages).strip()


def fetch_remote_html(url: str, timeout: float = 15.0) -> str:
    """Fetch an official legal HTML page and extract normalized text."""
    request = urllib.request.Request(
        url,
        headers={"User-Agent": "LexVerify-PE/0.2 (+formal-legal-verification)"},
    )
    with urllib.request.urlopen(request, timeout=timeout) as response:
        charset = response.headers.get_content_charset() or "utf-8"
        html = response.read().decode(charset, errors="replace")
    return extract_text_from_html(html)


def extract_source_text(entry: LawRegistryEntry, repo_root: Path) -> str:
    """Extract normalized text for a `LawRegistryEntry` from its configured source."""
    source_path = repo_root / entry.source_path
    if not source_path.is_file():
        raise FileNotFoundError(
            f"Source file for norm `{entry.id}` not found: {source_path}"
        )

    if entry.source_format == "html":
        return HtmlFileConnector().read(source_path)
    if entry.source_format == "txt":
        return TextFileConnector().read(source_path)
    if entry.source_format == "pdf":
        return PdfFileConnector().read(source_path)

    raise ValueError(
        f"Unsupported source_format `{entry.source_format}` for automated text extraction."
    )
