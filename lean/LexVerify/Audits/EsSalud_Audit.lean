import LexVerify.Laws.EsSalud_26790

namespace LexVerify.Audits.EsSalud

open LexVerify.Core
open LexVerify.Laws.EsSalud_26790

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 26790)
-- ============================================================================

/-- Los primeros 20 días anuales de incapacidad temporal corresponden al empleador (Art. 12°). -/
theorem primeros_20_dias_a_cargo_empleador (d : Nat) (h : d ≤ 20) :
    pagaEsSaludDiaArt12 d = false := by
  unfold pagaEsSaludDiaArt12 diasCargoEmpleadorArt12
  exact decide_eq_false (by omega)

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0031: Tasa efectiva superior al 20% en EsSalud para jornadas parciales por piso
de RMV (Ley N.° 26790, Art. 6°).
Para un trabajador part-time con remuneración de S/ 500.00 (50,000 céntimos) y RMV de S/ 1,130.00
(113,000 céntimos), el aporte mensual de S/ 101.70 (10,170 céntimos) excede el 20% de su salario
real frente a la tasa nominal del 9%.
-/
theorem cve_essalud_art6_tasa_efectiva_part_time_sobre_rmv :
    aporteMensualEsSaludCentimosArt6 50000 113000 = 10170 ∧
    100 * aporteMensualEsSaludCentimosArt6 50000 113000 > 20 * 50000 := by
  decide

end LexVerify.Audits.EsSalud
