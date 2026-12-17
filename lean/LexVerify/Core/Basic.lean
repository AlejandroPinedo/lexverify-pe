namespace LexVerify.Core

/-- Traceability metadata required for every formalized Peruvian norm definition or axiom. -/
structure NormRef where
  ley : String
  articulo : String
  inciso : Option String := none
  fechaVigencia : String
  fuente : String
  deriving Repr, DecidableEq

/-- Exact integer currency amount in céntimos (S/ 1.00 = 100 céntimos). -/
abbrev MontoCentimos := Nat

/-- Day-count duration distinguishing business days (`esHabil = true`) from calendar days. -/
structure PlazoDias where
  dias : Nat
  esHabil : Bool
  deriving Repr, DecidableEq

/-- Compute the expiration day index by adding `plazo` days to `inicio`. -/
def venceEn (inicio plazo : Nat) : Nat :=
  inicio + plazo

theorem venceEn_zero (inicio : Nat) : venceEn inicio 0 = inicio := by
  simp [venceEn]

theorem venceEn_mono (inicio p₁ p₂ : Nat) (h : p₁ ≤ p₂) :
    venceEn inicio p₁ ≤ venceEn inicio p₂ := by
  simp [venceEn]
  omega

theorem plazo_positivo_avanza (inicio plazo : Nat) (h : 0 < plazo) :
    inicio < venceEn inicio plazo := by
  simp [venceEn]
  omega

end LexVerify.Core
