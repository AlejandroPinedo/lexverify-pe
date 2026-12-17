import LexVerify.Core

namespace LexVerify.Laws.Consumidor_29571

open LexVerify.Core

/-- Trazabilidad: Ley N.° 29571, Art. 24°, inc. 24.1 mod. Ley N.° 31435. -/
def refArt24_1_Consumidor : NormRef :=
  { ley := "Ley N.° 29571 (mod. Ley N.° 31435)"
  , articulo := "Art. 24°"
  , inciso := some "24.1"
  , fechaVigencia := "2022-05-21"
  , fuente := "SPIJ / INDECOPI / El Peruano"
  }

/-- Trazabilidad: Ley N.° 29571, Art. 110° (sanciones administrativas y tope microempresa). -/
def refArt110_Consumidor : NormRef :=
  { ley := "Ley N.° 29571"
  , articulo := "Art. 110°"
  , inciso := some "1 - 4"
  , fechaVigencia := "2010-10-02"
  , fuente := "SPIJ / INDECOPI / El Peruano"
  }

/--
Plazo máximo improrrogable para responder reclamos de consumo tras la Ley N.° 31435.
Trazabilidad: ley = Ley N.° 29571 (mod. Ley N.° 31435), articulo = Art. 24°,
inciso = 24.1, fecha_vigencia = 2022-05-21, fuente = SPIJ / El Peruano.
-/
def plazoRespuestaReclamoHabiles : Nat := 15

/-- Verifica si el proveedor respondió dentro de los 15 días hábiles improrrogables. -/
def reclamoRespondidoEnPlazo (diasHabiles : Nat) : Bool :=
  decide (diasHabiles ≤ plazoRespuestaReclamoHabiles)

/-- Calificación de infracciones administrativas ante INDECOPI (Art. 110°). -/
inductive GravedadConsumidor where
  | leve
  | grave
  | muyGrave
  deriving Repr, DecidableEq

/-- Tope máximo de multa en UIT según gravedad de la infracción (Art. 110°, inc. 1-3). -/
def topeMultaUITArt110 : GravedadConsumidor → Nat
  | .leve => 50
  | .grave => 150
  | .muyGrave => 450

/-- Umbral de ventas anuales para calificación como microempresa (150 UIT, TUO Ley MYPE). -/
def limiteVentasMicroempresaUIT : Nat := 150

/--
Multa máxima legal aplicable bajo el Art. 110° considerando el tope del 10% de
ingresos brutos anuales cuando el proveedor califica como microempresa (≤ 150 UIT)
y cumple las condiciones legales (ingresos acreditados, sin reincidencia ni afectación
a vida/salud/integridad).
Trazabilidad: ley = Ley N.° 29571, articulo = Art. 110°, inciso = 1 - 4,
fecha_vigencia = 2010-10-02, fuente = SPIJ / INDECOPI / El Peruano.
-/
def multaMaximaArt110 (uit ingresosAnuales : MontoCentimos) (g : GravedadConsumidor)
    (cumpleCondicionesTope : Bool) : MontoCentimos :=
  let topeGeneral := multiplosUIT (topeMultaUITArt110 g) uit
  let esMicro := decide (ingresosAnuales ≤ multiplosUIT limiteVentasMicroempresaUIT uit)
  if esMicro && cumpleCondicionesTope then
    min topeGeneral (ingresosAnuales / 10)
  else
    topeGeneral

end LexVerify.Laws.Consumidor_29571
