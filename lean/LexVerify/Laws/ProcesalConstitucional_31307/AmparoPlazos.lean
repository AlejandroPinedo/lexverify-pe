import LexVerify.Core

namespace LexVerify.Laws.ProcesalConstitucional_31307

open LexVerify.Core

/-- Trazabilidad: Ley N.° 31307 (Nuevo Código Procesal Constitucional), Art. 45°. -/
def refArt45_NCPC : NormRef :=
  { ley := "Ley N.° 31307"
  , articulo := "Art. 45°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "2021-07-24"
  , fuente := "TC / SPIJ / El Peruano"
  }

/-- Plazo general de prescripción de la demanda de amparo: 60 días hábiles (Art. 45°). -/
def plazoAmparoGeneralHabilesArt45 : Nat := 60

/-- Plazo reducido de amparo contra resolución judicial o laudo: 30 días hábiles (Art. 45°). -/
def plazoAmparoJudicialHabilesArt45 : Nat := 30

/-- Determina si el plazo de amparo sigue vigente en el día hábil indicado. -/
def amparoVigenteEnDiaArt45 (contraResolucionJudicial : Bool) (diaHabil : Nat) : Bool :=
  decide (diaHabil ≤ if contraResolucionJudicial then plazoAmparoJudicialHabilesArt45 else plazoAmparoGeneralHabilesArt45)

end LexVerify.Laws.ProcesalConstitucional_31307
