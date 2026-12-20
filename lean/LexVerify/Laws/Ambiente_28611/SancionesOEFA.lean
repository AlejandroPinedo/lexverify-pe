import LexVerify.Core

namespace LexVerify.Laws.Ambiente_28611

open LexVerify.Core

/-- Trazabilidad: Ley N.° 28611 mod. Ley N.° 30011, Art. 136° (Tope 30,000 UIT). -/
def refArt136_Ambiente : NormRef :=
  { ley := "Ley N.° 28611 (mod. Ley N.° 30011)"
  , articulo := "Art. 136°"
  , inciso := some "numeral 136.2"
  , fechaVigencia := "2013-04-27"
  , fuente := "SPIJ / OEFA / MINAM / El Peruano"
  }

/-- Trazabilidad: Ley N.° 28611, Art. 137° (Razonabilidad y límite del 10% sobre ingresos). -/
def refArt137_Ambiente : NormRef :=
  { ley := "Ley N.° 28611"
  , articulo := "Art. 137°"
  , inciso := some "inciso 1"
  , fechaVigencia := "2005-10-15"
  , fuente := "SPIJ / OEFA / MINAM / El Peruano"
  }

/-- Tope legal máximo en UIT para multas ambientales muy graves: 30,000 UIT (Ley N.° 30011). -/
def topeMultaAmbientalUITArt136 : Nat := 30000

/-- Tope estatutario de multa ambiental en céntimos (Art. 136°). -/
def topeLegalMultaCentimosArt136 (uit : UITCentimos) : MontoCentimos :=
  multiplosUIT topeMultaAmbientalUITArt136 uit

/-- Tope de no confiscatoriedad aplicado sobre ingresos brutos anuales: 10% (Art. 137° / SINEFA). -/
def topeNoConfiscatorio10Pct (ingresosBrutosAnuales : MontoCentimos) : MontoCentimos :=
  ingresosBrutosAnuales / 10

/-- Multa máxima exigible tras intersectar el techo estatutario y el límite del 10% sobre ingresos. -/
def multaMaximaAplicableOEFA (uit ingresosBrutosAnuales : MontoCentimos) : MontoCentimos :=
  min (topeLegalMultaCentimosArt136 uit) (topeNoConfiscatorio10Pct ingresosBrutosAnuales)

end LexVerify.Laws.Ambiente_28611
