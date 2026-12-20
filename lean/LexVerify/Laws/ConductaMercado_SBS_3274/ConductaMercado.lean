import LexVerify.Core

namespace LexVerify.Laws.ConductaMercado_SBS_3274

open LexVerify.Core

/-- Trazabilidad: Resolución SBS N.° 3274-2017, Art. 29° (Pago anticipado y adelanto de cuotas). -/
def refArt29_SBS3274 : NormRef :=
  { ley := "Resolución SBS N.° 3274-2017"
  , articulo := "Art. 29°"
  , inciso := some "incisos 1, 2 y 3"
  , fechaVigencia := "2017-08-21"
  , fuente := "SBS / Diario Oficial El Peruano"
  }

/-- Trazabilidad: Resolución SBS N.° 3274-2017, Art. 33° (Preaviso 45 días vs excepción prudencial). -/
def refArt33_SBS3274 : NormRef :=
  { ley := "Resolución SBS N.° 3274-2017"
  , articulo := "Art. 33°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "2017-08-21"
  , fuente := "SBS / Diario Oficial El Peruano"
  }

/-- Trazabilidad: Resolución SBS N.° 3274-2017, Art. 34° (Cronograma recalculado 45 días). -/
def refArt34_SBS3274 : NormRef :=
  { ley := "Resolución SBS N.° 3274-2017"
  , articulo := "Art. 34°"
  , inciso := some "inciso 1"
  , fechaVigencia := "2017-08-21"
  , fuente := "SBS / Diario Oficial El Peruano"
  }

/-- Régimen de imputación para pagos por encima de la cuota exigible (Art. 29°). -/
inductive ClasificacionPagoExtra where
  | adelantoCuotas
  | pagoAnticipado
  deriving Repr, DecidableEq

/-- Umbral de cuotas para calificar automáticamente como pago anticipado: > 2 cuotas (Art. 29°). -/
def umbralCuotasPagoAnticipado : Nat := 2

/-- Plazo supletorio del cliente para elegir reducción de plazo o cuota: 15 días (Art. 29°). -/
def plazoReglaSupletoriaDias : Nat := 15

/-- Imputación por defecto según monto pagado en céntimos frente a `2 * cuota` e instrucción expresa. -/
def clasificarPagoPorDefectoArt29 (cuotaExigible pagoRealizado : MontoCentimos)
    (instruccionExpresaAnticipado : Bool) : ClasificacionPagoExtra :=
  if instruccionExpresaAnticipado || decide (pagoRealizado > umbralCuotasPagoAnticipado * cuotaExigible) then
    .pagoAnticipado
  else
    .adelantoCuotas

/-- Determina si la imputación reduce capital e intereses futuros no devengados. -/
def reduceInteresesFuturosArt29 : ClasificacionPagoExtra → Bool
  | .pagoAnticipado => true
  | .adelantoCuotas => false

/-- Preaviso mínimo ordinario de modificación contractual: 45 días calendario (Arts. 33° y 34°). -/
def preavisoGeneralDiasArt33 : Nat := 45

/-- Preaviso efectivo exigible en días según exista o no causal prudencial sin preaviso. -/
def preavisoEfectivoDiasArt33 (causalPrudencialSinPreaviso : Bool) : Nat :=
  if causalPrudencialSinPreaviso then 0 else preavisoGeneralDiasArt33

/-- Verifica si el cliente goza de la ventana mínima legal de 45 días de preaviso. -/
def requierePreaviso45DiasArt33 (causalPrudencialSinPreaviso : Bool) : Bool :=
  decide (preavisoEfectivoDiasArt33 causalPrudencialSinPreaviso ≥ 45)

end LexVerify.Laws.ConductaMercado_SBS_3274
