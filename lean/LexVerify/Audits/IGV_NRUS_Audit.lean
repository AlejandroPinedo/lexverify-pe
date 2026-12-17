import LexVerify.Laws.IGV_NRUS

namespace LexVerify.Audits.IGV_NRUS

open LexVerify.Core
open LexVerify.Laws.IGV_NRUS

-- ============================================================================
-- Invariantes Positivos Verificados (Nuevo RUS y TUO IGV)
-- ============================================================================

/-- Dentro del Nuevo RUS, la cuota de Categoría 1 (S/ 20) es estrictamente menor que Categoría 2 (S/ 50). -/
theorem nrus_cat1_menor_cat2 (v1 v2 : Nat)
    (h1 : v1 ≤ 500000) (h2 : 500000 < v2) (h3 : v2 ≤ 800000) :
    obligacionMensualBrutaCentimos v1 < obligacionMensualBrutaCentimos v2 := by
  unfold obligacionMensualBrutaCentimos cuotaNuevoRusCentimosArt7
  have hle1 : v1 ≤ 500000 := h1
  have hnot : ¬ (v2 ≤ 500000) := by omega
  have hle2 : v2 ≤ 800000 := h3
  simp [hle1, hnot, hle2]

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0017: Acantilado tributario >28x al superar en S/ 1.00 el tope del Nuevo RUS
(D.L. N.° 937 Art. 7° vs D.S. N.° 055-99-EF Art. 17°).
- Con S/ 8,000.00 de ventas mensuales (800,000 céntimos): cuota única Nuevo RUS = S/ 50.00 (5,000 céntimos).
- Con S/ 8,001.00 (800,100 céntimos): expulsión del Nuevo RUS y débito bruto IGV-IPM del 18%
  = S/ 1,440.18 (144,018 céntimos), multiplicando por más de 28 veces la obligación bruta mensual.
-/
theorem cve_nrus_igv_acantilado_tributario :
    obligacionMensualBrutaCentimos 800000 = 5000 ∧
    obligacionMensualBrutaCentimos 800100 = 144018 ∧
    obligacionMensualBrutaCentimos 800100 > 28 * obligacionMensualBrutaCentimos 800000 := by
  decide

end LexVerify.Audits.IGV_NRUS
