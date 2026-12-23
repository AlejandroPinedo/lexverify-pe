import LexVerify.Laws.Pensiones_SPP_054_97

namespace LexVerify.Audits.PensionesSPP

open LexVerify.Laws.Pensiones_SPP_054_97

-- ============================================================================
-- Invariantes Positivos Verificados (D.S. N.° 054-97-EF)
-- ============================================================================

/-- Ningún afiliado menor de 65 años califica a la jubilación ordinaria del Art. 41°. -/
theorem menor_de_65_no_jubilacion_ordinaria (e : Nat) (h : e < 65) :
    calificaJubilacionOrdinariaArt41 e = false := by
  unfold calificaJubilacionOrdinariaArt41 edadJubilacionLegalArt41
  exact decide_eq_false (by omega)

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0032: Acantilado etario a los 65 años y tasa de reemplazo del 10% bajo aportes
lineales del 10% (D.S. N.° 054-97-EF, Arts. 30° y 41°).
A los 64 años el afiliado no califica a jubilación ordinaria (`false`); a los 65 sí (`true`).
Con 20 años (240 meses) de aporte sobre RMV (S/ 1,130.00 = 113,000 céntimos) sin rentabilidad
neta real distribuidos en 240 meses de retiro, la pensión lineal es S/ 113.00 (10% de reemplazo).
-/
theorem cve_spp_art30_art41_acantilado_edad_65_y_densidad :
    calificaJubilacionOrdinariaArt41 64 = false ∧
    calificaJubilacionOrdinariaArt41 65 = true ∧
    pensionMensualLineal (fondoAcumuladoSinRentabilidad 113000 240) 240 = 11300 ∧
    10 * 11300 = 113000 := by
  decide

end LexVerify.Audits.PensionesSPP
