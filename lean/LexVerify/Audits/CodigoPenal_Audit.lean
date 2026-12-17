import LexVerify.Laws.CodigoPenal_635

namespace LexVerify.Audits.CodigoPenal

open LexVerify.Laws.CodigoPenal_635

-- ============================================================================
-- Invariantes Positivos Verificados (Código Penal Arts. 80°, 83°, 84°)
-- ============================================================================

/-- El plazo ordinario de prescripción nunca supera los 20 años (240 meses) para pena temporal. -/
theorem ordinaria_nunca_excede_240_meses (penaMaximaAnios : Nat) :
    prescripcionOrdinariaMesesArt80 penaMaximaAnios ≤ 240 := by
  unfold prescripcionOrdinariaMesesArt80 topeOrdinarioMesesArt80
  omega

/-- La prescripción extraordinaria (1.5x) nunca excede 30 años (360 meses). -/
theorem extraordinaria_acotada_360_meses (penaMaximaAnios : Nat) :
    prescripcionExtraordinariaMesesArt83 penaMaximaAnios ≤ 360 := by
  unfold prescripcionExtraordinariaMesesArt83 prescripcionOrdinariaMesesArt80 topeOrdinarioMesesArt80
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0015: Extinción anticipada por tope de suspensión de 1 año (Ley N.° 31751,
mod. Art. 84° CP).
Para un delito con pena máxima de 2 años (24 meses):
- Prescripción ordinaria (Art. 80°): 24 meses (2 años).
- Prescripción extraordinaria (Art. 83°): 36 meses (3 años).
- Tope único de suspensión (Ley N.° 31751): +12 meses (1 año), aunque el proceso demore 24 meses.
El techo máximo absoluto de persecución es 48 meses (4 años), por debajo de una duración
procesal de 60 meses (5 años), forzando la prescripción automática de la acción penal.
-/
theorem cve_cp_art84_tope_suspension_ley31751 :
    prescripcionOrdinariaMesesArt80 2 = 24 ∧
    prescripcionExtraordinariaMesesArt83 2 = 36 ∧
    techoTotalConSuspensionMesesArt84 2 24 = 48 ∧
    techoTotalConSuspensionMesesArt84 2 24 < 60 := by
  decide

end LexVerify.Audits.CodigoPenal
