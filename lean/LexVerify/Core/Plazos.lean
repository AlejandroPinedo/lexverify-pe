namespace LexVerify.Core

/-- Distinguishes business-day deadlines from calendar-day deadlines. -/
inductive UnidadPlazo where
  | diasHabiles
  | diasCalendario
  deriving Repr, DecidableEq

/-- True iff `diasTranscurridos` strictly exceeds the statutory deadline `plazo`. -/
def plazoVencido (diasTranscurridos plazo : Nat) : Bool :=
  decide (plazo < diasTranscurridos)

/-- Weekly business-day predicate (`dia % 7 < 5` for Mon–Fri) excluding holidays in `feriados`. -/
def esDiaHabilSemanal (feriados : List Nat) (dia : Nat) : Bool :=
  decide (dia % 7 < 5) && !feriados.contains dia

/--
Advance `dia` up to `maxSalto` steps until `esHabil` holds.
Models automatic extension of an inhabil deadline to the next business day.
-/
def prorrogarSiInhabil (esHabil : Nat → Bool) (dia : Nat) : Nat → Nat
  | 0 => dia
  | maxSalto + 1 =>
      if esHabil dia then dia
      else prorrogarSiInhabil esHabil (dia + 1) maxSalto

theorem plazoVencido_mono (d₁ d₂ plazo : Nat) (h : d₁ ≤ d₂) :
    plazoVencido d₁ plazo = true → plazoVencido d₂ plazo = true := by
  simp only [plazoVencido, decide_eq_true_eq]
  omega

theorem plazo_no_vencido_en_limite (plazo : Nat) :
    plazoVencido plazo plazo = false := by
  simp [plazoVencido]

theorem plazo_vencido_dia_siguiente (plazo : Nat) :
    plazoVencido (plazo + 1) plazo = true := by
  simp [plazoVencido]

theorem prorrogarSiInhabil_ge (esHabil : Nat → Bool) (dia maxSalto : Nat) :
    dia ≤ prorrogarSiInhabil esHabil dia maxSalto := by
  induction maxSalto generalizing dia with
  | zero => simp [prorrogarSiInhabil]
  | succ k ih =>
      simp only [prorrogarSiInhabil]
      split
      · exact Nat.le_refl dia
      · exact Nat.le_trans (Nat.le_succ dia) (ih (dia + 1))

theorem prorrogarSiInhabil_id_si_habil (esHabil : Nat → Bool) (dia maxSalto : Nat)
    (h : esHabil dia = true) :
    prorrogarSiInhabil esHabil dia (maxSalto + 1) = dia := by
  simp [prorrogarSiInhabil, h]

end LexVerify.Core
