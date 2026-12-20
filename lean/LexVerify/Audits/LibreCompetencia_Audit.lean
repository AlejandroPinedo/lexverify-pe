import LexVerify.Laws.LibreCompetencia_1034

namespace LexVerify.Audits.LibreCompetencia

open LexVerify.Core
open LexVerify.Laws.LibreCompetencia_1034

-- ============================================================================
-- Invariantes Positivos Verificados (TUO D.L. N.° 1034)
-- ============================================================================

/-- El tope porcentual para infracciones muy graves nunca supera el 12% de ingresos brutos. -/
theorem tope_muy_grave_no_excede_12_pct (ingresos : Nat) :
    100 * topeIngresosCentimosArt46 ingresos .muyGrave ≤ 12 * ingresos := by
  unfold topeIngresosCentimosArt46 topePorcentualIngresosArt46
  dsimp only [MontoCentimos]
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0025: Intervalo sancionador vacío en infracciones muy graves
(D.S. N.° 030-2019-PCM / TUO D.L. N.° 1034, Art. 46° num. 3).
Con UIT 2026 = S/ 5,500.00 (1,000 UIT = S/ 5,500,000.00 = 550,000,000 céntimos),
una empresa mediana con ingresos anuales de S/ 20,000,000.00 (2,000,000,000 céntimos)
tiene un tope del 12% igual a S/ 2,400,000.00 (240,000,000 céntimos), inferior al piso
nominal de > 1,000 UIT.
-/
theorem cve_dl1034_art46_intervalo_vacio_muy_grave_2026 :
    pisoMuyGraveCentimosArt46 uit2026 = 550000000 ∧
    topeIngresosCentimosArt46 2000000000 .muyGrave = 240000000 ∧
    intervaloMuyGraveVacioArt46 uit2026 2000000000 = true := by
  decide

end LexVerify.Audits.LibreCompetencia
