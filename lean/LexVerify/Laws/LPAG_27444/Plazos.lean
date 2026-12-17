import LexVerify.Core

namespace LexVerify.Laws.LPAG_27444

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 24, inc. 24.1. -/
def refArt24_1 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 24"
  , inciso := some "24.1"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 39. -/
def refArt39 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 39"
  , inciso := none
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 145, inc. 145.1. -/
def refArt145_1 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 145"
  , inciso := some "145.1"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 145, inc. 145.2. -/
def refArt145_2 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 145"
  , inciso := some "145.2"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS, Art. 218, inc. 218.2 mod. Ley N.° 31603. -/
def refArt218_2 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (mod. Ley N.° 31603)"
  , articulo := "Art. 218"
  , inciso := some "218.2"
  , fechaVigencia := "2022-11-06"
  , fuente := "SPIJ / El Peruano (Ley N.° 31603, 2022-11-05)"
  }

/--
Plazo máximo para practicar la notificación: 5 días hábiles desde la expedición.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 24, inciso = 24.1,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def plazoNotificacionHabiles : Nat := 5

/--
Plazo máximo del procedimiento de evaluación previa: 30 días hábiles.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 39, inciso = none,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def plazoMaximoProcedimientoHabiles : Nat := 30

/--
Término perentorio para interponer recursos administrativos: 15 días hábiles.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 218, inciso = 218.2,
fecha_vigencia = 2022-11-06, fuente = SPIJ / El Peruano.
-/
def plazoInterposicionRecursoHabiles : Nat := 15

/--
Recursos administrativos ordinarios previstos en el Art. 218.1.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 218, inciso = 218.1,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
inductive TipoRecurso where
  | reconsideracion
  | apelacion
  deriving Repr, DecidableEq

/--
Plazo máximo para resolver recursos tras la Ley N.° 31603:
- Reconsideración: 15 días hábiles (antes 30).
- Apelación: 30 días hábiles.
Trazabilidad: ley = Ley N.° 31603 / D.S. N.° 004-2019-JUS, articulo = Art. 218,
inciso = 218.2, fecha_vigencia = 2022-11-06, fuente = El Peruano.
-/
def plazoResolucionRecurso : TipoRecurso → Nat
  | .reconsideracion => 15
  | .apelacion => 30

/--
Plazo efectivo para configurar silencio positivo: plazo máximo + plazo de notificación (Art. 24.1).
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 199, inciso = 199.1,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def plazoEfectivoSilencioPositivo (plazoBase : Nat) : Nat :=
  plazoBase + plazoNotificacionHabiles

/--
Plazo efectivo para habilitar silencio negativo: vencimiento del plazo base sin notificación adicional.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 199, inciso = 199.3,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def plazoEfectivoSilencioNegativo (plazoBase : Nat) : Nat :=
  plazoBase

/--
Verifica si el recurso fue interpuesto dentro del plazo perentorio de 15 días hábiles.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 218, inciso = 218.2,
fecha_vigencia = 2022-11-06, fuente = SPIJ / El Peruano.
-/
def recursoEnPlazo (diasDesdeNotificacion : Nat) : Bool :=
  decide (diasDesdeNotificacion ≤ plazoInterposicionRecursoHabiles)

end LexVerify.Laws.LPAG_27444
