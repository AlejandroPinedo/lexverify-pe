"""Connectors, parsers, and loaders for Peruvian legal sources (Phase 1 & 2)."""

from ingest.connectors import (
    HtmlFileConnector,
    PdfFileConnector,
    TextFileConnector,
    extract_source_text,
    extract_text_from_html,
    fetch_remote_html,
)
from ingest.curated_loader import load_all_canonical_laws, load_canonical_law
from ingest.peruvian_parser import ParseStats, parse_peruvian_law

__all__ = [
    "HtmlFileConnector",
    "ParseStats",
    "PdfFileConnector",
    "TextFileConnector",
    "extract_source_text",
    "extract_text_from_html",
    "fetch_remote_html",
    "load_all_canonical_laws",
    "load_canonical_law",
    "parse_peruvian_law",
]
