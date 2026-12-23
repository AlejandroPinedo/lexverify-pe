import LexVerify.Laws.ProcesalConstitucional_31307

namespace LexVerify.Audits.ProcesalConstitucional

open LexVerify.Laws.ProcesalConstitucional_31307

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 31307)
-- ============================================================================

/-- El amparo ordinario se mantiene vigente hasta el día hábil 60 inclusive (Art. 45°). -/
theorem amparo_general_vigente_hasta_dia_60 (d : Nat) (h : d ≤ 60) :
    amparoVigenteEnDiaArt45 false d = true := by
  unfold amparoVigenteEnDiaArt45 plazoAmparoGeneralHabilesArt45
  exact decide_eq_true (by simpa using h)

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0034: Asimetría temporal del doble (60 vs 30 días hábiles) en el plazo de
interposición de la demanda de amparo (Ley N.° 31307, Art. 45°).
En el día hábil 31:
- Un amparo contra resolución judicial o laudo arbitral ya prescribió (`false`).
- Un amparo ordinario contra acto administrativo sigue vigente (`true`).
-/
theorem cve_ncpc_art45_asimetria_plazo_amparo_60_vs_30 :
    amparoVigenteEnDiaArt45 true 31 = false ∧
    amparoVigenteEnDiaArt45 false 31 = true ∧
    plazoAmparoGeneralHabilesArt45 = 2 * plazoAmparoJudicialHabilesArt45 := by
  decide

end LexVerify.Audits.ProcesalConstitucional
