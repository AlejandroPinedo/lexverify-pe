import LexVerify.Core

namespace LexVerify.Laws.EsSalud_26790

open LexVerify.Core

/-- Trazabilidad: Ley N.° 26790 (Seguridad Social en Salud), Art. 6° (Aporte 9% mínimo RMV). -/
def refArt6_EsSalud : NormRef :=
  { ley := "Ley N.° 26790"
  , articulo := "Art. 6°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "1997-05-18"
  , fuente := "EsSalud / SPIJ / El Peruano"
  }

/-- Trazabilidad: Ley N.° 26790, Art. 12° (Carencia 20 días a cargo del empleador). -/
def refArt12_EsSalud : NormRef :=
  { ley := "Ley N.° 26790"
  , articulo := "Art. 12°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "1997-05-18"
  , fuente := "EsSalud / SPIJ / El Peruano"
  }

/-- Tasa regular de aporte del empleador a EsSalud: 9% (Art. 6°). -/
def tasaAporteEsSaludPctArt6 : Nat := 9

/-- Días anuales acumulados de incapacidad temporal asumidos por el empleador: 20 (Art. 12°). -/
def diasCargoEmpleadorArt12 : Nat := 20

/-- RMV referencial vigente en céntimos: S/ 1,130.00. -/
def rmvReferencialCentimos : MontoCentimos := 113000

/-- Aporte mensual obligatorio a EsSalud en céntimos con piso mínimo igual a la RMV (Art. 6°). -/
def aporteMensualEsSaludCentimosArt6 (remuneracion rmv : MontoCentimos) : MontoCentimos :=
  (max remuneracion rmv * tasaAporteEsSaludPctArt6) / 100

/-- Determina si EsSalud asume el subsidio por incapacidad temporal en el día dado (día 21+). -/
def pagaEsSaludDiaArt12 (diaIncapacidad : Nat) : Bool :=
  decide (diasCargoEmpleadorArt12 < diaIncapacidad)

end LexVerify.Laws.EsSalud_26790
