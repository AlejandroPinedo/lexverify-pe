import LexVerify.Laws.Transparencia_27806

namespace LexVerify.Audits.Transparencia

open LexVerify.Laws.Transparencia_27806

-- ============================================================================
-- Invariantes Positivos Verificados (TUO Ley N.° 27806)
-- ============================================================================

/-- Sin prórroga excepcional, la entrega de información vence exactamente a los 10 días hábiles. -/
theorem entrega_sin_prorroga_es_10_dias :
    plazoEfectivoEntregaHabiles false 0 = 10 ∧
    plazoAvisoProrrogaHabiles = 2 := by
  decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0023: Prórroga sin techo numérico uniforme en el Art. 11° del TUO
de la Ley de Transparencia (D.S. N.° 021-2019-JUS).
Aunque el plazo ordinario de entrega es 10 días hábiles (con aviso de prórroga dentro de 2 días)
y la apelación TTAIP es 15 días hábiles, la falta de un límite legal uniforme permite prórrogas
de 90 días hábiles (100 días efectivos > 30 días hábiles), postergando la tutela efectiva.
-/
theorem cve_transparencia_art11_prorroga_sin_techo :
    plazoEfectivoEntregaHabiles false 0 = 10 ∧
    plazoEfectivoEntregaHabiles true 90 = 100 ∧
    plazoEfectivoEntregaHabiles true 90 > 30 := by
  decide

end LexVerify.Audits.Transparencia
