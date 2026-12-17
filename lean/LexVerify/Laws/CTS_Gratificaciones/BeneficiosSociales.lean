import LexVerify.Core

namespace LexVerify.Laws.CTS_Gratificaciones

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 001-97-TR (TUO CTS), Art. 4° (jornada mínima de 4 horas). -/
def refArt4_CTS : NormRef :=
  { ley := "D.S. N.° 001-97-TR (TUO CTS)"
  , articulo := "Art. 4°"
  , inciso := none
  , fechaVigencia := "1997-03-01"
  , fuente := "SPIJ / MTPE / El Peruano"
  }

/-- Trazabilidad: Ley N.° 27735 (Gratificaciones), Art. 6° (mes calendario completo). -/
def refArt6_Gratificaciones : NormRef :=
  { ley := "Ley N.° 27735"
  , articulo := "Art. 6°"
  , inciso := none
  , fechaVigencia := "2002-05-29"
  , fuente := "SPIJ / MTPE / El Peruano"
  }

/-- Jornada mínima diaria promedio exigida para CTS: 4 horas = 240 minutos (Art. 4°). -/
def jornadaMinimaCTSMinutos : Nat := 240

/-- Verifica acceso a CTS según jornada diaria promedio en minutos (Art. 4°). -/
def tieneDerechoCTSArt4 (minutosDiariosPromedio : Nat) : Bool :=
  decide (jornadaMinimaCTSMinutos ≤ minutosDiariosPromedio)

/-- Depósito semestral de CTS en céntimos según jornada y meses completos del semestre. -/
def depositoCTSSemestralCentimos (remuneracionComputableCentimos : MontoCentimos)
    (minutosDiariosPromedio mesesCompletosSemestre : Nat) : MontoCentimos :=
  if tieneDerechoCTSArt4 minutosDiariosPromedio then
    (remuneracionComputableCentimos * min mesesCompletosSemestre 6) / 12
  else
    0

/-- Meses calendario completos computables en un mes de 30 días para gratificación (Art. 6°). -/
def mesesComputablesEnMesCalendarioArt6 (diasLaboradosEnMes : Nat) : Nat :=
  if 30 ≤ diasLaboradosEnMes then 1 else 0

/-- Gratificación computable en céntimos para un periodo de un mes calendario (sexto). -/
def gratificacionSextoCentimosArt6 (remuneracionCentimos : MontoCentimos)
    (diasLaboradosEnMes : Nat) : MontoCentimos :=
  (remuneracionCentimos * mesesComputablesEnMesCalendarioArt6 diasLaboradosEnMes) / 6

end LexVerify.Laws.CTS_Gratificaciones
