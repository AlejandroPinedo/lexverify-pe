import LexVerify.Laws.BCRP_26123

namespace LexVerify.Audits.BCRP

open LexVerify.Laws.BCRP_26123

-- ============================================================================
-- Invariantes Positivos Verificados (Decreto Ley N.° 26123)
-- ============================================================================

/-- Toda compra secundaria anual autorizada respeta el tope del 5% de la base monetaria. -/
theorem compra_anual_acotada_5pct (baseMonetaria compra : Nat)
    (h : compraAnualPermitidaArt61 baseMonetaria compra = true) :
    100 * compra ≤ 5 * baseMonetaria := by
  unfold compraAnualPermitidaArt61 topeAnualCompraTesoroPctArt61 at h
  exact of_decide_eq_true h

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0030: Acumulación plurianual sin tope de stock en el Art. 61° del D.L. N.° 26123
(Ley Orgánica del BCRP).
Aunque cada año respeta individualmente el límite de flujo del 5% (`500` sobre base `10,000`),
cinco años consecutivos acumulan `2,500` (`25%` de la base monetaria inicial) por ausencia de un
límite consolidado de stock.
-/
theorem cve_bcrp_art61_art77_efecto_compuesto_base_monetaria :
    prohibeFinanciamientoDirectoArt77 = true ∧
    compraAnualPermitidaArt61 10000 500 = true ∧
    stockAcumuladoAnios 500 5 = 2500 ∧
    4 * stockAcumuladoAnios 500 5 = 10000 := by
  decide

end LexVerify.Audits.BCRP
