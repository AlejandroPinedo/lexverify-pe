"""Canonical schema for Legal CVE reports backed by Lean 4 proofs."""

from __future__ import annotations

from datetime import date
from typing import Literal

from pydantic import BaseModel, Field


class LegalCVE(BaseModel):
    """Structured Legal CVE documenting a formally proven normative defect."""

    cve_id: str = Field(..., pattern=r"^LEGAL-CVE-\d{4}-\d{4}$")
    titulo: str = Field(..., min_length=1)
    severidad: Literal["critica", "alta", "media", "baja"]
    categoria: Literal[
        "contradiccion",
        "vacio_legal",
        "error_plazo",
        "descalce_aritmetico",
        "regresion_modificatoria",
    ]
    ley_id: str = Field(..., min_length=1)
    norma_oficial: str = Field(..., min_length=1)
    articulos_afectados: list[str] = Field(..., min_length=1)
    invariante_violado: str = Field(..., min_length=1)
    descripcion: str = Field(..., min_length=1)
    contraejemplo: dict[str, str | int | bool] = Field(..., min_length=1)
    archivo_lean: str = Field(..., min_length=1)
    teorema_lean: str = Field(..., min_length=1)
    comando_verificacion: str = Field(..., min_length=1)
    fecha_deteccion: date
    estado: Literal["verificado", "conjetura"]
    recomendacion_legislativa: str = Field(..., min_length=1)


class LegalCVECatalog(BaseModel):
    """Catalog of Legal CVEs detected across audited Peruvian laws."""

    schema_version: str = Field(default="1.0.0", min_length=1)
    cves: list[LegalCVE] = Field(default_factory=list)
