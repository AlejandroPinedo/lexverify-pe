import LexVerify.Core

namespace LexVerify.Laws.RNT_MTC

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 016-2009-MTC (TUO RNT), Art. 296°. -/
def refArt296_RNT : NormRef :=
  { ley := "D.S. N.° 016-2009-MTC (TUO RNT)"
  , articulo := "Art. 296°"
  , inciso := none
  , fechaVigencia := "2009-07-21"
  , fuente := "SPIJ / SUTRAN / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 016-2009-MTC (TUO RNT), Art. 311°, inc. 1. -/
def refArt311_RNT : NormRef :=
  { ley := "D.S. N.° 016-2009-MTC (TUO RNT)"
  , articulo := "Art. 311°"
  , inciso := some "1.1 - 1.3"
  , fechaVigencia := "2009-07-21"
  , fuente := "SPIJ / SUTRAN / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 016-2009-MTC (TUO RNT), Art. 313°, inc. 1. -/
def refArt313_RNT : NormRef :=
  { ley := "D.S. N.° 016-2009-MTC (TUO RNT)"
  , articulo := "Art. 313°"
  , inciso := some "1.1 - 1.3"
  , fechaVigencia := "2009-07-21"
  , fuente := "SPIJ / SUTRAN / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 016-2009-MTC (TUO RNT), Art. 336°, inc. 1. -/
def refArt336_RNT : NormRef :=
  { ley := "D.S. N.° 016-2009-MTC (TUO RNT)"
  , articulo := "Art. 336°"
  , inciso := some "1.1 - 1.2"
  , fechaVigencia := "2009-07-21"
  , fuente := "SPIJ / SUTRAN / El Peruano"
  }

/--
Calificación pecuniaria de infracciones de tránsito según Art. 296° y Art. 311°.
Trazabilidad: ley = D.S. N.° 016-2009-MTC, articulo = Arts. 296° y 311°,
inciso = 1.1 - 1.3, fecha_vigencia = 2009-07-21, fuente = SPIJ / SUTRAN.
-/
inductive GravedadTransito where
  | leve
  | grave
  | muyGrave12
  | muyGrave24
  | muyGrave50
  | muyGrave100
  deriving Repr, DecidableEq

/-- Porcentaje de la UIT aplicable según la gravedad de la infracción (Art. 311°). -/
def porcentajeUITArt311 : GravedadTransito → Nat
  | .leve => 4
  | .grave => 8
  | .muyGrave12 => 12
  | .muyGrave24 => 24
  | .muyGrave50 => 50
  | .muyGrave100 => 100

/-- Monto base de la multa en céntimos según valor de la UIT (Art. 311°). -/
def multaBaseCentimos (uit : UITCentimos) (g : GravedadTransito) : MontoCentimos :=
  (porcentajeUITArt311 g * uit) / 100

/-- Sanciones no pecuniarias por acumulación de 100 puntos firmes (Art. 313°). -/
inductive SancionPuntos where
  | sinSancion
  | suspension6Meses
  | suspension12Meses
  | cancelacionDefinitiva
  deriving Repr, DecidableEq

/--
Determina la sanción no pecuniaria por acumulación de puntos (Art. 313° inc. 1).
Trazabilidad: ley = D.S. N.° 016-2009-MTC, articulo = Art. 313°, inciso = 1.1 - 1.3,
fecha_vigencia = 2009-07-21, fuente = SPIJ / SUTRAN / El Peruano.
-/
def evaluarSancionPuntosArt313 (puntos acumulados100Previos : Nat) : SancionPuntos :=
  if puntos < 100 then .sinSancion
  else
    match acumulados100Previos with
    | 0 => .suspension6Meses
    | 1 => .suspension12Meses
    | _ => .cancelacionDefinitiva

/--
Porcentaje a abonar por reconocimiento voluntario según día hábil desde el día siguiente
a la notificación (Art. 336° inc. 1):
- Días 1 a 5 hábiles: 17%
- Desde el día 6 hábil hasta antes de resolución sancionadora: 33%
- Día 0 (mismo día de notificación): vacío literal en la redacción "a partir del día siguiente".
Trazabilidad: ley = D.S. N.° 016-2009-MTC, articulo = Art. 336°, inciso = 1.1 - 1.2,
fecha_vigencia = 2009-07-21, fuente = SPIJ / SUTRAN / El Peruano.
-/
def evaluarProntoPagoArt336 (diaHabil : Nat) (esExceptuada : Bool) : ResultadoNormativo Nat :=
  if esExceptuada then
    .valido 100
  else if diaHabil = 0 then
    .vacioLegal
      "El Art. 336 inc. 1.1 inicia el cómputo desde el día hábil siguiente (día 1), dejando el día 0 sin cobertura literal."
  else if diaHabil ≤ 5 then
    .valido 17
  else
    .valido 33

/-- Monto efectivo en céntimos aplicando el porcentaje correspondiente del Art. 336°. -/
def montoProntoPagoCentimos (uit : UITCentimos) (g : GravedadTransito) (porcentaje : Nat) :
    MontoCentimos :=
  (multaBaseCentimos uit g * porcentaje) / 100

end LexVerify.Laws.RNT_MTC
