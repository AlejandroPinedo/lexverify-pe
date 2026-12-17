import LexVerify.Laws.DatosPersonales_29733

namespace LexVerify.Audits.DatosPersonales

open LexVerify.Core
open LexVerify.Laws.DatosPersonales_29733

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 29733)
-- ============================================================================

/-- Todo derecho ARCO cuenta con un plazo positivo estricto en días hábiles (Art. 20°). -/
theorem plazo_arco_positivo (d : DerechoARCO) :
    8 ≤ plazoARCODiasHabiles d := by
  cases d <;> simp [plazoARCODiasHabiles]

/-- El tope del 10% de ingresos brutos anuales nunca supera los propios ingresos. -/
theorem tope_10_pct_acotado (ingresos : Nat) :
    10 * topeIngresosBrutos10Pct ingresos ≤ ingresos := by
  unfold topeIngresosBrutos10Pct
  dsimp only [MontoCentimos]
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0013: Intervalo sancionador vacío en multas de protección de datos
(Ley N.° 29733, Art. 39°).
Con UIT 2026 = S/ 5,500.00 (550,000 céntimos), el piso mínimo de una infracción leve
es 0.5 UIT = S/ 2,750.00 (275,000 céntimos). Si una microempresa tuvo ingresos brutos
anuales de S/ 20,000.00 (2,000,000 céntimos), el tope del 10% equivale a S/ 2,000.00
(200,000 céntimos), generando la contradicción `multa ∈ [2,750; 2,000]` (intervalo vacío).
-/
theorem cve_lpdp_art39_intervalo_vacio_2026 :
    (intervaloMultaCentimosArt39 uit2026 2000000 .leve).1 = 275000 ∧
    (intervaloMultaCentimosArt39 uit2026 2000000 .leve).2 = 200000 ∧
    intervaloSancionEsVacioArt39 uit2026 2000000 .leve = true := by
  decide

end LexVerify.Audits.DatosPersonales
