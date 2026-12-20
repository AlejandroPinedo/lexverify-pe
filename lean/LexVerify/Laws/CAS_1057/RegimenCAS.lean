import LexVerify.Core

namespace LexVerify.Laws.CAS_1057

open LexVerify.Core

/-- Trazabilidad: D.L. N.° 1057 mod. Ley N.° 31131, Art. 5° (Contrato indeterminado). -/
def refArt5_CAS : NormRef :=
  { ley := "D.L. N.° 1057 (mod. Ley N.° 31131)"
  , articulo := "Art. 5°"
  , inciso := some "inciso 1"
  , fechaVigencia := "2021-03-10"
  , fuente := "SPIJ / SERVIR / El Peruano"
  }

/-- Trazabilidad: D.L. N.° 1057, Art. 6° (Vacaciones 30 días y aguinaldos fijos). -/
def refArt6_CAS : NormRef :=
  { ley := "D.L. N.° 1057"
  , articulo := "Art. 6°"
  , inciso := some "incisos 1, 2 y 3"
  , fechaVigencia := "2012-04-07"
  , fuente := "SPIJ / SERVIR / El Peruano"
  }

/-- Descanso vacacional anual remunerado en el régimen CAS: 30 días naturales (Art. 6°). -/
def vacacionesAnualesDiasArt6 : Nat := 30

/-- Aguinaldo presupuestal referencial por semestre: S/ 300.00 = 30,000 céntimos. -/
def aguinaldoFijoSemestralCentimos : MontoCentimos := 30000

/-- Beneficios extraordinarios anuales CAS (2 aguinaldos de S/ 300 = S/ 600, sin CTS ni grati). -/
def beneficiosAnualesCASCentimos : MontoCentimos :=
  2 * aguinaldoFijoSemestralCentimos

/-- Referencia equivalente en régimen privado (1 sueldo CTS + 2 sueldos gratificación). -/
def beneficiosAnualesPrivadoRefCentimos (remuneracionMensual : MontoCentimos) : MontoCentimos :=
  3 * remuneracionMensual

end LexVerify.Laws.CAS_1057
