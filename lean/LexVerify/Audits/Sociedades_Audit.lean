import LexVerify.Laws.Sociedades_26887

namespace LexVerify.Audits.Sociedades

open LexVerify.Core
open LexVerify.Laws.Sociedades_26887

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 26887)
-- ============================================================================

/-- Toda causal de disolución por pérdidas (< 1/3) implica reducción obligatoria (< 1/2). -/
theorem disolucion_implica_reduccion_obligatoria (capital patrimonioNeto : Nat)
    (h : causalDisolucionPorPerdidasArt407 capital patrimonioNeto = true) :
    requiereReduccionObligatoriaArt220 capital patrimonioNeto = true := by
  unfold causalDisolucionPorPerdidasArt407 at h
  unfold requiereReduccionObligatoriaArt220
  dsimp only [MontoCentimos] at *
  have hc : 3 * patrimonioNeto < capital := of_decide_eq_true h
  exact decide_eq_true (by omega)

/-- La detracción anual de reserva legal nunca supera el 10% de la utilidad neta. -/
theorem reserva_legal_anual_no_excede_10pct (utilidad capital reservaActual : Nat) :
    10 * reservaLegalAnualCentimosArt229 utilidad capital reservaActual ≤ utilidad := by
  unfold reservaLegalAnualCentimosArt229
  dsimp only [MontoCentimos]
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0026: Acantilado de disolución societaria en el tercio del capital
(Ley N.° 26887, Arts. 220° y 407°).
Para una sociedad con capital pagado de S/ 300,000.00 (30,000,000 céntimos):
- Patrimonio neto = S/ 100,000.00 (1/3 exacto) → reducción obligatoria (`true`), sin disolución (`false`).
- Patrimonio neto = S/ 99,999.00 (-S/ 1.00) → activa automáticamente causal de disolución (`true`).
-/
theorem cve_lgs_art220_art407_acantilado_tercio_capital :
    requiereReduccionObligatoriaArt220 30000000 10000000 = true ∧
    causalDisolucionPorPerdidasArt407 30000000 10000000 = false ∧
    causalDisolucionPorPerdidasArt407 30000000 9999900 = true := by
  decide

end LexVerify.Audits.Sociedades
