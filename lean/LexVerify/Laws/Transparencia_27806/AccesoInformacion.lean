import LexVerify.Core

namespace LexVerify.Laws.Transparencia_27806

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 021-2019-JUS (TUO Ley N.° 27806), Art. 11°. -/
def refArt11_Transparencia : NormRef :=
  { ley := "D.S. N.° 021-2019-JUS (TUO Ley N.° 27806)"
  , articulo := "Art. 11°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "2019-12-12"
  , fuente := "SPIJ / TTAIP / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 021-2019-JUS (TUO Ley N.° 27806), Art. 13°. -/
def refArt13_Transparencia : NormRef :=
  { ley := "D.S. N.° 021-2019-JUS (TUO Ley N.° 27806)"
  , articulo := "Art. 13°"
  , inciso := some "inciso 1"
  , fechaVigencia := "2019-12-12"
  , fuente := "SPIJ / TTAIP / El Peruano"
  }

/-- Plazo ordinario de entrega de información pública: 10 días hábiles (Art. 11°). -/
def plazoOrdinarioEntregaHabiles : Nat := 10

/-- Plazo para comunicar excepcionalmente una prórroga: 2 días hábiles (Art. 11°). -/
def plazoAvisoProrrogaHabiles : Nat := 2

/-- Plazo de apelación ante el Tribunal de Transparencia (TTAIP): 15 días hábiles (Art. 13°). -/
def plazoApelacionTTAIPHabiles : Nat := 15

/-- Plazo efectivo resultante cuando la ley no fija techo numérico uniforme a la prórroga. -/
def plazoEfectivoEntregaHabiles (conProrroga : Bool) (diasProrroga : Nat) : Nat :=
  if conProrroga then plazoOrdinarioEntregaHabiles + diasProrroga else plazoOrdinarioEntregaHabiles

end LexVerify.Laws.Transparencia_27806
