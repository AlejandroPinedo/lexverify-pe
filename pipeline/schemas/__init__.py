"""Canonical JSON schemas for Peruvian legislation, registry, Legal CVEs, and verifier."""

from schemas.amendment_schema import (
    AmendmentProposal,
    ArticlePatch,
    BrokenTheorem,
    FormalizationAttempt,
    FormalizationResult,
    RegressionReport,
)
from schemas.cve_schema import LegalCVE, LegalCVECatalog
from schemas.law_schema import (
    Article,
    CanonicalLaw,
    Chapter,
    DisposicionComplementaria,
    Inciso,
    ModificationRecord,
    NormMetadata,
    NormType,
    Title,
)
from schemas.registry_schema import (
    LawRegistryEntry,
    LawsRegistry,
    SourceFormat,
    SourceKind,
)

__all__ = [
    "AmendmentProposal",
    "Article",
    "ArticlePatch",
    "BrokenTheorem",
    "CanonicalLaw",
    "Chapter",
    "DisposicionComplementaria",
    "FormalizationAttempt",
    "FormalizationResult",
    "Inciso",
    "LawRegistryEntry",
    "LawsRegistry",
    "LegalCVE",
    "LegalCVECatalog",
    "ModificationRecord",
    "NormMetadata",
    "NormType",
    "RegressionReport",
    "SourceFormat",
    "SourceKind",
    "Title",
]
