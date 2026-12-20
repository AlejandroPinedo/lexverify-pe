import LexVerify.Laws.ConductaMercado_SBS_3274

namespace LexVerify.Audits.ConductaMercadoSBS

open LexVerify.Core
open LexVerify.Laws.ConductaMercado_SBS_3274

-- ============================================================================
-- Invariantes Positivos Verificados (Resolución SBS N.° 3274-2017)
-- ============================================================================

/-- Si el cliente da instrucción expresa de pago anticipado, siempre reduce capital/intereses. -/
theorem instruccion_expresa_siempre_pago_anticipado (cuota pago : Nat) :
    clasificarPagoPorDefectoArt29 cuota pago true = .pagoAnticipado := by
  simp [clasificarPagoPorDefectoArt29]

/-- Toda modificación contractual ordinaria exige al menos 45 días de preaviso (Art. 33°). -/
theorem modificacion_ordinaria_exige_45_dias :
    preavisoEfectivoDiasArt33 false = 45 ∧
    requierePreaviso45DiasArt33 false = true := by
  decide

-- ============================================================================
-- Legal CVEs Demostrados con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0021: Acantilado de 2 cuotas en pago anticipado vs adelanto de cuotas
(Resolución SBS N.° 3274-2017, Art. 29°).
Para un crédito con cuota exigible de S/ 1,000.00 (100,000 céntimos), sin instrucción expresa:
- Un pago de S/ 2,000.00 (200,000 céntimos = 2 cuotas exactas) se imputa por defecto como
  `adelantoCuotas` sin reducción de intereses futuros (`reduceInteresesFuturosArt29 = false`).
- Un incremento de S/ 1.00 (S/ 2,001.00 = 200,100 céntimos) activa automáticamente
  `pagoAnticipado` con reducción de intereses por devengar (`reduceInteresesFuturosArt29 = true`).
-/
theorem cve_sbs3274_art29_acantilado_dos_cuotas :
    clasificarPagoPorDefectoArt29 100000 200000 false = .adelantoCuotas ∧
    reduceInteresesFuturosArt29 (clasificarPagoPorDefectoArt29 100000 200000 false) = false ∧
    clasificarPagoPorDefectoArt29 100000 200100 false = .pagoAnticipado ∧
    reduceInteresesFuturosArt29 (clasificarPagoPorDefectoArt29 100000 200100 false) = true := by
  decide

/--
LEGAL-CVE-2026-0022: Colisión entre el preaviso garantizado de 45 días (Arts. 33° y 34°)
y la excepción prudencial con 0 días de preaviso (concordancia Art. 85° Código del Consumidor).
Mientras el régimen ordinario exige 45 días calendario para evaluar el alza de tasas o resolver
el contrato, invocar la causal prudencial colapsa la ventana de anticipación a 0 días.
-/
theorem cve_sbs3274_art33_colision_preaviso_45_vs_prudencial :
    preavisoEfectivoDiasArt33 false = 45 ∧
    requierePreaviso45DiasArt33 false = true ∧
    preavisoEfectivoDiasArt33 true = 0 ∧
    requierePreaviso45DiasArt33 true = false := by
  decide

end LexVerify.Audits.ConductaMercadoSBS
