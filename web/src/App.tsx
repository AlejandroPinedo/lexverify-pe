import { useState } from "react";
import bundleJson from "./data/lexverify-bundle.json";
import { CatalogView } from "./components/CatalogView";
import { CveExplorerView } from "./components/CveExplorerView";
import { Navbar, type AppTab } from "./components/Navbar";
import { RegressionsView } from "./components/RegressionsView";
import { SideBySideViewer } from "./components/SideBySideViewer";
import type { LexVerifyBundle } from "./types/lexverify";

const bundle = bundleJson as unknown as LexVerifyBundle;

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("catalog");
  const [selectedLawId, setSelectedLawId] = useState<string>(
    bundle.laws[0]?.id ?? "lpag_27444",
  );
  const [selectedCveId, setSelectedCveId] = useState<string>(
    bundle.cves[0]?.cve_id ?? "LEGAL-CVE-2026-0001",
  );
  const [cveLawFilter, setCveLawFilter] = useState<string>("all");

  const handleInspectLaw = (lawId: string) => {
    setSelectedLawId(lawId);
    setActiveTab("viewer");
  };

  const handleOpenCveByLaw = (lawId: string) => {
    setCveLawFilter(lawId);
    const firstMatch = bundle.cves.find((c) => c.ley_id === lawId);
    if (firstMatch) {
      setSelectedCveId(firstMatch.cve_id);
    }
    setActiveTab("cves");
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111827]">
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        toolchain={bundle.summary.lean_toolchain}
        sorryCount={bundle.summary.sorry_count}
        cveCount={bundle.summary.total_cves}
        amendmentCount={bundle.amendments.length}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === "catalog" && (
          <CatalogView
            bundle={bundle}
            onInspectLaw={handleInspectLaw}
            onOpenCveByLaw={handleOpenCveByLaw}
          />
        )}

        {activeTab === "viewer" && (
          <SideBySideViewer
            laws={bundle.laws}
            selectedLawId={selectedLawId}
            onSelectLawId={setSelectedLawId}
          />
        )}

        {activeTab === "cves" && (
          <CveExplorerView
            cves={bundle.cves}
            laws={bundle.laws}
            selectedCveId={selectedCveId}
            onSelectCveId={setSelectedCveId}
            lawFilter={cveLawFilter}
            onChangeLawFilter={setCveLawFilter}
          />
        )}

        {activeTab === "regressions" && (
          <RegressionsView amendments={bundle.amendments} />
        )}
      </main>

      <footer className="mt-10 border-t border-[#E5E2DA] bg-white/70 py-5 text-center text-xs text-[#6B7280]">
        LexVerify-PE · Motor Lean 4 ({bundle.summary.lean_toolchain}) · Cero alucinaciones
        normativas ·{" "}
        <span className="font-mono">
          {bundle.summary.total_theorems} teoremas verificados
        </span>
      </footer>
    </div>
  );
}

export default App;
