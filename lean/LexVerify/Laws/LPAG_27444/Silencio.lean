import LexVerify.Core
import LexVerify.Laws.LPAG_27444.Plazos

namespace LexVerify.Laws.LPAG_27444

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 35, inc. 35.1.1. -/
def refArt35_1_1 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 35"
  , inciso := some "35.1.1"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 35, inc. 35.1.2. -/
def refArt35_1_2 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 35"
  , inciso := some "35.1.2"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 38, inc. 38.1. -/
def refArt38_1 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 38"
  , inciso := some "38.1"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley N.° 27444), Art. 38, inc. 38.2. -/
def refArt38_2 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 38"
  , inciso := some "38.2"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 199, inc. 199.1. -/
def refArt199_1 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 199"
  , inciso := some "199.1"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 199, inc. 199.3. -/
def refArt199_3 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 199"
  , inciso := some "199.3"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 199, inc. 199.6. -/
def refArt199_6 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 199"
  , inciso := some "199.6"
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 004-2019-JUS (TUO Ley 27444), Art. 225. -/
def refArt225 : NormRef :=
  { ley := "D.S. N.° 004-2019-JUS (TUO Ley N.° 27444)"
  , articulo := "Art. 225"
  , inciso := none
  , fechaVigencia := "2019-01-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Caracterización normativa de un recurso administrativo para evaluar el silencio aplicable. -/
structure CasoRecurso where
  recurso : TipoRecurso
  esSancionador : Bool
  optoSilencioNegativoPrevio : Bool
  afectaInteresPublicoArt38_1 : Bool
  esContraDesestimacion : Bool
  deriving Repr, DecidableEq

/--
Regla de silencio administrativo en primera instancia (Art. 35.1.1 vs Art. 38.1).
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Arts. 35 y 38,
inciso = 35.1.1 / 38.1, fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def evaluarSilencioPrimeraInstancia (afectaArt38_1 : Bool) : TipoSilencio :=
  if afectaArt38_1 then .negativo else .positivo

/--
Supuesto de silencio positivo en recursos: impugnación de desestimación tras optar por silencio negativo.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 35, inciso = 35.1.2,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def aplicaPositivoArt35_1_2 (c : CasoRecurso) : Bool :=
  c.esContraDesestimacion && c.optoSilencioNegativoPrevio

/--
Supuesto de silencio negativo en recursos cuando incide en bienes jurídicos protegidos del Art. 38.1.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 38, inciso = 38.2,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def aplicaNegativoArt38_2 (c : CasoRecurso) : Bool :=
  c.esContraDesestimacion && c.afectaInteresPublicoArt38_1

/--
En procedimientos sancionadores, el recurso inicial contra sanción queda sujeto a silencio negativo.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 199, inciso = 199.6,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def aplicaNegativoArt199_6 (c : CasoRecurso) : Bool :=
  c.esSancionador && !c.optoSilencioNegativoPrevio

/--
En procedimientos sancionadores, si el administrado ya optó por silencio negativo, aplica silencio positivo en siguientes instancias.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 199, inciso = 199.6,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def aplicaPositivoArt199_6 (c : CasoRecurso) : Bool :=
  c.esSancionador && c.optoSilencioNegativoPrevio

/--
Evaluación literal del Art. 225 (remisión conjunta a Art. 38 y Art. 35.1.2 sin regla de precedencia).
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 225, inciso = none,
fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def evaluarSilencioRecursoArt225 (c : CasoRecurso) : ResultadoNormativo TipoSilencio :=
  match aplicaPositivoArt35_1_2 c, aplicaNegativoArt38_2 c with
  | true, false => .valido .positivo
  | false, true => .valido .negativo
  | true, true =>
      .contradiccion
        "Colisión entre Art. 35.1.2 (silencio positivo por opción previa) y Art. 38.2 (silencio negativo por interés público) en la remisión del Art. 225."
  | false, false =>
      .vacioLegal
        "Vacío en Art. 225: la remisión a Art. 38.2 y Art. 35.1.2 no cubre recursos contra resolución expresa favorable ni casos sin opción previa fuera del Art. 38.1."

/--
Determina el estado del silencio administrativo en un día hábil transcurrido dado.
Trazabilidad: ley = D.S. N.° 004-2019-JUS, articulo = Art. 199 y Art. 24,
inciso = 199.1 / 199.3 / 24.1, fecha_vigencia = 2019-01-26, fuente = SPIJ / El Peruano.
-/
def estadoSilencioEnDia (tipo : TipoSilencio) (plazoBase diasTranscurridos : Nat) :
    ResultadoSilencio :=
  match tipo with
  | .positivo =>
      if plazoVencido diasTranscurridos (plazoEfectivoSilencioPositivo plazoBase) then
        .aprobadoPorSilencioPositivo
      else
        .pendiente
  | .negativo =>
      if plazoVencido diasTranscurridos (plazoEfectivoSilencioNegativo plazoBase) then
        .habilitadoSilencioNegativo
      else
        .pendiente

end LexVerify.Laws.LPAG_27444
