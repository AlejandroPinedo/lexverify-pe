import LexVerify.Core

namespace LexVerify.Laws.Pensiones_SPP_054_97

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 054-97-EF (TUO SPP / AFP), Art. 30° (Aporte obligatorio 10%). -/
def refArt30_SPP : NormRef :=
  { ley := "D.S. N.° 054-97-EF"
  , articulo := "Art. 30°"
  , inciso := some "inciso 1"
  , fechaVigencia := "1997-05-15"
  , fuente := "SBS / MEF / SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 054-97-EF (TUO SPP / AFP), Art. 41° (Jubilación 65 años). -/
def refArt41_SPP : NormRef :=
  { ley := "D.S. N.° 054-97-EF"
  , articulo := "Art. 41°"
  , inciso := some "inciso 1"
  , fechaVigencia := "1997-05-15"
  , fuente := "SBS / MEF / SPIJ / El Peruano"
  }

/-- Tasa de aporte obligatorio destinada a la Cuenta Individual de Capitalización: 10%. -/
def tasaAporteCICArt30 : Nat := 10

/-- Edad legal de jubilación ordinaria en el Sistema Privado de Pensiones: 65 años. -/
def edadJubilacionLegalArt41 : Nat := 65

/-- Verifica acceso a jubilación ordinaria según edad alcanzada (Art. 41°). -/
def calificaJubilacionOrdinariaArt41 (edad : Nat) : Bool :=
  decide (edadJubilacionLegalArt41 ≤ edad)

/-- Fondo nominal acumulado sin rentabilidad neta real tras `meses` de aporte obligatorio. -/
def fondoAcumuladoSinRentabilidad (remMes meses : Nat) : Nat :=
  ((remMes * tasaAporteCICArt30) / 100) * meses

/-- Pensión mensual lineal resultante de dividir el fondo entre los meses esperados de retiro. -/
def pensionMensualLineal (fondo mesesRetiro : Nat) : Nat :=
  fondo / mesesRetiro

end LexVerify.Laws.Pensiones_SPP_054_97
