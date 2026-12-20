"""Canonical JSON schema for Peruvian legislation (Phase 1)."""

from __future__ import annotations

from datetime import date
from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class NormType(str, Enum):
    """Peruvian normative hierarchy classification."""

    LEY = "ley"
    DECRETO_LEGISLATIVO = "decreto_legislativo"
    DECRETO_SUPREMO = "decreto_supremo"
    TUO = "tuo"
    DECRETO_URGENCIA = "decreto_urgencia"
    RESOLUCION_MINISTERIAL = "resolucion_ministerial"
    RESOLUCION_SBS = "resolucion_sbs"
    ORDENANZA = "ordenanza"
    OTRO = "otro"


class ModificationRecord(BaseModel):
    """Traceable record of a legislative amendment or repeal."""

    norma_modificatoria: str = Field(..., min_length=1)
    articulo_modificatorio: str | None = None
    fecha_publicacion: date
    fecha_vigencia: date
    tipo_cambio: Literal[
        "creacion",
        "modificacion",
        "derogacion",
        "incorporacion",
        "sustitucion",
    ]
    resumen: str = Field(..., min_length=1)
    fuente_url: str | None = None


class Inciso(BaseModel):
    """Numbered or lettered subdivision within an article."""

    id: str = Field(..., min_length=1)
    label: str = Field(..., min_length=1)
    texto: str = Field(..., min_length=1)
    sub_incisos: list[Inciso] = Field(default_factory=list)
    modificatorias: list[ModificationRecord] = Field(default_factory=list)


Inciso.model_rebuild()


class Article(BaseModel):
    """Single article of a Peruvian norm with provenance and Lean linkage."""

    numero: str = Field(..., min_length=1)
    epigrafe: str = Field(..., min_length=1)
    texto: str = Field(..., min_length=1)
    incisos: list[Inciso] = Field(default_factory=list)
    fecha_vigencia: date
    vigente: bool = True
    modificatorias: list[ModificationRecord] = Field(default_factory=list)
    lean_symbol: str | None = None


class Chapter(BaseModel):
    """Chapter grouping articles within a Title."""

    numero: str = Field(..., min_length=1)
    titulo: str = Field(..., min_length=1)
    articulos: list[Article] = Field(default_factory=list)


class Title(BaseModel):
    """Title grouping chapters and/or direct articles."""

    numero: str = Field(..., min_length=1)
    titulo: str = Field(..., min_length=1)
    capitulos: list[Chapter] = Field(default_factory=list)
    articulos_directos: list[Article] = Field(default_factory=list)


class DisposicionComplementaria(BaseModel):
    """Final, transitory, modifying, or repealing complementary provision."""

    categoria: Literal["final", "transitoria", "modificatoria", "derogatoria"]
    numero: str = Field(..., min_length=1)
    texto: str = Field(..., min_length=1)
    fecha_vigencia: date | None = None


class NormMetadata(BaseModel):
    """Top-level provenance metadata for a canonical Peruvian norm."""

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
    archivo_raw: str = Field(..., min_length=1)


class CanonicalLaw(BaseModel):
    """Canonical representation of a Peruvian norm for Lean 4 formalization."""

    schema_version: str = Field(default="1.0.0", min_length=1)
    metadata: NormMetadata
    titulos: list[Title] = Field(..., min_length=1)
    disposiciones_complementarias: list[DisposicionComplementaria] = Field(
        default_factory=list
    )
    historial_modificatorias: list[ModificationRecord] = Field(default_factory=list)

    @model_validator(mode="after")
    def _validate_unique_articles(self) -> CanonicalLaw:
        seen: set[str] = set()
        duplicates: list[str] = []
        for article in self.all_articles():
            if article.numero in seen:
                duplicates.append(article.numero)
            seen.add(article.numero)
        if duplicates:
            raise ValueError(f"Duplicate article numbers found: {duplicates}")
        return self

    def all_articles(self) -> list[Article]:
        """Return all articles in document order across titles and chapters."""
        articles: list[Article] = []
        for title in self.titulos:
            articles.extend(title.articulos_directos)
            for chapter in title.capitulos:
                articles.extend(chapter.articulos)
        return articles

    def get_article(self, numero: str) -> Article | None:
        """Look up an article by its official number."""
        for article in self.all_articles():
            if article.numero == numero:
                return article
        return None
