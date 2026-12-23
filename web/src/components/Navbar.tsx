import { BookOpen, Calculator, Columns2, GitCompareArrows, Scale, ShieldAlert } from "lucide-react";

export type AppTab = "catalog" | "viewer" | "cves" | "regressions" | "calculators";

interface NavbarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  toolchain: string;
  sorryCount: number;
  cveCount: number;
  amendmentCount: number;
}

export function Navbar({
  activeTab,
  onSelectTab,
  toolchain,
  sorryCount,
  cveCount,
  amendmentCount,
}: NavbarProps) {
  const navItems: Array<{
    id: AppTab;
    label: string;
    icon: typeof BookOpen;
    badge?: number;
    badgeTone?: "red" | "amber";
  }> = [
    { id: "catalog", label: "Catálogo de Leyes", icon: BookOpen },
    { id: "viewer", label: "Visor Legal ↔ Lean 4", icon: Columns2 },
    {
      id: "cves",
      label: "Legal CVEs",
      icon: ShieldAlert,
      badge: cveCount,
      badgeTone: "red",
    },
    {
      id: "regressions",
      label: "Regresiones CI",
      icon: GitCompareArrows,
      badge: amendmentCount,
      badgeTone: "amber",
    },
    { id: "calculators", label: "Calculadoras", icon: Calculator },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E5E2DA] bg-[#F8F7F4]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectTab("catalog")}
          className="flex items-center gap-3 text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#1E293B] bg-[#0F172A] text-[#F8F7F4]">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-[#111827]">
                LexVerify-PE
              </span>
              <span className="rounded bg-[#065F46]/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#065F46]">
                {toolchain.replace("leanprover/lean4:", "Lean ")} · {sorryCount} sorry
              </span>
            </div>
            <p className="text-xs text-[#6B7280]">
              Verificación Formal de Legislación Peruana
            </p>
          </div>
        </button>

        <nav className="flex flex-wrap items-center gap-1 rounded-lg border border-[#E5E2DA] bg-white p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#0F172A] text-white"
                    : "text-[#4B5563] hover:bg-[#F3F1EB] hover:text-[#111827]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {typeof item.badge === "number" && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                      item.badgeTone === "red"
                        ? active
                          ? "bg-[#991B1B] text-white"
                          : "bg-[#991B1B]/10 text-[#991B1B]"
                        : active
                          ? "bg-amber-600 text-white"
                          : "bg-amber-500/15 text-amber-800"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
