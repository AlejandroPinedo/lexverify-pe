import LexVerify.Laws.RNT_MTC

namespace LexVerify.Audits.RNT

open LexVerify.Core
open LexVerify.Laws.RNT_MTC

-- ============================================================================
-- Invariantes Positivos Verificados (TUO RNT - D.S. N.° 016-2009-MTC)
-- ============================================================================

/-- Escala estrictamente creciente de sanciones pecuniarias del Art. 311° (% UIT). -/
theorem escala_multas_art311_creciente :
    porcentajeUITArt311 .leve < porcentajeUITArt311 .grave ∧
    porcentajeUITArt311 .grave < porcentajeUITArt311 .muyGrave12 ∧
    porcentajeUITArt311 .muyGrave12 < porcentajeUITArt311 .muyGrave24 ∧
    porcentajeUITArt311 .muyGrave24 < porcentajeUITArt311 .muyGrave50 ∧
    porcentajeUITArt311 .muyGrave50 < porcentajeUITArt311 .muyGrave100 := by
  decide

/-- Con menos de 100 puntos firmes acumulados no procede sanción por puntos (Art. 313°). -/
theorem puntos_art313_sin_sancion_bajo_100 (pts prev : Nat) (h : pts < 100) :
    evaluarSancionPuntosArt313 pts prev = .sinSancion := by
  simp [evaluarSancionPuntosArt313, h]

/-- Escalonamiento progresivo de 6 meses -> 12 meses -> cancelación definitiva (Art. 313°). -/
theorem puntos_art313_escalonamiento :
    evaluarSancionPuntosArt313 100 0 = .suspension6Meses ∧
    evaluarSancionPuntosArt313 100 1 = .suspension12Meses ∧
    evaluarSancionPuntosArt313 100 2 = .cancelacionDefinitiva := by
  decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0006: Doble defecto en el Art. 336° inc. 1 (pronto pago de papeletas):
1. Vacío literal para el día 0 (mismo día de notificación antes del "día hábil siguiente").
2. Salto discreto (cliff) nocturno del 17% al 33% entre el día hábil 5 y el día 6:
   para una infracción Muy Grave de 100% UIT en 2026 (S/ 5,500.00), la multa a pagar
   salta de S/ 935.00 (93,500 céntimos) a S/ 1,815.00 (181,500 céntimos), un
   incremento abrupto de S/ 880.00 (88,000 céntimos) en un solo día.
-/
theorem cve_rnt_art336_salto_y_dia_cero :
    (∃ msg, evaluarProntoPagoArt336 0 false = .vacioLegal msg) ∧
    evaluarProntoPagoArt336 5 false = .valido 17 ∧
    evaluarProntoPagoArt336 6 false = .valido 33 ∧
    montoProntoPagoCentimos uit2026 .muyGrave100 17 = 93500 ∧
    montoProntoPagoCentimos uit2026 .muyGrave100 33 = 181500 ∧
    montoProntoPagoCentimos uit2026 .muyGrave100 33 -
      montoProntoPagoCentimos uit2026 .muyGrave100 17 = 88000 := by
  refine ⟨⟨_, rfl⟩, by decide, by decide, by decide, by decide, by decide⟩

end LexVerify.Audits.RNT
