import LexVerify.Laws.CTS_Gratificaciones

namespace LexVerify.Audits.CTS_Gratificaciones

open LexVerify.Core
open LexVerify.Laws.CTS_Gratificaciones

-- ============================================================================
-- Invariantes Positivos Verificados (CTS y Gratificaciones)
-- ============================================================================

/-- Cualquier trabajador con promedio diario inferior a 240 minutos (4h) recibe 0 CTS. -/
theorem cts_bajo_240_min_es_cero (remuneracion : MontoCentimos) (mins meses : Nat)
    (h : mins < 240) :
    depositoCTSSemestralCentimos remuneracion mins meses = 0 := by
  unfold depositoCTSSemestralCentimos tieneDerechoCTSArt4 jornadaMinimaCTSMinutos
  have hFalse : decide (240 ≤ mins) = false := decide_eq_false (by omega)
  simp [hFalse]

/-- Toda fracción inferior a 30 días calendario en el mes genera 0 gratificación computable. -/
theorem gratificacion_incompleta_es_cero (remuneracion : MontoCentimos) (dias : Nat)
    (h : dias < 30) :
    gratificacionSextoCentimosArt6 remuneracion dias = 0 := by
  unfold gratificacionSextoCentimosArt6 mesesComputablesEnMesCalendarioArt6
  have hNot : ¬ (30 ≤ dias) := by omega
  simp [hNot]

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0016: Acantilado todo-o-nada en beneficios sociales por 1 minuto de jornada (CTS,
D.S. N.° 001-97-TR Art. 4°) o 1 día calendario (Gratificaciones, Ley N.° 27735 Art. 6°).
Con remuneración mensual computable de S/ 3,000.00 (300,000 céntimos):
- 239 min/día (3h 59m) → S/ 0.00 de CTS semestral; 240 min/día (4h 00m) → S/ 1,500.00.
- 29 días laborados en el mes → S/ 0.00 de sexto de gratificación; 30 días → S/ 500.00.
-/
theorem cve_cts_gratificaciones_acantilado_parcial :
    depositoCTSSemestralCentimos 300000 239 6 = 0 ∧
    depositoCTSSemestralCentimos 300000 240 6 = 150000 ∧
    gratificacionSextoCentimosArt6 300000 29 = 0 ∧
    gratificacionSextoCentimosArt6 300000 30 = 50000 := by
  decide

end LexVerify.Audits.CTS_Gratificaciones
