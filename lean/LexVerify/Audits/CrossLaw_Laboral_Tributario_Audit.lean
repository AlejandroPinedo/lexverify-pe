import LexVerify.Laws.IGV_NRUS
import LexVerify.Laws.EsSalud_26790
import LexVerify.Laws.MYPE_013_2013
import LexVerify.Laws.CAS_1057
import LexVerify.Laws.CTS_Gratificaciones

namespace LexVerify.Audits.CrossLawLaboralTributario

open LexVerify.Core
open LexVerify.Laws.IGV_NRUS
open LexVerify.Laws.EsSalud_26790
open LexVerify.Laws.MYPE_013_2013
open LexVerify.Laws.CAS_1057

-- ============================================================================
-- Teoremas Universales Cross-Law (∀) — Trampa de Formalización y Brecha Laboral
-- ============================================================================

/--
Para TODA remuneración positiva estrictamente inferior a la mitad de la RMV (`2 * rem < 113000`),
la tasa efectiva de aporte a EsSalud (Art. 6° Ley N.° 26790) excede estrictamente el 18%,
más del doble de la tasa nominal del 9%.
-/
theorem trampa_part_time_tasa_efectiva_essalud_universal (rem : Nat)
    (h1 : 0 < rem) (h2 : 2 * rem < 113000) :
    100 * aporteMensualEsSaludCentimosArt6 rem 113000 > 18 * rem := by
  unfold aporteMensualEsSaludCentimosArt6 tasaAporteEsSaludPctArt6
  dsimp only [MontoCentimos]
  have hMax : max rem 113000 = 113000 := Nat.max_eq_right (by omega)
  rw [hMax]
  omega

/--
Para TODO servidor público con remuneración mensual ≥ S/ 4,000.00 (400,000 céntimos),
la brecha anual frente a beneficios equivalentes del régimen privado es al menos de 20 veces.
-/
theorem brecha_cas_privado_al_menos_20x_universal (rem : Nat)
    (h : 400000 ≤ rem) :
    20 * beneficiosAnualesCASCentimos ≤ beneficiosAnualesPrivadoRefCentimos rem := by
  unfold beneficiosAnualesCASCentimos aguinaldoFijoSemestralCentimos
    beneficiosAnualesPrivadoRefCentimos
  dsimp only [MontoCentimos] at *
  omega

-- ============================================================================
-- Legal CVE Sistémico Cross-Law (Trampa Múltiple de Formalización MYPE)
-- ============================================================================

/--
LEGAL-CVE-2026-0035: Trampa sistémica de formalización MYPE al cruzar simultáneamente
tres regímenes peruanos (D.L. 937 + D.S. 055-99-EF, Ley 26790 EsSalud y D.S. 013-2013-PRODUCE):
1. Salir del Nuevo RUS por S/ 1.00 (`S/ 8,000 → S/ 8,001`) multiplica `> 28x` la obligación bruta.
2. Contratar part-time por `S/ 500.00` impone una tasa efectiva EsSalud `> 20%` sobre el salario real.
3. Cruzar 150 UIT de ventas duplica inmediatamente (`2x`) la indemnización por despido (`10 → 20` días/año).
-/
theorem cve_crosslaw_trampa_formalizacion_mype_2026 :
    obligacionMensualBrutaCentimos 800100 > 28 * obligacionMensualBrutaCentimos 800000 ∧
    100 * aporteMensualEsSaludCentimosArt6 50000 113000 > 20 * 50000 ∧
    indemnizacionDiariaPorAnio .pequenaEmpresa = 2 * indemnizacionDiariaPorAnio .microempresa := by
  decide

end LexVerify.Audits.CrossLawLaboralTributario
