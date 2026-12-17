import { useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  FileCode2,
  GitCompareArrows,
  Search,
  ShieldAlert,
} from "lucide-react";
import type { AmendmentBundleEntry, LawBundleEntry, LexVerifyBundle } from "../types/lexverify";

interface CatalogViewProps {
  bundle: LexVerifyBundle;
  onInspectLaw: (lawId: string) => void;
  onOpenCveByLaw: (lawId: string) => void;
}

export function CatalogView({
  bundle,
  onInspectLaw,
  onOpenCveByLaw,
}: CatalogViewProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "formalizado_auditado" | "ingestado_canonico"
  >("all");
  const [selectedAmendment, setSelectedAmendment] = useState<AmendmentBundleEntry | null>(
    bundle.amendments[0] ?? null,
  );

  const filteredLaws = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bundle.laws.filter((law) => {
      if (statusFilter !== "all" && law.verification_status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        law.canonical.metadata.codigo_oficial.toLowerCase().includes(q) ||
        law.canonical.metadata.titulo.toLowerCase().includes(q) ||
        law.canonical.metadata.entidad_emisora.toLowerCase().includes(q)
      );
    });
  }, [bundle.laws, query, statusFilter]);

  const kpis = [
    {
      label: "Normas Registradas",
      value: bundle.summary.total_laws,
      detail: `${bundle.summary.formalized_laws} formalizadas · ${bundle.summary.auto_ingested_laws} auto-ingestadas`,
    },
    {
      label: "Artículos Canónicos",
      value: bundle.summary.total_articles,
      detail: "100% trazables a fuente oficial",
    },
    {
      label: "Teoremas Lean 4",
      value: bundle.summary.total_theorems,
      detail: `${bundle.summary.sorry_count} sorry en módulos verificados`,
    },
    {
      label: "Legal CVEs Probados",
      value: bundle.summary.total_cves,
      detail: "Con contraejemplo compilable",
      accent: true,
    },
  ];

  const renderStatusBadge = (law: LawBundleEntry) => {
    if (law.verification_status === "formalizado_auditado") {
      return (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#065F46]/25 bg-[#065F46]/10 px-2.5 py-0.5 text-xs font-medium text-[#065F46]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Formalizada y Auditada
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#B45309]/25 bg-[#B45309]/10 px-2.5 py-0.5 text-xs font-medium text-[#B45309]">
        <FileCode2 className="h-3.5 w-3.5" />
        Ingesta Canónica (Lista para Lean)
      </span>
    );
  };

  return (
    <div className="space-y-8">
      <section className="rounded-xl border border-[#E5E2DA] bg-white p-6 shadow-xs">
        <div className="max-w-3xl space-y-2">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#991B1B]">
            Auditoría Formal de Legislación Peruana
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#111827] sm:text-3xl">
            Normas peruanas tratadas como código verificable en Lean 4
          </h1>
          <p className="text-sm leading-relaxed text-[#4B5563]">
            Cada norma se normaliza a esquema canónico JSON con trazabilidad exacta por
            artículo e inciso, se formaliza sin <code className="font-mono">sorry</code>{" "}
            ni <code className="font-mono">Mathlib</code> pesado, y se audita para
            detectar contradicciones, vacíos legales y descalces aritméticos reproducibles.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-4"
            >
              <p className="text-xs font-medium text-[#6B7280]">{kpi.label}</p>
              <p
                className={`mt-1 font-mono text-2xl font-bold ${
                  kpi.accent ? "text-[#991B1B]" : "text-[#111827]"
                }`}
              >
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-[#6B7280]">{kpi.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <h2 className="text-lg font-semibold text-[#111827]">
            Catálogo de Normas Auditadas
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2 text-[#9CA3AF]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar norma o entidad..."
                className="rounded-lg border border-[#E5E2DA] bg-white py-1.5 pr-3 pl-8 text-sm text-[#111827] placeholder:text-[#9CA3AF] focus:border-[#0F172A] focus:outline-none"
              />
            </div>

            <div className="flex rounded-lg border border-[#E5E2DA] bg-white p-0.5 text-xs">
              {(
                [
                  ["all", "Todas"],
                  ["formalizado_auditado", "Formalizadas"],
                  ["ingestado_canonico", "Ingestadas"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    statusFilter === key
                      ? "bg-[#0F172A] text-white"
                      : "text-[#4B5563] hover:text-[#111827]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredLaws.map((law) => {
            const meta = law.canonical.metadata;
            return (
              <article
                key={law.id}
                className="flex flex-col justify-between rounded-xl border border-[#E5E2DA] bg-white p-5 shadow-xs transition hover:border-[#C7C2B6]"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="rounded bg-[#F3F1EB] px-2 py-0.5 font-mono text-xs font-semibold text-[#111827]">
                      {meta.codigo_oficial}
                    </span>
                    {renderStatusBadge(law)}
                  </div>

                  <h3 className="mt-3 text-base font-semibold text-[#111827]">
                    {meta.titulo}
                  </h3>
                  <p className="mt-1 text-xs text-[#6B7280]">
                    {meta.entidad_emisora} · Vigencia base: {meta.fecha_vigencia} · Fuente:{" "}
                    {meta.fuente_oficial}
                  </p>

                  <div className="mt-4 grid grid-cols-4 gap-2 rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3 text-center">
                    <div>
                      <p className="font-mono text-sm font-bold text-[#111827]">
                        {law.stats.articles}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">Artículos</p>
                    </div>
                    <div>
                      <p className="font-mono text-sm font-bold text-[#111827]">
                        {law.stats.incisos}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">Incisos</p>
                    </div>
                    <div>
                      <p className="font-mono text-sm font-bold text-[#065F46]">
                        {law.stats.theorems}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">Teoremas</p>
                    </div>
                    <div>
                      <p
                        className={`font-mono text-sm font-bold ${
                          law.stats.cves > 0 ? "text-[#991B1B]" : "text-[#6B7280]"
                        }`}
                      >
                        {law.stats.cves}
                      </p>
                      <p className="text-[11px] text-[#6B7280]">Legal CVEs</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0EDE6] pt-3">
                  <button
                    type="button"
                    onClick={() => onInspectLaw(law.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#1E293B]"
                  >
                    <span>Abrir Visor Lado a Lado</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>

                  {law.stats.cves > 0 && (
                    <button
                      type="button"
                      onClick={() => onOpenCveByLaw(law.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#991B1B]/30 bg-[#991B1B]/5 px-3 py-1.5 text-xs font-medium text-[#991B1B] transition hover:bg-[#991B1B]/10"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>Ver {law.stats.cves} Legal CVE(s)</span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {bundle.amendments.length > 0 && (
        <section className="rounded-xl border border-[#E5E2DA] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GitCompareArrows className="h-5 w-5 text-[#991B1B]" />
              <div>
                <h2 className="text-base font-semibold text-[#111827]">
                  Detector de Regresiones por Modificatorias (CI Gate)
                </h2>
                <p className="text-xs text-[#6B7280]">
                  Simulaciones ejecutadas en entorno aislado contra{" "}
                  <code className="font-mono">lake build</code> para detectar invariantes
                  rotos antes de promulgar un cambio normativo.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {bundle.amendments.map((item) => {
                const active =
                  selectedAmendment?.proposal.amendment_id === item.proposal.amendment_id;
                return (
                  <button
                    key={item.proposal.amendment_id}
                    type="button"
                    onClick={() => setSelectedAmendment(item)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-medium transition ${
                      active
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

          {selectedAmendment && (
            <div className="mt-4 grid gap-4 lg:grid-cols-2">
              <div className="space-y-3 rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-4">
                <p className="text-sm font-semibold text-[#111827]">
                  {selectedAmendment.proposal.norma_propuesta}
                </p>
                <p className="text-xs leading-relaxed text-[#4B5563]">
                  {selectedAmendment.proposal.descripcion}
                </p>
                {selectedAmendment.proposal.patches.map((patch) => (
                  <div
                    key={`${patch.article_numero}-${patch.inciso_id ?? "art"}`}
                    className="space-y-1.5 rounded border border-[#E5E2DA] bg-white p-3 text-xs"
                  >
                    <p className="font-mono font-semibold text-[#111827]">
                      Art. {patch.article_numero}
                      {patch.inciso_id ? ` (inc. ${patch.inciso_id})` : ""}
                    </p>
                    <p className="rounded bg-red-50 px-2 py-1 text-red-900">
                      <span className="font-mono font-bold">- </span>
                      {patch.texto_anterior}
                    </p>
                    <p className="rounded bg-emerald-50 px-2 py-1 text-emerald-900">
                      <span className="font-mono font-bold">+ </span>
                      {patch.texto_nuevo}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-[#1E293B] bg-[#0F172A] p-4 text-slate-100">
                <p className="font-mono text-xs text-slate-400">
                  Módulo auditado: {selectedAmendment.proposal.audit_module}
                </p>
                <div className="mt-3 space-y-2">
                  {selectedAmendment.proposal.patches.map((patch) => (
                    <pre
                      key={patch.lean_file}
                      className="overflow-x-auto rounded bg-slate-950/70 p-3 font-mono text-xs leading-5"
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
                <p className="mt-3 font-mono text-xs text-amber-300">
                  Ejecución CI:{" "}
                  <code>
                    python -m verifier.regression --proposal ../data/amendments/
                    {selectedAmendment.proposal.amendment_id === "SIM-DL-2026-001"
                      ? "sim_dl_lir_art46_deduccion.json"
                      : "sim_ley_lpag_art218_reconsideracion.json"}{" "}
                    --expect-regression
                  </code>
                </p>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
