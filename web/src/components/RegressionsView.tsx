import { useState } from "react";
import { Check, Copy, Download, GitCompareArrows } from "lucide-react";
import type { AmendmentBundleEntry } from "../types/lexverify";

interface RegressionsViewProps {
  amendments: AmendmentBundleEntry[];
}

export function RegressionsView({ amendments }: RegressionsViewProps) {
  const [selectedId, setSelectedId] = useState<string>(
    amendments[0]?.proposal.amendment_id ?? "",
  );
  const [copied, setCopied] = useState(false);

  const active =
    amendments.find((a) => a.proposal.amendment_id === selectedId) ?? amendments[0];

  const handleCopy = async () => {
    if (!active?.report_markdown) return;
    try {
      await navigator.clipboard.writeText(active.report_markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };

  const handleDownload = () => {
    if (!active?.report_markdown) return;
    const blob = new Blob([active.report_markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${active.proposal.amendment_id}.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2DA] bg-white p-4 shadow-xs">
        <div>
          <h1 className="text-lg font-bold text-[#111827]">
            Regresiones por Modificatorias Legislativas (CI Gate)
          </h1>
          <p className="text-xs text-[#6B7280]">
            Simulaciones reales contra <code className="font-mono">lake build</code> en
            entorno aislado para detectar qué teoremas rompe un proyecto de ley o D.L.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {amendments.map((item) => {
            const isSelected = item.proposal.amendment_id === active?.proposal.amendment_id;
            return (
              <button
                key={item.proposal.amendment_id}
                type="button"
                onClick={() => setSelectedId(item.proposal.amendment_id)}
                className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition ${
                  isSelected
                    ? "border-[#991B1B] bg-[#991B1B] text-white"
                    : "border-[#E5E2DA] bg-[#F8F7F4] text-[#374151] hover:border-[#991B1B]/40"
                }`}
              >
                {item.proposal.amendment_id}
              </button>
            );
          })}
        </div>
      </div>

      {active && (
        <div className="space-y-5">
          <section className="rounded-xl border border-[#E5E2DA] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <GitCompareArrows className="h-4 w-4 text-[#991B1B]" />
                  <span className="font-mono text-xs font-bold text-[#991B1B]">
                    {active.proposal.amendment_id}
                  </span>
                  <span className="rounded bg-[#F3F1EB] px-2 py-0.5 font-mono text-[11px] text-[#374151]">
                    {active.proposal.audit_module}
                  </span>
                </div>
                <h2 className="mt-2 text-lg font-bold text-[#111827]">
                  {active.proposal.norma_propuesta}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-[#4B5563]">
                  {active.proposal.descripcion}
                </p>
              </div>

              {active.report_markdown && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] px-3 py-1.5 text-xs font-medium text-[#111827] hover:border-[#9CA3AF]"
                  >
                    {copied ? (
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
                    onClick={handleDownload}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#1E293B]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Descargar .md</span>
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              {active.proposal.patches.map((patch) => (
                <div
                  key={`${patch.article_numero}-${patch.inciso_id ?? "art"}`}
                  className="space-y-2 rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-4 text-xs"
                >
                  <p className="font-mono font-semibold text-[#111827]">
                    Art. {patch.article_numero}
                    {patch.inciso_id ? ` (inc. ${patch.inciso_id})` : ""}
                  </p>
                  <p className="rounded bg-red-50 px-2.5 py-1.5 text-red-950">
                    <span className="font-mono font-bold">- </span>
                    {patch.texto_anterior}
                  </p>
                  <p className="rounded bg-emerald-50 px-2.5 py-1.5 text-emerald-950">
                    <span className="font-mono font-bold">+ </span>
                    {patch.texto_nuevo}
                  </p>
                </div>
              ))}

              <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-4 text-slate-100">
                {active.proposal.patches.map((patch) => (
                  <pre
                    key={patch.lean_file}
                    className="overflow-x-auto font-mono text-xs leading-5"
                  >
                    <span className="text-slate-400">--- {patch.lean_file}</span>
                    {"\n"}
                    <span className="text-red-400">
                      - {patch.lean_target_snippet.replace(/\n/g, "\n- ")}
                    </span>
                    {"\n"}
                    <span className="text-emerald-400">
                      + {patch.lean_replacement_snippet.replace(/\n/g, "\n+ ")}
                    </span>
                  </pre>
                ))}
              </div>
            </div>
          </section>

          {active.report_markdown && (
            <section className="rounded-xl border border-[#1E293B] bg-[#0F172A] p-5 text-slate-100 shadow-xs">
              <p className="mb-3 font-mono text-xs font-semibold text-amber-300">
                Salida Completa del Reporte de Regresión ({active.proposal.amendment_id}.md)
              </p>
              <pre className="max-h-[460px] overflow-auto whitespace-pre-wrap font-mono text-xs leading-5 text-slate-200">
                {active.report_markdown}
              </pre>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
