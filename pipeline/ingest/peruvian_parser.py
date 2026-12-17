"""Parser for Peruvian legislative text into `CanonicalLaw` JSON models."""

from __future__ import annotations

import re
from dataclasses import dataclass

from schemas.law_schema import (
    Article,
    CanonicalLaw,
    Chapter,
    DisposicionComplementaria,
    Inciso,
    NormMetadata,
    Title,
)
from schemas.registry_schema import LawRegistryEntry

_TITLE_RE = re.compile(
    r"^T[ÍI]TULO\s+(PRELIMINAR|[IVXLCDM]+|\d+)\s*(?:[.\-–—:]+\s*(.*))?$"
)
_CHAPTER_RE = re.compile(
    r"^CAP[ÍI]TULO\s+([IVXLCDM]+|\d+)\s*(?:[.\-–—:]+\s*(.*))?$"
)
_ARTICLE_RE = re.compile(
    r"^Art[íi]culo\s+(\d+(?:\s*[-–]?\s*[A-Za-z])?)\s*[°º]?\s*[.\-–—:]+\s*(.*)$"
)
_DISP_HEADER_RE = re.compile(
    r"^DISPOSICIONES\s+COMPLEMENTARIAS\s+"
    r"(FINALES|TRANSITORIAS|MODIFICATORIAS|DEROGATORIAS)\b.*$"
)
_DISP_ITEM_RE = re.compile(
    r"^(PRIMERA|SEGUNDA|TERCERA|CUARTA|QUINTA|SEXTA|S[ÉE]PTIMA|OCTAVA|"
    r"NOVENA|D[ÉE]CIMA|[ÚU]NICA|\d+[°º]?)\s*[.\-–—:]+\s*(.+)$"
)
_SUB_INCISO_RE = re.compile(r"^(\d+\.\d+(?:\.\d+)?)\s*[.\-–—)]*\s+(.+)$")
_NUM_INCISO_RE = re.compile(r"^(\d+)\s*[.\-–—)]+\s+(.+)$")
_LETTER_INCISO_RE = re.compile(r"^([a-zñ])\s*[).\-]+\s+(.+)$")

_DISP_CATEGORY_MAP = {
    "FINALES": "final",
    "TRANSITORIAS": "transitoria",
    "MODIFICATORIAS": "modificatoria",
    "DEROGATORIAS": "derogatoria",
}


@dataclass(frozen=True)
class ParseStats:
    """Coverage summary produced when parsing a Peruvian norm."""

    titulos: int
    capitulos: int
    articulos: int
    incisos: int
    sub_incisos: int
    disposiciones_complementarias: int
    article_numbers: list[str]


def _is_structural_header(line: str) -> bool:
    return bool(
        _TITLE_RE.match(line)
        or _CHAPTER_RE.match(line)
        or _ARTICLE_RE.match(line)
        or _DISP_HEADER_RE.match(line)
    )


def _split_epigrafe_and_body(numero: str, rest: str) -> tuple[str, list[str]]:
    cleaned = rest.strip()
    if not cleaned:
        return f"Artículo {numero}", []

    if ". " in cleaned:
        first_sentence, tail = cleaned.split(". ", 1)
        if len(first_sentence) <= 85 and tail.strip():
            return first_sentence.strip().rstrip("."), [tail.strip()]

    if len(cleaned) <= 95 and not cleaned.endswith((",", ";", ":")):
        return cleaned.rstrip("."), []

    return f"Artículo {numero}", [cleaned]


def _count_incisos(articles: list[Article]) -> tuple[int, int]:
    top_count = 0
    sub_count = 0
    for article in articles:
        top_count += len(article.incisos)
        for inc in article.incisos:
            sub_count += len(inc.sub_incisos)
    return top_count, sub_count


