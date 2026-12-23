import LexVerify.Laws.ResponsabilidadFiscal_1276

namespace LexVerify.Audits.ResponsabilidadFiscal

open LexVerify.Laws.ResponsabilidadFiscal_1276

-- ============================================================================
-- Invariantes Positivos Verificados (D.L. N.° 1276)
-- ============================================================================

/-- Cumplir la regla de deuda pública garantiza que esta no supere el 30% del PBI. -/
theorem deuda_cumplida_acotada_30pct (pbi deuda : Nat)
    (h : cumpleReglaDeudaArt6 pbi deuda = true) :
    100 * deuda ≤ 30 * pbi := by
  unfold cumpleReglaDeudaArt6 techoDeudaPctPBIArt6 at h
  exact (of_decide_eq_true h).2

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0029: Inconsistencia dinámica entre la regla de déficit anual (≤ 1% del PBI)
y el techo de deuda pública (≤ 30% del PBI) en el Art. 6° del D.L. N.° 1276.
Con PBI = 1,000, deuda = 300 (30.0% exacto) y déficit anual = 10 (1.0% permitido):
- Ambas reglas se cumplen de manera aislada (`cumpleReglaDeudaArt6 = true`,
  `cumpleReglaDeficitArt6 = true`).
- Al cierre del ejercicio, la deuda acumulada (`300 + 10 = 310`, 31.0%) viola la regla de deuda.
-/
theorem cve_dl1276_art6_deriva_deuda_con_deficit_1pct :
    cumpleReglaDeudaArt6 1000 300 = true ∧
    cumpleReglaDeficitArt6 1000 10 = true ∧
    cumpleReglaDeudaArt6 1000 (300 + 10) = false := by
  decide

end LexVerify.Audits.ResponsabilidadFiscal
