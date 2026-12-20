import LexVerify.Core

namespace LexVerify.Laws.LibreCompetencia_1034

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 030-2019-PCM (TUO D.L. N.° 1034), Art. 46°. -/
def refArt46_DL1034 : NormRef :=
  { ley := "D.S. N.° 030-2019-PCM (TUO D.L. N.° 1034)"
  , articulo := "Art. 46°"
  , inciso := some "incisos 1, 2 y 3"
  , fechaVigencia := "2019-02-20"
  , fuente := "SPIJ / INDECOPI / El Peruano"
  }

/-- Gravedad de la infracción anticompetitiva (Art. 46°). -/
inductive GravedadCompetencia where
  | leve
  | grave
  | muyGrave
  deriving Repr, DecidableEq

/-- Tope porcentual sobre ventas o ingresos brutos anuales según gravedad (8%, 10%, 12%). -/
def topePorcentualIngresosArt46 : GravedadCompetencia → Nat
  | .leve => 8
  | .grave => 10
  | .muyGrave => 12

/-- Piso nominal en céntimos para infracción muy grave (> 1,000 UIT, Art. 46° num. 3). -/
def pisoMuyGraveCentimosArt46 (uit : UITCentimos) : MontoCentimos :=
  multiplosUIT 1000 uit

/-- Tope máximo en céntimos según porcentaje de ingresos brutos anuales (Art. 46°). -/
def topeIngresosCentimosArt46 (ingresosBrutosAnuales : MontoCentimos)
    (g : GravedadCompetencia) : MontoCentimos :=
  (ingresosBrutosAnuales * topePorcentualIngresosArt46 g) / 100

/-- Determina si la intersección `[1,000 UIT; 12% ingresos]` es vacía para una empresa dada. -/
def intervaloMuyGraveVacioArt46 (uit ingresosBrutosAnuales : MontoCentimos) : Bool :=
  decide (topeIngresosCentimosArt46 ingresosBrutosAnuales .muyGrave < pisoMuyGraveCentimosArt46 uit)

end LexVerify.Laws.LibreCompetencia_1034
