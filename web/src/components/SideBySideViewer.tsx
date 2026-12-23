import { useEffect, useMemo, useState } from "react";
import { FileText, Link2, Terminal } from "lucide-react";
import type { Article, Inciso, LawBundleEntry } from "../types/lexverify";
import { LeanCodeBlock } from "./LeanCodeBlock";

interface SideBySideViewerProps {
  laws: LawBundleEntry[];
  selectedLawId: string;
  onSelectLawId: (lawId: string) => void;
  loadingLaw?: boolean;
}

function collectArticles(law: LawBundleEntry): Array<{
  titleLabel: string;
  chapterLabel: string | null;
  article: Article;
}> {
  const rows: Array<{
    titleLabel: string;
    chapterLabel: string | null;
    article: Article;
  }> = [];
  for (const t of law.canonical.titulos) {
    const titleLabel = `Título ${t.numero} — ${t.titulo}`;
    for (const art of t.articulos_directos) {
      rows.push({ titleLabel, chapterLabel: null, article: art });
    }
    for (const ch of t.capitulos) {
      const chapterLabel = `Capítulo ${ch.numero} — ${ch.titulo}`;
      for (const art of ch.articulos) {
        rows.push({ titleLabel, chapterLabel, article: art });
      }
    }
  }
  return rows;
}

function IncisoTree({ incisos, depth = 0 }: { incisos: Inciso[]; depth?: number }) {
  if (incisos.length === 0) return null;
  return (
    <ul className={`mt-1.5 space-y-1.5 ${depth > 0 ? "ml-4 border-l border-[#E5E2DA] pl-3" : ""}`}>
      {incisos.map((inc) => (
        <li key={inc.id} className="text-xs leading-relaxed text-[#374151]">
          <span className="mr-1.5 font-mono font-semibold text-[#111827]">{inc.label}</span>
          <span>{inc.texto}</span>
          <IncisoTree incisos={inc.sub_incisos} depth={depth + 1} />
        </li>
      ))}
    </ul>
  );
}

