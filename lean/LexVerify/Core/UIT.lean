import LexVerify.Core.Basic

namespace LexVerify.Core

/-- Unidad Impositiva Tributaria (UIT) expressed in céntimos (S/ 1.00 = 100 céntimos). -/
abbrev UITCentimos := MontoCentimos

/--
UIT vigente para el ejercicio 2025: S/ 5,350.00 = 535,000 céntimos.
Trazabilidad: D.S. N.° 260-2024-EF, Art. 1, vigente desde 2025-01-01 (El Peruano).
-/
def uit2025 : UITCentimos := 535000

/--
UIT vigente para el ejercicio 2026: S/ 5,500.00 = 550,000 céntimos.
Trazabilidad: D.S. N.° 301-2025-EF, Art. 1, publicado 2025-12-17, vigente desde 2026-01-01 (El Peruano).
-/
def uit2026 : UITCentimos := 550000

/-- Compute an integer multiple of a UIT value in céntimos. -/
def multiplosUIT (n : Nat) (uit : UITCentimos) : MontoCentimos :=
  n * uit

/-- Convert scaled hundredths of céntimos (percentage points * céntimos) back to céntimos. -/
def desdeX100 (valorX100 : Nat) : MontoCentimos :=
  valorX100 / 100

theorem multiplosUIT_mono (n : Nat) (uit₁ uit₂ : UITCentimos) (h : uit₁ ≤ uit₂) :
    multiplosUIT n uit₁ ≤ multiplosUIT n uit₂ := by
  simp only [multiplosUIT]
  exact Nat.mul_le_mul_left n h

theorem multiplosUIT_add (a b : Nat) (uit : UITCentimos) :
    multiplosUIT a uit + multiplosUIT b uit = multiplosUIT (a + b) uit := by
  simp only [multiplosUIT]
  exact (Nat.add_mul a b uit).symm

theorem uit2026_gt_uit2025 : uit2025 < uit2026 := by
  decide

end LexVerify.Core
