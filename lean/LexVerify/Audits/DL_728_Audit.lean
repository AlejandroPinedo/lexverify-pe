import LexVerify.Laws.DL_728

namespace LexVerify.Audits.DL_728

open LexVerify.Core
open LexVerify.Laws.DL_728

-- ============================================================================
-- Invariantes Positivos Verificados (TUO D.L. N.° 728 - D.S. N.° 003-97-TR)
-- ============================================================================

/-- Jerarquía estricta del período de prueba: ordinario (3) < confianza (6) < dirección (12). -/
theorem periodo_prueba_orden_estricto :
    periodoPruebaMeses .ordinario < periodoPruebaMeses .calificadoConfianza ∧
    periodoPruebaMeses .calificadoConfianza < periodoPruebaMeses .direccion := by
  decide

/-- Durante el período de prueba no corresponde indemnización por despido arbitrario (Art. 38°). -/
theorem sin_indemnizacion_en_prueba (remMes meses : Nat) :
    indemnizacionDespidoArbitrario remMes meses false = 0 := by
  simp [indemnizacionDespidoArbitrario]

/-- La indemnización por despido arbitrario nunca supera el tope de 12 remuneraciones (Art. 38°). -/
theorem indemnizacion_acotada_12_remuneraciones (remMes meses : Nat) (supero : Bool) :
    indemnizacionDespidoArbitrario remMes meses supero ≤ 12 * remMes := by
  unfold indemnizacionDespidoArbitrario
  dsimp only [MontoCentimos]
  cases supero <;> simp <;> omega

/-- A los 8 años completos (96 meses), la fórmula alcanza exactamente el tope de 12 remuneraciones. -/
theorem indemnizacion_tope_en_8_anios (remMes : Nat) :
    indemnizacionDespidoArbitrario remMes 96 true = 12 * remMes := by
  unfold indemnizacionDespidoArbitrario
  dsimp only [MontoCentimos]
  simp only [Bool.not_true, Bool.false_eq_true, ↓reduceIte]
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0005: Divergencia procesal del Art. 36° (30 días naturales) frente al
cómputo por días hábiles judiciales. Un período de 30 días naturales contiene solo
22 días hábiles semanales (aun sin feriados nacionales), reduciendo en al menos
8 días hábiles el plazo real frente a procedimientos contados en días hábiles.
-/
theorem cve_dl728_art36_divergencia_naturales_vs_habiles :
    diasHabilesEnPeriodo plazoCaducidadNaturales = 22 ∧
    diasHabilesEnPeriodo plazoCaducidadNaturales < 30 := by
  decide

end LexVerify.Audits.DL_728
