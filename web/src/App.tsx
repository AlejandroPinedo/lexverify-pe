import { useEffect, useMemo, useState } from "react";
import { CatalogView } from "./components/CatalogView";
import { CitizenCalculatorsView } from "./components/CitizenCalculatorsView";
import { CveExplorerView } from "./components/CveExplorerView";
import { Navbar, type AppTab } from "./components/Navbar";
import { RegressionsView } from "./components/RegressionsView";
import { SideBySideViewer } from "./components/SideBySideViewer";
import type { LawBundleEntry, LexVerifyBundle } from "./types/lexverify";

export function App() {
  const [indexBundle, setIndexBundle] = useState<LexVerifyBundle | null>(null);
  const [loadedLaws, setLoadedLaws] = useState<Record<string, LawBundleEntry>>({});
  const [loadingLawId, setLoadingLawId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AppTab>("catalog");
  const [selectedLawId, setSelectedLawId] = useState<string>("lpag_27444");
  const [selectedCveId, setSelectedCveId] = useState<string>("LEGAL-CVE-2026-0001");
  const [cveLawFilter, setCveLawFilter] = useState<string>("all");

  useEffect(() => {
    let cancelled = false;
    const base = import.meta.env.BASE_URL;
    fetch(`${base}data/index.json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} al cargar data/index.json`);
        }
        return res.json() as Promise<LexVerifyBundle>;
      })
      .then((data) => {
        if (cancelled) return;
        setIndexBundle(data);
        if (data.laws.length > 0) {
          setSelectedLawId((prev) =>
            data.laws.some((l) => l.id === prev) ? prev : data.laws[0].id,
          );
        }
        if (data.cves.length > 0) {
          setSelectedCveId((prev) =>
            data.cves.some((c) => c.cve_id === prev) ? prev : data.cves[0].cve_id,
          );
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!indexBundle || activeTab !== "viewer" || !selectedLawId) return;
    if (loadedLaws[selectedLawId]) return;

    const summaryEntry = indexBundle.laws.find((l) => l.id === selectedLawId);
    if (summaryEntry && summaryEntry.lean_files.length > 0) return;

    let cancelled = false;
    setLoadingLawId(selectedLawId);
    const base = import.meta.env.BASE_URL;
    fetch(`${base}data/laws/${selectedLawId}.json`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status} al cargar norma ${selectedLawId}`);
        }
        return res.json() as Promise<LawBundleEntry>;
      })
      .then((lawData) => {
        if (cancelled) return;
        setLoadedLaws((prev) => ({ ...prev, [selectedLawId]: lawData }));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setLoadError(err instanceof Error ? err.message : String(err));
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingLawId((curr) => (curr === selectedLawId ? null : curr));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, indexBundle, loadedLaws, selectedLawId]);

  const mergedLaws = useMemo(() => {
    if (!indexBundle) return [];
    return indexBundle.laws.map((law) => loadedLaws[law.id] ?? law);
  }, [indexBundle, loadedLaws]);

  const mergedBundle = useMemo(() => {
    if (!indexBundle) return null;
    return {
      ...indexBundle,
      laws: mergedLaws,
    };
  }, [indexBundle, mergedLaws]);

  const handleInspectLaw = (lawId: string) => {
    setSelectedLawId(lawId);
    setActiveTab("viewer");
  };

  const handleOpenCveByLaw = (lawId: string) => {
    setCveLawFilter(lawId);
    const firstMatch = indexBundle?.cves.find((c) => c.ley_id === lawId);
    if (firstMatch) {
      setSelectedCveId(firstMatch.cve_id);
    }
    setActiveTab("cves");
  };

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] p-6 text-center text-[#111827]">
        <div className="max-w-md rounded-xl border border-[#991B1B]/30 bg-white p-6 shadow-xs">
          <h1 className="text-base font-bold text-[#991B1B]">
            Error al cargar datos de LexVerify-PE
          </h1>
          <p className="mt-2 font-mono text-xs text-[#6B7280]">{loadError}</p>
        </div>
      </div>
    );
  }

  if (!mergedBundle) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4] p-6 text-center text-[#111827]">
        <div className="rounded-xl border border-[#E5E2DA] bg-white px-6 py-5 shadow-xs">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#6B7280]">
            Cargando corpus jurídico y pruebas Lean 4...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111827]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        toolchain={mergedBundle.summary.lean_toolchain}
        sorryCount={mergedBundle.summary.sorry_count}
        cveCount={mergedBundle.summary.total_cves}
        amendmentCount={mergedBundle.amendments.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === "catalog" && (
          <CatalogView
            bundle={mergedBundle}
            onInspectLaw={handleInspectLaw}
            onOpenCveByLaw={handleOpenCveByLaw}
          />
        )}

        {activeTab === "viewer" && (
          <SideBySideViewer
            laws={mergedLaws}
            selectedLawId={selectedLawId}
            onSelectLawId={setSelectedLawId}
            loadingLaw={loadingLawId === selectedLawId}
          />
        )}

        {activeTab === "cves" && (
          <CveExplorerView
            cves={mergedBundle.cves}
            laws={mergedLaws}
            selectedCveId={selectedCveId}
            onSelectCveId={setSelectedCveId}
            lawFilter={cveLawFilter}
            onChangeLawFilter={setCveLawFilter}
          />
        )}

        {activeTab === "regressions" && (
          <RegressionsView amendments={mergedBundle.amendments} />
        )}

        {activeTab === "calculators" && <CitizenCalculatorsView />}
      </main>

      <footer className="mt-10 border-t border-[#E5E2DA] bg-white/70 py-5 text-center text-xs text-[#6B7280]">
        LexVerify-PE · Motor Lean 4 ({mergedBundle.summary.lean_toolchain}) · Cero alucinaciones
        normativas ·{" "}
        <span className="font-mono">
          {mergedBundle.summary.total_theorems} teoremas verificados
        </span>
      </footer>
    </div>
  );
}

export default App;