export function SideBySideViewer({
  laws,
  selectedLawId,
  onSelectLawId,
  loadingLaw = false,
}: SideBySideViewerProps) {
  const currentLaw = useMemo(
    () => laws.find((l) => l.id === selectedLawId) ?? laws[0],
    [laws, selectedLawId],
  );

  const flattenedArticles = useMemo(() => collectArticles(currentLaw), [currentLaw]);
  const [selectedArticleNum, setSelectedArticleNum] = useState<string>(
    flattenedArticles[0]?.article.numero ?? "",
  );
  const [selectedLeanPath, setSelectedLeanPath] = useState<string>(
    currentLaw.lean_files[0]?.path ?? "",
  );

  useEffect(() => {
    const firstArt = flattenedArticles[0]?.article.numero ?? "";
    setSelectedArticleNum(firstArt);
    const trace = firstArt ? currentLaw.article_traceability[firstArt] : undefined;
    setSelectedLeanPath(trace?.lean_file ?? currentLaw.lean_files[0]?.path ?? "");
  }, [currentLaw.id, flattenedArticles.length]);

  const activeTrace = selectedArticleNum
    ? currentLaw.article_traceability[selectedArticleNum]
    : undefined;

  const handleSelectArticle = (articleNum: string) => {
    setSelectedArticleNum(articleNum);
    const trace = currentLaw.article_traceability[articleNum];
    if (trace) {
      setSelectedLeanPath(trace.lean_file);
    }
  };

  const activeLeanFile =
    currentLaw.lean_files.find((f) => f.path === selectedLeanPath) ??
    currentLaw.lean_files[0];

  const highlightActive =
    activeTrace && activeLeanFile && activeTrace.lean_file === activeLeanFile.path;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2DA] bg-white p-4 shadow-xs">
        <div>
          <h1 className="text-lg font-bold text-[#111827]">
            Visor Lado a Lado: Texto Legal ↔ Código Lean 4
          </h1>
          <p className="text-xs text-[#6B7280]">
            Selecciona un artículo a la izquierda para resaltar su definición exacta y
            metadatos <code className="font-mono">NormRef</code> en Lean 4.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {laws.map((law) => {
            const active = law.id === currentLaw.id;
            return (
              <button
                key={law.id}
                type="button"
                onClick={() => onSelectLawId(law.id)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-[#0F172A] bg-[#0F172A] text-white"
                    : "border-[#E5E2DA] bg-[#F8F7F4] text-[#374151] hover:border-[#9CA3AF]"
                }`}
              >
                {law.canonical.metadata.codigo_oficial.split(" (")[0]}
              </button>
            );
          })}
        </div>
      </div>

      {loadingLaw && flattenedArticles.length === 0 && (
        <div className="rounded-xl border border-[#E5E2DA] bg-white px-4 py-3 font-mono text-xs text-[#6B7280] shadow-xs">
          Descargando articulado canónico y módulos Lean 4 para{" "}
          <span className="font-semibold text-[#111827]">{currentLaw.id}</span>...
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="flex flex-col rounded-xl border border-[#E5E2DA] bg-white shadow-xs">
          <div className="border-b border-[#E5E2DA] bg-[#F8F7F4] px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#991B1B]" />
                <span className="text-sm font-semibold text-[#111827]">
                  {currentLaw.canonical.metadata.codigo_oficial}
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#6B7280]">
                {flattenedArticles.length} artículos
              </span>
            </div>
            <p className="mt-1 text-xs text-[#6B7280]">
              Fuente: {currentLaw.canonical.metadata.fuente_oficial} ·{" "}
              <code className="font-mono">{currentLaw.canonical.metadata.archivo_raw}</code>
            </p>
          </div>

          <div className="max-h-[640px] space-y-3 overflow-y-auto p-4">
            {flattenedArticles.map(({ titleLabel, chapterLabel, article }) => {
              const isSelected = article.numero === selectedArticleNum;
              const trace = currentLaw.article_traceability[article.numero];

              return (
                <div
                  key={article.numero}
                  onClick={() => handleSelectArticle(article.numero)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      handleSelectArticle(article.numero);
                    }
                  }}
                  className={`cursor-pointer rounded-lg border p-3.5 transition ${
                    isSelected
                      ? "border-[#0F172A] bg-[#F8F7F4] ring-1 ring-[#0F172A]"
                      : "border-[#E5E2DA] bg-white hover:border-[#C7C2B6]"
                  }`}
                >
                  <p className="font-mono text-[11px] text-[#6B7280]">
                    {titleLabel}
                    {chapterLabel ? ` · ${chapterLabel}` : ""}
                  </p>

                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#111827]">
                      Artículo {article.numero}° — {article.epigrafe}
                    </h3>
                    <span className="font-mono text-[11px] text-[#6B7280]">
                      Vig. {article.fecha_vigencia}
                    </span>
                  </div>

                  <p className="mt-1.5 text-xs leading-relaxed text-[#374151]">
                    {article.texto}
                  </p>

                  <IncisoTree incisos={article.incisos} />

                  {article.modificatorias.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {article.modificatorias.map((mod) => (
                        <span
                          key={`${article.numero}-${mod.norma_modificatoria}`}
                          className="rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] text-amber-900"
                        >
                          Modificado por {mod.norma_modificatoria} ({mod.fecha_vigencia})
                        </span>
                      ))}
                    </div>
                  )}

                  {trace && (
                    <div className="mt-2.5 flex items-center gap-1.5 font-mono text-[11px] text-[#065F46]">
                      <Link2 className="h-3.5 w-3.5" />
                      <span>
                        {trace.symbol} (L{trace.start_line}–L{trace.end_line})
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section className="flex flex-col space-y-3">
          {activeLeanFile ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E5E2DA] bg-white p-3 shadow-xs">
                <div className="flex flex-wrap gap-1.5">
                  {currentLaw.lean_files.map((lf) => {
                    const active = lf.path === activeLeanFile.path;
                    const fileName = lf.path.split("/").slice(-2).join("/");
                    return (
                      <button
                        key={lf.path}
                        type="button"
                        onClick={() => setSelectedLeanPath(lf.path)}
                        className={`rounded-md border px-2.5 py-1 font-mono text-xs transition ${
                          active
                            ? "border-[#0F172A] bg-[#0F172A] text-white"
                            : "border-[#E5E2DA] bg-[#F8F7F4] text-[#374151] hover:border-[#9CA3AF]"
                        }`}
                      >
                        [{lf.role}] {fileName}
                      </button>
                    );
                  })}
                </div>

                {highlightActive && activeTrace && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-[11px] font-medium text-amber-900">
                    Art. {selectedArticleNum}° → L{activeTrace.start_line}–L
                    {activeTrace.end_line}
                  </span>
                )}
              </div>

              <LeanCodeBlock
                code={activeLeanFile.content}
                filePath={activeLeanFile.path}
                highlightStart={highlightActive ? activeTrace.start_line : null}
                highlightEnd={highlightActive ? activeTrace.end_line : null}
                maxHeightClass="max-h-[600px]"
              />
            </>
          ) : (
            <div className="flex h-full flex-col justify-between rounded-xl border border-[#E5E2DA] bg-white p-6 shadow-xs">
              <div className="space-y-3">
                <span className="inline-block rounded-full border border-[#B45309]/25 bg-[#B45309]/10 px-2.5 py-0.5 font-mono text-xs font-medium text-[#B45309]">
                  Fase 2: Ingesta Canónica Verificada · Pendiente Formalización Lean 4
                </span>
                <h3 className="text-lg font-semibold text-[#111827]">
                  Módulo Lean 4 aún no generado para {currentLaw.canonical.metadata.codigo_oficial}
                </h3>
                <p className="text-sm leading-relaxed text-[#4B5563]">
                  Esta norma ya cuenta con extracción y normalización automática al 100% de
                  artículos e incisos en{" "}
                  <code className="font-mono">
                    data/canonical/{currentLaw.id}.json
                  </code>
                  . Puedes sintetizar el borrador formal usando el pipeline agéntico de la
                  Fase 3:
                </p>
                <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-4 font-mono text-xs text-slate-100">
                  <div className="mb-2 flex items-center gap-1.5 text-slate-400">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Comando de síntesis asistida (Fase 3)</span>
                  </div>
                  <code>
                    cd pipeline && .venv/bin/python -m verifier.formalizer --law-json
                    ../data/canonical/{currentLaw.id}.json --article{" "}
                    {selectedArticleNum || flattenedArticles[0]?.article.numero} --module
                    LexVerify.Laws.{currentLaw.id.toUpperCase()}
                  </code>
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-4 text-xs text-[#4B5563]">
                <p className="font-semibold text-[#111827]">
                  Cobertura canónica disponible:
                </p>
                <p className="mt-1">
                  {currentLaw.stats.articles} artículos · {currentLaw.stats.incisos}{" "}
                  incisos · {currentLaw.canonical.disposiciones_complementarias.length}{" "}
                  disposición(es) complementaria(s)
                </p>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