def parse_peruvian_law(
    text: str,
    entry: LawRegistryEntry,
) -> tuple[CanonicalLaw, ParseStats]:
    """Parse normalized Peruvian legal text into a validated `CanonicalLaw`."""
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in text.splitlines()]
    lines = [ln for ln in lines if ln]

    titles: list[Title] = []
    current_title: Title | None = None
    current_chapter: Chapter | None = None
    disposiciones: list[DisposicionComplementaria] = []
    disp_category: str | None = None
    current_disp: DisposicionComplementaria | None = None

    current_article: Article | None = None
    article_body_lines: list[str] = []
    top_inciso: Inciso | None = None
    top_inciso_num: str | None = None
    active_inciso: Inciso | None = None

    def flush_article() -> None:
        nonlocal current_article, current_title, article_body_lines, top_inciso, top_inciso_num, active_inciso
        if current_article is None:
            return
        if article_body_lines:
            current_article.texto = " ".join(article_body_lines).strip()
        elif not current_article.texto:
            current_article.texto = current_article.epigrafe

        if current_title is None:
            current_title = Title(numero="ÚNICO", titulo="Disposiciones Normativas")
            titles.append(current_title)

        if current_chapter is not None:
            current_chapter.articulos.append(current_article)
        else:
            current_title.articulos_directos.append(current_article)

        current_article = None
        article_body_lines = []
        top_inciso = None
        top_inciso_num = None
        active_inciso = None

    def flush_disp() -> None:
        nonlocal current_disp
        if current_disp is not None:
            disposiciones.append(current_disp)
            current_disp = None

    idx = 0
    while idx < len(lines):
        line = lines[idx]

        # Skip decorative separator lines (e.g., --- or ===)
        if set(line) <= {"-", "=", "_"}:
            idx += 1
            continue

        title_match = _TITLE_RE.match(line)
        if title_match:
            flush_article()
            flush_disp()
            disp_category = None
            t_num = title_match.group(1).strip()
            t_cap = (title_match.group(2) or "").strip()
            if not t_cap and idx + 1 < len(lines) and not _is_structural_header(lines[idx + 1]):
                idx += 1
                t_cap = lines[idx].strip()
            current_title = Title(numero=t_num, titulo=t_cap or f"Título {t_num}")
            titles.append(current_title)
            current_chapter = None
            idx += 1
            continue

        chapter_match = _CHAPTER_RE.match(line)
        if chapter_match:
            flush_article()
            flush_disp()
            disp_category = None
            c_num = chapter_match.group(1).strip()
            c_cap = (chapter_match.group(2) or "").strip()
            if not c_cap and idx + 1 < len(lines) and not _is_structural_header(lines[idx + 1]):
                idx += 1
                c_cap = lines[idx].strip()
            if current_title is None:
                current_title = Title(numero="ÚNICO", titulo="Disposiciones Normativas")
                titles.append(current_title)
            current_chapter = Chapter(numero=c_num, titulo=c_cap or f"Capítulo {c_num}")
            current_title.capitulos.append(current_chapter)
            idx += 1
            continue

        disp_header_match = _DISP_HEADER_RE.match(line)
        if disp_header_match:
            flush_article()
            flush_disp()
            disp_category = _DISP_CATEGORY_MAP[disp_header_match.group(1).upper()]
            idx += 1
            continue

        article_match = _ARTICLE_RE.match(line)
        if article_match:
            flush_article()
            flush_disp()
            disp_category = None
            art_num = re.sub(r"\s+", "", article_match.group(1))
            epigrafe, body = _split_epigrafe_and_body(art_num, article_match.group(2))
            current_article = Article(
                numero=art_num,
                epigrafe=epigrafe,
                texto=epigrafe,
                fecha_vigencia=entry.fecha_vigencia,
                vigente=True,
                lean_symbol=entry.lean_symbols.get(art_num),
            )
            article_body_lines = body
            idx += 1
            continue

        if disp_category is not None:
            disp_item_match = _DISP_ITEM_RE.match(line)
            if disp_item_match:
                flush_disp()
                current_disp = DisposicionComplementaria(
                    categoria=disp_category,  # type: ignore[arg-type]
                    numero=disp_item_match.group(1).strip(),
                    texto=disp_item_match.group(2).strip(),
                    fecha_vigencia=entry.fecha_vigencia,
                )
            elif current_disp is not None:
                current_disp.texto = f"{current_disp.texto} {line}".strip()
            idx += 1
            continue

        if current_article is not None:
            sub_match = _SUB_INCISO_RE.match(line)
            if sub_match:
                dot_num, inc_text = sub_match.group(1), sub_match.group(2).strip()
                sub_inc = Inciso(
                    id=f"{current_article.numero}.{dot_num}",
                    label=dot_num,
                    texto=inc_text,
                )
                if top_inciso is not None and top_inciso_num is not None and dot_num.startswith(
                    f"{top_inciso_num}."
                ):
                    top_inciso.sub_incisos.append(sub_inc)
                else:
                    current_article.incisos.append(sub_inc)
                active_inciso = sub_inc
                idx += 1
                continue

            num_match = _NUM_INCISO_RE.match(line)
            if num_match:
                num_str, inc_text = num_match.group(1), num_match.group(2).strip()
                num_inc = Inciso(
                    id=f"{current_article.numero}.{num_str}",
                    label=f"{num_str}.",
                    texto=inc_text,
                )
                current_article.incisos.append(num_inc)
                top_inciso = num_inc
                top_inciso_num = num_str
                active_inciso = num_inc
                idx += 1
                continue

            letter_match = _LETTER_INCISO_RE.match(line)
            if letter_match:
                letter, inc_text = letter_match.group(1), letter_match.group(2).strip()
                if top_inciso is not None:
                    let_inc = Inciso(
                        id=f"{top_inciso.id}.{letter}",
                        label=f"{letter})",
                        texto=inc_text,
                    )
                    top_inciso.sub_incisos.append(let_inc)
                else:
                    let_inc = Inciso(
                        id=f"{current_article.numero}.{letter}",
                        label=f"{letter})",
                        texto=inc_text,
                    )
                    current_article.incisos.append(let_inc)
                active_inciso = let_inc
                idx += 1
                continue

            if active_inciso is not None:
                active_inciso.texto = f"{active_inciso.texto} {line}".strip()
            else:
                article_body_lines.append(line)

        idx += 1

    flush_article()
    flush_disp()

    all_articles: list[Article] = []
    chapter_count = 0
    for t in titles:
        all_articles.extend(t.articulos_directos)
        chapter_count += len(t.capitulos)
        for ch in t.capitulos:
            all_articles.extend(ch.articulos)

    if not all_articles:
        raise ValueError(f"No articles could be parsed for norm `{entry.id}`.")

    metadata = NormMetadata(
        id=entry.id,
        codigo_oficial=entry.codigo_oficial,
        titulo=entry.titulo,
        tipo=entry.tipo,
        entidad_emisora=entry.entidad_emisora,
        fecha_publicacion=entry.fecha_publicacion,
        fecha_vigencia=entry.fecha_vigencia,
        fecha_corte=entry.fecha_corte,
        fuente_oficial=entry.fuente_oficial,
        fuente_url=entry.fuente_url,
        archivo_raw=entry.source_path,
    )
    law = CanonicalLaw(
        metadata=metadata,
        titulos=titles,
        disposiciones_complementarias=disposiciones,
        historial_modificatorias=entry.historial_modificatorias,
    )

    top_inc_count, sub_inc_count = _count_incisos(all_articles)
    stats = ParseStats(
        titulos=len(titles),
        capitulos=chapter_count,
        articulos=len(all_articles),
        incisos=top_inc_count,
        sub_incisos=sub_inc_count,
        disposiciones_complementarias=len(disposiciones),
        article_numbers=[art.numero for art in all_articles],
    )
    return law, stats
