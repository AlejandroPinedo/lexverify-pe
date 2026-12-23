import { useMemo, useState } from "react";
import { Check, Copy, Download, ExternalLink, ShieldAlert, Terminal } from "lucide-react";
import { computeLegalCvss } from "../lib/legalSimulators";
import type { CveBundleEntry, CveSeverity, LawBundleEntry } from "../types/lexverify";
import { InteractiveSimulators } from "./InteractiveSimulators";
import { LeanCodeBlock } from "./LeanCodeBlock";

interface CveExplorerViewProps {
  cves: CveBundleEntry[];
  laws: LawBundleEntry[];
  selectedCveId: string;
  onSelectCveId: (cveId: string) => void;
  lawFilter: string;
  onChangeLawFilter: (lawId: string) => void;
}

const SEVERITY_STYLES: Record<CveSeverity, string> = {
  critica: "border-red-300 bg-red-100 text-red-900",
  alta: "border-orange-300 bg-orange-100 text-orange-900",
  media: "border-amber-300 bg-amber-100 text-amber-900",
  baja: "border-slate-300 bg-slate-100 text-slate-800",
};

export function CveExplorerView({
  cves,
  laws,
  selectedCveId,
  onSelectCveId,
  lawFilter,
  onChangeLawFilter,
}: CveExplorerViewProps) {
  const [severityFilter, setSeverityFilter] = useState<"all" | CveSeverity>("all");
  const [copiedMd, setCopiedMd] = useState(false);

  const filteredCves = useMemo(() => {
    return cves.filter((cve) => {
      if (lawFilter !== "all" && cve.ley_id !== lawFilter) return false;
      if (severityFilter !== "all" && cve.severidad !== severityFilter) return false;
      return true;
    });
  }, [cves, lawFilter, severityFilter]);

  const activeCve = useMemo(
    () =>
      filteredCves.find((c) => c.cve_id === selectedCveId) ??
      filteredCves[0] ??
      cves[0],
    [filteredCves, selectedCveId, cves],
  );

  const handleCopyMarkdown = async () => {
    if (!activeCve?.markdown_report) return;
    try {
      await navigator.clipboard.writeText(activeCve.markdown_report);
      setCopiedMd(true);
      setTimeout(() => setCopiedMd(false), 1600);
    } catch {
      setCopiedMd(false);
    }
  };

  const handleDownloadMarkdown = () => {
    if (!activeCve?.markdown_report) return;
    const blob = new Blob([activeCve.markdown_report], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeCve.cve_id}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2DA] bg-white p-4 shadow-xs">
        <div>
          <h1 className="text-lg font-bold text-[#111827]">
            Explorador de Legal CVEs
          </h1>
          <p className="text-xs text-[#6B7280]">
            Defectos normativos demostrados con contraejemplo concreto y prueba compilable
            en Lean 4, más simuladores interactivos y exportación Markdown.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={lawFilter}
            onChange={(e) => onChangeLawFilter(e.target.value)}
            className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] px-2.5 py-1.5 font-medium text-[#111827]"
          >
            <option value="all">Todas las leyes</option>
            {laws.map((law) => (
              <option key={law.id} value={law.id}>
                {law.canonical.metadata.codigo_oficial.split(" (")[0]}
              </option>
            ))}
            <option value="cross_law">Cross-Law (Sistémico)</option>
          </select>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value as "all" | CveSeverity)}
            className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] px-2.5 py-1.5 font-medium text-[#111827]"
          >
            <option value="all">Todas las severidades</option>
            <option value="critica">Crítica</option>
            <option value="alta">Alta</option>
            <option value="media">Media</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <aside className="max-h-[780px] space-y-2.5 overflow-y-auto pr-1 lg:col-span-4">
          {filteredCves.map((cve) => {
            const active = cve.cve_id === activeCve?.cve_id;
            return (
              <button
                key={cve.cve_id}
                type="button"
                onClick={() => onSelectCveId(cve.cve_id)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  active
                    ? "border-[#991B1B] bg-white ring-1 ring-[#991B1B]"
                    : "border-[#E5E2DA] bg-white hover:border-[#C7C2B6]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#991B1B]">
                    {cve.cve_id}
                  </span>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${SEVERITY_STYLES[cve.severidad]}`}
                  >
                    {cve.severidad}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold leading-snug text-[#111827]">
                  {cve.titulo}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5 font-mono text-[10px] text-[#6B7280]">
                  <span className="rounded bg-[#F3F1EB] px-1.5 py-0.5">
                    {cve.categoria}
                  </span>
                  <span className="rounded bg-[#F3F1EB] px-1.5 py-0.5">
                    {cve.ley_id}
                  </span>
                </div>
              </button>
            );
          })}
        </aside>

        {activeCve && (
          <section className="space-y-5 lg:col-span-8">
            <div className="rounded-xl border border-[#E5E2DA] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-[#991B1B] px-2.5 py-1 font-mono text-xs font-bold text-white">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    {activeCve.cve_id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold uppercase ${SEVERITY_STYLES[activeCve.severidad]}`}
                  >
                    Severidad: {activeCve.severidad}
                  </span>
                  <span className="rounded-full border border-[#065F46]/25 bg-[#065F46]/10 px-2.5 py-0.5 font-mono text-xs font-medium text-[#065F46]">
                    Estado: {activeCve.estado}
                  </span>
                  <span className="rounded-full border border-slate-300 bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-900">
                    Legal CVSS{" "}
                    {computeLegalCvss(
                      activeCve.severidad,
                      activeCve.categoria,
                      activeCve.ley_id === "cross_law",
                    ).toFixed(1)}{" "}
                    / 10
                  </span>
                </div>

                {activeCve.markdown_report && (
                  <div className="flex flex-wrap gap-1.5">
                    <a
                      href={`https://live.lean-lang.org/#code=${encodeURIComponent(
                        `-- ${activeCve.cve_id}: ${activeCve.titulo}\n-- Módulo: ${activeCve.archivo_lean} · Teorema: ${activeCve.teorema_lean}\n${activeCve.lean_proof_excerpt.code}`,
                      )}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-900 hover:bg-indigo-100"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Lean 4 Web</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyMarkdown}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] px-2.5 py-1 text-xs font-medium text-[#111827] hover:border-[#9CA3AF]"
                    >
                      {copiedMd ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#065F46]" />
                          <span>Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copiar .md</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadMarkdown}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0F172A] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#1E293B]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Exportar .md</span>
                    </button>
                  </div>
                )}
              </div>

              <h2 className="mt-3 text-xl font-bold text-[#111827]">
                {activeCve.titulo}
              </h2>
              <p className="mt-1 text-xs text-[#6B7280]">
                {activeCve.norma_oficial} · Detectado el {activeCve.fecha_deteccion}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {activeCve.articulos_afectados.map((art) => (
                  <span
                    key={art}
                    className="rounded border border-[#E5E2DA] bg-[#F8F7F4] px-2.5 py-1 font-mono text-xs text-[#111827]"
                  >
                    {art}
                  </span>
                ))}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-4">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#6B7280]">
                    Invariante Violado
                  </p>
                  <p className="mt-1 text-xs font-medium leading-relaxed text-[#111827]">
                    {activeCve.invariante_violado}
                  </p>
                </div>

                <div className="rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
                  <p className="font-mono text-[11px] font-semibold uppercase text-[#065F46]">
                    Recomendación Legislativa
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-950">
                    {activeCve.recomendacion_legislativa}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#374151]">
                {activeCve.descripcion}
              </p>

              <div className="mt-5 overflow-x-auto rounded-lg border border-[#E5E2DA]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E5E2DA] bg-[#F8F7F4] text-[#6B7280]">
                    <tr>
                      <th className="px-3 py-2">Parámetro del Contraejemplo</th>
                      <th className="px-3 py-2">Valor Verificado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0EDE6] font-mono">
                    {Object.entries(activeCve.contraejemplo).map(([key, val]) => (
                      <tr key={key}>
                        <td className="px-3 py-1.5 text-[#374151]">{key}</td>
                        <td className="px-3 py-1.5 font-semibold text-[#111827]">
                          {String(val)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <InteractiveSimulators activeCveId={activeCve.cve_id} />

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#E5E2DA] bg-white px-4 py-2.5 text-xs">
                <span className="font-semibold text-[#111827]">
                  Teorema Lean 4:{" "}
                  <code className="font-mono text-[#065F46]">
                    {activeCve.teorema_lean}
                  </code>
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[#4B5563]">
                  <Terminal className="h-3.5 w-3.5" />
                  <code>{activeCve.comando_verificacion}</code>
                </span>
              </div>

              <LeanCodeBlock
                code={activeCve.lean_proof_excerpt.code}
                filePath={activeCve.lean_proof_excerpt.file}
                startLineOffset={activeCve.lean_proof_excerpt.start_line}
                highlightStart={activeCve.lean_proof_excerpt.start_line}
                highlightEnd={activeCve.lean_proof_excerpt.end_line}
                maxHeightClass="max-h-[360px]"
              />
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
