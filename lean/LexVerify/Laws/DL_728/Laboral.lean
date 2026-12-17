import LexVerify.Core

namespace LexVerify.Laws.DL_728

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 003-97-TR (TUO D.L. N.° 728), Art. 10°. -/
def refArt10_DL728 : NormRef :=
  { ley := "D.S. N.° 003-97-TR (TUO D.L. N.° 728)"
  , articulo := "Art. 10°"
  , inciso := some "a y b"
  , fechaVigencia := "1997-03-28"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 003-97-TR (TUO D.L. N.° 728), Art. 34°. -/
def refArt34_DL728 : NormRef :=
  { ley := "D.S. N.° 003-97-TR (TUO D.L. N.° 728)"
  , articulo := "Art. 34°"
  , inciso := none
  , fechaVigencia := "1997-03-28"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 003-97-TR (TUO D.L. N.° 728), Art. 36°. -/
def refArt36_DL728 : NormRef :=
  { ley := "D.S. N.° 003-97-TR (TUO D.L. N.° 728)"
  , articulo := "Art. 36°"
  , inciso := none
  , fechaVigencia := "1997-03-28"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 003-97-TR (TUO D.L. N.° 728), Art. 38°. -/
def refArt38_DL728 : NormRef :=
  { ley := "D.S. N.° 003-97-TR (TUO D.L. N.° 728)"
  , articulo := "Art. 38°"
  , inciso := none
  , fechaVigencia := "1997-03-28"
  , fuente := "SPIJ / El Peruano"
  }

/-- Categoría laboral para determinar el tope máximo del período de prueba (Art. 10°). -/
inductive CategoriaTrabajador where
  | ordinario
  | calificadoConfianza
  | direccion
  deriving Repr, DecidableEq

/--
Duración máxima del período de prueba en meses según categoría del trabajador.
Trazabilidad: ley = D.S. N.° 003-97-TR, articulo = Art. 10°, inciso = a y b,
fecha_vigencia = 1997-03-28, fuente = SPIJ / El Peruano.
-/
def periodoPruebaMeses : CategoriaTrabajador → Nat
  | .ordinario => 3
  | .calificadoConfianza => 6
  | .direccion => 12

/--
Plazo de caducidad para accionar por despido arbitrario, nulidad o hostilidad: 30 días naturales.
Trazabilidad: ley = D.S. N.° 003-97-TR, articulo = Art. 36°, inciso = none,
fecha_vigencia = 1997-03-28, fuente = SPIJ / El Peruano.
-/
def plazoCaducidadNaturales : Nat := 30

/--
Indemnización por despido arbitrario: 1.5 remuneraciones mensuales por año completo
(fracciones por dozavos = 3/24 por mes), con tope de 12 remuneraciones y sujeta a
haber superado el período de prueba.
Trazabilidad: ley = D.S. N.° 003-97-TR, articulo = Arts. 34° y 38°, inciso = none,
fecha_vigencia = 1997-03-28, fuente = SPIJ / El Peruano.
-/
def indemnizacionDespidoArbitrario (remMes : MontoCentimos) (mesesServicio : Nat)
    (superoPrueba : Bool) : MontoCentimos :=
  if !superoPrueba then 0
  else min ((3 * remMes * mesesServicio) / 24) (12 * remMes)

/--
Cuenta los días hábiles semanales (lunes a viernes, sin feriados) contenidos en `n` días naturales.
Modela la divergencia frente al cómputo por días hábiles judiciales.
-/
def diasHabilesEnPeriodo : Nat → Nat
  | 0 => 0
  | n + 1 =>
      diasHabilesEnPeriodo n + (if esDiaHabilSemanal [] n then 1 else 0)

end LexVerify.Laws.DL_728
