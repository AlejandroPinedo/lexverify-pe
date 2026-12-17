import LexVerify.Laws.Contrataciones_32069

namespace LexVerify.Audits.Contrataciones

open LexVerify.Core
open LexVerify.Laws.Contrataciones_32069

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 32069)
-- ============================================================================

/-- Las penalidades acumuladas nunca exceden el 10% del monto vigente del contrato. -/
theorem penalidad_no_excede_10_pct (monto : Nat) :
    10 * topePenalidadCentimos monto ≤ monto := by
  unfold topePenalidadCentimos
  dsimp only [MontoCentimos]
  omega

/-- Todo contrato menor (≤ 8 UIT) carece de recurso de apelación precontractual (Art. 72°). -/
theorem contrato_menor_sin_apelacion_precontractual (uit monto : Nat)
    (h : monto ≤ 8 * uit) :
    procedeApelacionPrecontractualArt72 uit monto = false := by
  unfold procedeApelacionPrecontractualArt72 esContratoMenorArt34
    multiplosUIT umbralContratoMenorUIT
  dsimp only [MontoCentimos, UITCentimos]
  have hDec : decide (monto ≤ 8 * uit) = true := decide_eq_true h
  simp [hDec]

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0011: Discontinuidad recursiva en el umbral de 8 UIT (Art. 34° vs Art. 72°).
Con UIT 2026 = S/ 5,500.00 (8 UIT = S/ 44,000.00 = 4,400,000 céntimos):
- Un contrato de S/ 44,000.00 es contrato menor y no admite apelación precontractual.
- Un incremento de S/ 1.00 (S/ 44,001.00 = 4,400,100 céntimos) habilita el recurso
  de apelación ante el Tribunal de Contrataciones Públicas.
-/
theorem cve_contrataciones_32069_umbral_8uit_2026 :
    esContratoMenorArt34 uit2026 4400000 = true ∧
    procedeApelacionPrecontractualArt72 uit2026 4400000 = false ∧
    esContratoMenorArt34 uit2026 4400100 = false ∧
    procedeApelacionPrecontractualArt72 uit2026 4400100 = true := by
  decide

end LexVerify.Audits.Contrataciones
