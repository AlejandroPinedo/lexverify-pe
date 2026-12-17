import LexVerify.Core

namespace LexVerifyTests.CoreTests

open LexVerify.Core

private def sampleRef : NormRef :=
  { ley := "NORMA-EJEMPLO-000"
  , articulo := "Art. 1"
  , inciso := some "1.1"
  , fechaVigencia := "2026-01-01"
  , fuente := "Bootstrap Test"
  }

example : sampleRef.ley = "NORMA-EJEMPLO-000" := by decide

example : sampleRef.inciso = some "1.1" := by decide

private def plazoEjemplo : PlazoDias :=
  { dias := 15, esHabil := true }

example : plazoEjemplo.dias = 15 ∧ plazoEjemplo.esHabil = true := by decide

example : (1000 : MontoCentimos) + 250 = 1250 := by decide

example : venceEn 10 plazoEjemplo.dias = 25 := by decide

example : venceEn 10 0 = 10 :=
  venceEn_zero 10

example : venceEn 10 5 ≤ venceEn 10 plazoEjemplo.dias := by
  apply venceEn_mono
  decide

example (inicio : Nat) : inicio < venceEn inicio plazoEjemplo.dias := by
  apply plazo_positivo_avanza
  decide

end LexVerifyTests.CoreTests
