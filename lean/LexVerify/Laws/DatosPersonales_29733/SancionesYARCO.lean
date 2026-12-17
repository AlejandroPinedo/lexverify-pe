import LexVerify.Core

namespace LexVerify.Laws.DatosPersonales_29733

open LexVerify.Core

/-- Trazabilidad: Ley N.° 29733 (Protección de Datos Personales), Art. 20°. -/
def refArt20_LPDP : NormRef :=
  { ley := "Ley N.° 29733"
  , articulo := "Art. 20°"
  , inciso := none
  , fechaVigencia := "2013-05-08"
  , fuente := "SPIJ / ANPDP / El Peruano"
  }

/-- Trazabilidad: Ley N.° 29733, Art. 39° (escala de multas y tope del 10% de ingresos brutos). -/
def refArt39_LPDP : NormRef :=
  { ley := "Ley N.° 29733"
  , articulo := "Art. 39°"
  , inciso := some "incisos 1-4"
  , fechaVigencia := "2013-05-08"
  , fuente := "SPIJ / ANPDP / El Peruano"
  }

/-- Derechos ARCO del titular del dato personal (Art. 20°). -/
inductive DerechoARCO where
  | informacion
  | acceso
  | rectificacionCancelacionOposicion
  deriving Repr, DecidableEq

/-- Clasificación de infracciones administrativas en la LPDP (Art. 39°). -/
inductive GravedadLPDP where
  | leve
  | grave
  | muyGrave
  deriving Repr, DecidableEq

/-- Plazo máximo de respuesta en días hábiles según derecho ARCO (Art. 20°). -/
def plazoARCODiasHabiles : DerechoARCO → Nat
  | .informacion => 8
  | .acceso => 20
  | .rectificacionCancelacionOposicion => 10

/-- Piso mínimo legal de multa en céntimos según gravedad (Art. 39°). -/
def pisoMultaCentimosArt39 (uit : UITCentimos) : GravedadLPDP → MontoCentimos
  | .leve => uit / 2
  | .grave => multiplosUIT 5 uit
  | .muyGrave => multiplosUIT 50 uit

/-- Techo máximo nominal de escala en céntimos según gravedad (Art. 39°). -/
def techoEscalaCentimosArt39 (uit : UITCentimos) : GravedadLPDP → MontoCentimos
  | .leve => multiplosUIT 5 uit
  | .grave => multiplosUIT 50 uit
  | .muyGrave => multiplosUIT 100 uit

/-- Límite del 10% de los ingresos brutos anuales del ejercicio anterior (Art. 39° num. 4). -/
def topeIngresosBrutos10Pct (ingresosBrutosAnuales : MontoCentimos) : MontoCentimos :=
  ingresosBrutosAnuales / 10

/-- Intervalo efectivo `[piso, min(techoEscala, tope10%)]` resultante de Art. 39°. -/
def intervaloMultaCentimosArt39 (uit ingresosBrutosAnuales : MontoCentimos)
    (g : GravedadLPDP) : MontoCentimos × MontoCentimos :=
  let piso := pisoMultaCentimosArt39 uit g
  let techo := min (techoEscalaCentimosArt39 uit g) (topeIngresosBrutos10Pct ingresosBrutosAnuales)
  (piso, techo)

/-- Determina si el tope de ingresos brutos vuelve vacío el intervalo sancionador (`techo < piso`). -/
def intervaloSancionEsVacioArt39 (uit ingresosBrutosAnuales : MontoCentimos)
    (g : GravedadLPDP) : Bool :=
  let par := intervaloMultaCentimosArt39 uit ingresosBrutosAnuales g
  decide (par.2 < par.1)

end LexVerify.Laws.DatosPersonales_29733
