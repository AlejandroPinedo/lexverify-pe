import LexVerify.Core

namespace LexVerify.Laws.LIR_TUO

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 179-2004-EF (TUO LIR), Art. 46°, mod. D.L. N.° 1258. -/
def refArt46_LIR : NormRef :=
  { ley := "D.S. N.° 179-2004-EF (mod. D.L. N.° 1258)"
  , articulo := "Art. 46°"
  , inciso := some "Párrafos 1 y 2"
  , fechaVigencia := "2017-01-01"
  , fuente := "SUNAT / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 179-2004-EF (TUO LIR), Art. 53°, mod. Ley N.° 30296. -/
def refArt53_LIR : NormRef :=
  { ley := "D.S. N.° 179-2004-EF (mod. Ley N.° 30296)"
  , articulo := "Art. 53°"
  , inciso := none
  , fechaVigencia := "2015-01-01"
  , fuente := "SUNAT / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 179-2004-EF (TUO LIR), Art. 75° (retenciones 5ta categoría). -/
def refArt75_LIR : NormRef :=
  { ley := "D.S. N.° 179-2004-EF (TUO LIR)"
  , articulo := "Art. 75°"
  , inciso := some "Párrafo 1"
  , fechaVigencia := "2005-01-01"
  , fuente := "SUNAT / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 301-2025-EF, Art. 1 (UIT 2026 = S/ 5,500.00). -/
def refDS301_2025_EF : NormRef :=
  { ley := "D.S. N.° 301-2025-EF"
  , articulo := "Art. 1"
  , inciso := none
  , fechaVigencia := "2026-01-01"
  , fuente := "MEF / El Peruano (2025-12-17)"
  }

/--
Deducción fija anual de 7 UIT para rentas de cuarta y quinta categorías.
Trazabilidad: ley = D.S. N.° 179-2004-EF, articulo = Art. 46°, inciso = Párrafo 1,
fecha_vigencia = 2005-01-01, fuente = SUNAT / El Peruano.
-/
def deduccionFija7UIT (uit : UITCentimos) : MontoCentimos :=
  multiplosUIT 7 uit

/--
Deducción adicional de gastos personales sustentados con tope de 3 UIT.
Trazabilidad: ley = D.S. N.° 179-2004-EF (mod. D.L. N.° 1258), articulo = Art. 46°,
inciso = Párrafo 2 a penúltimo, fecha_vigencia = 2017-01-01, fuente = SUNAT / El Peruano.
-/
def deduccionAdicional3UIT (uit : UITCentimos) (gastos : MontoCentimos) : MontoCentimos :=
  min gastos (multiplosUIT 3 uit)

/--
Deducción total anual aplicable en la determinación anual del Art. 46°.
Trazabilidad: ley = D.S. N.° 179-2004-EF (mod. D.L. N.° 1258), articulo = Art. 46°,
inciso = none, fecha_vigencia = 2017-01-01, fuente = SUNAT / El Peruano.
-/
def deduccionTotalArt46 (uit : UITCentimos) (gastos : MontoCentimos) : MontoCentimos :=
  deduccionFija7UIT uit + deduccionAdicional3UIT uit gastos

/--
Renta neta anual del trabajo tras aplicar las deducciones del Art. 46° (7 UIT + hasta 3 UIT).
Trazabilidad: ley = D.S. N.° 179-2004-EF, articulo = Art. 46°, inciso = none,
fecha_vigencia = 2017-01-01, fuente = SUNAT / El Peruano.
-/
def rentaNetaAnual (uit : UITCentimos) (rentaBruta gastos : MontoCentimos) : MontoCentimos :=
  rentaBruta - deduccionTotalArt46 uit gastos

/--
Renta neta anual proyectada por el empleador bajo el Art. 75° (solo deduce 7 UIT).
Trazabilidad: ley = D.S. N.° 179-2004-EF, articulo = Art. 75°, inciso = Párrafo 1,
fecha_vigencia = 2005-01-01, fuente = SUNAT / El Peruano.
-/
def rentaNetaPlanillaArt75 (uit : UITCentimos) (rentaBruta : MontoCentimos) : MontoCentimos :=
  rentaBruta - deduccionFija7UIT uit

/-- Tramo 1 de la escala progresiva acumulativa (hasta 5 UIT -> 8%). -/
def tramo1 (uit : UITCentimos) (rn : MontoCentimos) : MontoCentimos :=
  min rn (5 * uit)

/-- Tramo 2 de la escala progresiva acumulativa (más de 5 UIT hasta 20 UIT -> 14%). -/
def tramo2 (uit : UITCentimos) (rn : MontoCentimos) : MontoCentimos :=
  min (rn - 5 * uit) (15 * uit)

/-- Tramo 3 de la escala progresiva acumulativa (más de 20 UIT hasta 35 UIT -> 17%). -/
def tramo3 (uit : UITCentimos) (rn : MontoCentimos) : MontoCentimos :=
  min (rn - 20 * uit) (15 * uit)

/-- Tramo 4 de la escala progresiva acumulativa (más de 35 UIT hasta 45 UIT -> 20%). -/
def tramo4 (uit : UITCentimos) (rn : MontoCentimos) : MontoCentimos :=
  min (rn - 35 * uit) (10 * uit)

/-- Tramo 5 de la escala progresiva acumulativa (más de 45 UIT -> 30%). -/
def tramo5 (uit : UITCentimos) (rn : MontoCentimos) : MontoCentimos :=
  rn - 45 * uit

/--
Impuesto anual por tramos en centésimos de céntimo (escala x 100 para aritmética entera exacta).
Trazabilidad: ley = D.S. N.° 179-2004-EF (mod. Ley N.° 30296), articulo = Art. 53°,
inciso = none, fecha_vigencia = 2015-01-01, fuente = SUNAT / El Peruano.
-/
def impuestoEscalaArt53X100 (uit : UITCentimos) (rn : MontoCentimos) : Nat :=
  8 * tramo1 uit rn +
  14 * tramo2 uit rn +
  17 * tramo3 uit rn +
  20 * tramo4 uit rn +
  30 * tramo5 uit rn

/--
Impuesto anual de quinta categoría determinado considerando Art. 46° completo (en x100 céntimos).
Trazabilidad: ley = D.S. N.° 179-2004-EF, articulo = Arts. 46° y 53°,
inciso = none, fecha_vigencia = 2017-01-01, fuente = SUNAT / El Peruano.
-/
def impuestoAnualQuintaX100 (uit rentaBruta gastos : Nat) : Nat :=
  impuestoEscalaArt53X100 uit (rentaNetaAnual uit rentaBruta gastos)

/--
Retención anual proyectada en planilla según el Art. 75° (en x100 céntimos).
Trazabilidad: ley = D.S. N.° 179-2004-EF, articulo = Arts. 75° y 53°,
inciso = Párrafo 1, fecha_vigencia = 2005-01-01, fuente = SUNAT / El Peruano.
-/
def retencionAnualArt75X100 (uit rentaBruta : Nat) : Nat :=
  impuestoEscalaArt53X100 uit (rentaNetaPlanillaArt75 uit rentaBruta)

/-- Impuesto anual de quinta categoría expresado en céntimos enteros. -/
def impuestoAnualQuintaCentimos (uit rentaBruta gastos : Nat) : MontoCentimos :=
  desdeX100 (impuestoAnualQuintaX100 uit rentaBruta gastos)

/-- Retención anual proyectada bajo el Art. 75° expresada en céntimos enteros. -/
def retencionAnualArt75Centimos (uit rentaBruta : Nat) : MontoCentimos :=
  desdeX100 (retencionAnualArt75X100 uit rentaBruta)

end LexVerify.Laws.LIR_TUO
