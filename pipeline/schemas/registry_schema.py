"""Scalable multi-law registry schema for automated ingestion (Phase 2)."""

from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field, model_validator

from schemas.law_schema import ModificationRecord, NormType

SourceFormat = Literal["html", "txt", "pdf", "curated_json"]
SourceKind = Literal["local_file", "spij_html", "el_peruano_html"]


class LawRegistryEntry(BaseModel):
    """Registry entry describing a norm's source, metadata, and canonical target."""

    id: str = Field(..., min_length=1)
    codigo_oficial: str = Field(..., min_length=1)
    titulo: str = Field(..., min_length=1)
    tipo: NormType
    entidad_emisora: str = Field(..., min_length=1)
    fecha_publicacion: date
    fecha_vigencia: date
    fecha_corte: date
    fuente_oficial: str = Field(..., min_length=1)
    fuente_url: str = Field(..., min_length=1)
    source_kind: SourceKind
    source_format: SourceFormat
    source_path: str = Field(..., min_length=1)
    output_canonical: str = Field(..., min_length=1)
    status: Literal["curated", "auto_ingested", "pending"]
    expected_articles: list[str] = Field(default_factory=list)
    lean_symbols: dict[str, str] = Field(default_factory=dict)
    historial_modificatorias: list[ModificationRecord] = Field(default_factory=list)


class LawsRegistry(BaseModel):
    """Scalable registry of Peruvian norms tracked by LexVerify-PE."""

    schema_version: str = Field(default="1.0.0", min_length=1)
    laws: list[LawRegistryEntry] = Field(..., min_length=1)

    @model_validator(mode="after")
    def _validate_unique_ids(self) -> LawsRegistry:
        seen: set[str] = set()
        duplicates: list[str] = []
        for entry in self.laws:
            if entry.id in seen:
                duplicates.append(entry.id)
            seen.add(entry.id)
        if duplicates:
            raise ValueError(f"Duplicate law registry IDs found: {duplicates}")
        return self

    def get_entry(self, law_id: str) -> LawRegistryEntry | None:
        """Return a registry entry by its identifier, or None if not found."""
        for entry in self.laws:
            if entry.id == law_id:
                return entry
        return None
