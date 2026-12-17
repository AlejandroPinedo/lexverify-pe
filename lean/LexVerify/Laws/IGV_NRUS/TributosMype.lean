import LexVerify.Core

namespace LexVerify.Laws.IGV_NRUS

open LexVerify.Core

/-- Trazabilidad: D.L. N.° 937 (Nuevo RUS), Art. 7° (Categorías 1 y 2). -/
def refArt7_NRUS : NormRef :=
  { ley := "D.L. N.° 937 (Nuevo RUS)"
  , articulo := "Art. 7°"
  , inciso := some "Categorías 1 y 2"
  , fechaVigencia := "2004-01-01"
  , fuente := "SUNAT / SPIJ / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 055-99-EF (TUO IGV) y Ley N.° 29666, Art. 17° (16% IGV + 2% IPM). -/
def refArt17_IGV : NormRef :=
  { ley := "D.S. N.° 055-99-EF (TUO IGV)"
  , articulo := "Art. 17°"
  , inciso := none
  , fechaVigencia := "2011-03-01"
  , fuente := "SUNAT / SPIJ / El Peruano"
  }

/-- Tasa combinada vigente de IGV (16%) + IPM (2%) = 18%. -/
def tasaCombinadaIGVPct : Nat := 18

/-- Cuota fija mensual en céntimos del Nuevo RUS (Art. 7°); `none` si excede S/ 8,000.00. -/
def cuotaNuevoRusCentimosArt7 (ingresosMensualesCentimos : MontoCentimos) : Option MontoCentimos :=
  if ingresosMensualesCentimos ≤ 500000 then
    some 2000
  else if ingresosMensualesCentimos ≤ 800000 then
    some 5000
  else
    none

/-- Débito bruto mensual del IGV-IPM (18%) en céntimos sobre ventas gravadas (Art. 17°). -/
def igvBrutoCentimosArt17 (ventasGravadasCentimos : MontoCentimos) : MontoCentimos :=
  (ventasGravadasCentimos * tasaCombinadaIGVPct) / 100

/-- Obligación tributaria mensual mínima (sin crédito fiscal) al permanecer o salir del Nuevo RUS. -/
def obligacionMensualBrutaCentimos (ventasMensualesCentimos : MontoCentimos) : MontoCentimos :=
  match cuotaNuevoRusCentimosArt7 ventasMensualesCentimos with
  | some cuota => cuota
  | none => igvBrutoCentimosArt17 ventasMensualesCentimos

end LexVerify.Laws.IGV_NRUS
