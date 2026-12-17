import LexVerify.Laws.LIR_TUO

namespace LexVerify.Audits.LIR

open LexVerify.Core
open LexVerify.Laws.LIR_TUO

-- ============================================================================
-- Lema Algebraico Auxiliar de la Escala Progresiva (Art. 53°)
-- ============================================================================

/--
Identidad algebraica exacta entre la suma por tramos acotados y la forma
telescópica marginal de saltos (+8%, +6%, +3%, +3%, +10%).
-/
theorem impuesto_forma_marginal_equivalente (uit rn : Nat) :
    impuestoEscalaArt53X100 uit rn =
      8 * rn +
      6 * (rn - 5 * uit) +
      3 * (rn - 20 * uit) +
      3 * (rn - 35 * uit) +
      10 * (rn - 45 * uit) := by
  unfold impuestoEscalaArt53X100 tramo1 tramo2 tramo3 tramo4 tramo5
  omega

-- ============================================================================
-- Invariantes Positivos Verificados (TUO LIR - D.S. N.° 179-2004-EF)
-- ============================================================================

/-- Exhaustividad: los cinco tramos del Art. 53° particionan exactamente cualquier renta neta. -/
theorem tramos_art53_exhaustivos (uit rn : Nat) :
    tramo1 uit rn + tramo2 uit rn + tramo3 uit rn + tramo4 uit rn + tramo5 uit rn = rn := by
  unfold tramo1 tramo2 tramo3 tramo4 tramo5
  dsimp only [MontoCentimos, UITCentimos]
  omega

/-- Acotación legal de la deducción total del Art. 46°: siempre entre 7 UIT y 10 UIT. -/
theorem deduccion_art46_acotada (uit g : Nat) :
    7 * uit ≤ deduccionTotalArt46 uit g ∧ deduccionTotalArt46 uit g ≤ 10 * uit := by
  unfold deduccionTotalArt46 deduccionFija7UIT deduccionAdicional3UIT multiplosUIT
  dsimp only [MontoCentimos, UITCentimos]
  omega

/-- Inafectación bajo 7 UIT: si rentaBruta ≤ 7 UIT, el impuesto anual de 5ta categoría es 0. -/
theorem inafecto_hasta_7_uit (uit rb g : Nat) (h : rb ≤ 7 * uit) :
    impuestoAnualQuintaX100 uit rb g = 0 := by
  unfold impuestoAnualQuintaX100 rentaNetaAnual deduccionTotalArt46
    deduccionFija7UIT deduccionAdicional3UIT multiplosUIT
  rw [impuesto_forma_marginal_equivalente]
  simp only [Nat.min_def]
  omega

/-- Monotonicidad: mayor renta neta nunca produce menor impuesto. -/
theorem impuesto_art53_monotono (uit r₁ r₂ : Nat) (h : r₁ ≤ r₂) :
    impuestoEscalaArt53X100 uit r₁ ≤ impuestoEscalaArt53X100 uit r₂ := by
  rw [impuesto_forma_marginal_equivalente, impuesto_forma_marginal_equivalente]
  omega

/-- Monotonicidad estricta: si sube la renta neta gravable, sube estrictamente el impuesto. -/
theorem impuesto_art53_estrictamente_monotono (uit r₁ r₂ : Nat) (h : r₁ < r₂) :
    impuestoEscalaArt53X100 uit r₁ < impuestoEscalaArt53X100 uit r₂ := by
  rw [impuesto_forma_marginal_equivalente, impuesto_forma_marginal_equivalente]
  omega

/-- Continuidad (Lipschitz con constante 30%): sin saltos discretos en los umbrales de UIT. -/
theorem impuesto_art53_continuo_lipschitz (uit r₁ r₂ : Nat) (h : r₁ ≤ r₂) :
    impuestoEscalaArt53X100 uit r₂ - impuestoEscalaArt53X100 uit r₁ ≤ 30 * (r₂ - r₁) := by
  rw [impuesto_forma_marginal_equivalente, impuesto_forma_marginal_equivalente]
  omega

/-- No-regresividad marginal: ganar más renta neta nunca reduce el ingreso disponible post-impuesto. -/
theorem ingreso_neto_monotono (uit r₁ r₂ : Nat) (h : r₁ ≤ r₂) :
    100 * r₁ - impuestoEscalaArt53X100 uit r₁ ≤ 100 * r₂ - impuestoEscalaArt53X100 uit r₂ := by
  rw [impuesto_forma_marginal_equivalente, impuesto_forma_marginal_equivalente]
  omega

/-- Estabilidad ante reajuste de la UIT: un incremento de la UIT nunca aumenta el impuesto para igual renta. -/
theorem impuesto_no_sube_si_sube_uit (uit₁ uit₂ rb g : Nat) (h : uit₁ ≤ uit₂) :
    impuestoAnualQuintaX100 uit₂ rb g ≤ impuestoAnualQuintaX100 uit₁ rb g := by
  unfold impuestoAnualQuintaX100 rentaNetaAnual deduccionTotalArt46
    deduccionFija7UIT deduccionAdicional3UIT multiplosUIT
  rw [impuesto_forma_marginal_equivalente, impuesto_forma_marginal_equivalente]
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0004 (Teorema general): Descalce estructural de retención en
exceso entre el Art. 75° (solo deduce 7 UIT en planilla) y el Art. 46°
(deduce hasta 3 UIT adicionales en la liquidación anual).
Para toda UIT > 0, renta bruta > 7 UIT y gastos deducibles > 0, la retención
proyectada por el empleador supera estrictamente el impuesto real anual.
-/
theorem cve_lir_sobre_retencion_art75_vs_art46 (uit rb g : Nat)
    (hUit : 0 < uit) (hRb : 7 * uit < rb) (hG : 0 < g) :
    impuestoAnualQuintaX100 uit rb g < retencionAnualArt75X100 uit rb := by
  unfold impuestoAnualQuintaX100 retencionAnualArt75X100
    rentaNetaAnual rentaNetaPlanillaArt75
    deduccionTotalArt46 deduccionFija7UIT deduccionAdicional3UIT multiplosUIT
  rw [impuesto_forma_marginal_equivalente, impuesto_forma_marginal_equivalente]
  omega

/--
Testigo concreto 2026 (UIT = S/ 5,500.00 = 550,000 céntimos, D.S. N.° 301-2025-EF):
Trabajador de 5ta categoría con remuneración bruta anual de S/ 100,000.00
(10,000,000 céntimos) y gastos deducibles del Art. 46° equivalentes a 3 UIT
(S/ 16,500.00 = 1,650,000 céntimos):
- Retención en planilla (Art. 75°): S/ 6,960.00 (696,000 céntimos)
- Impuesto real anual (Art. 46° + 53°): S/ 4,650.00 (465,000 céntimos)
- Retención en exceso generada por la ley: S/ 2,310.00 (231,000 céntimos)
-/
theorem cve_lir_contraejemplo_2026 :
    retencionAnualArt75Centimos uit2026 10000000 = 696000 ∧
    impuestoAnualQuintaCentimos uit2026 10000000 1650000 = 465000 ∧
    retencionAnualArt75Centimos uit2026 10000000 -
      impuestoAnualQuintaCentimos uit2026 10000000 1650000 = 231000 := by
  decide

end LexVerify.Audits.LIR
