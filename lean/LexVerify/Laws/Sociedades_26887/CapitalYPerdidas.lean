import LexVerify.Core

namespace LexVerify.Laws.Sociedades_26887

open LexVerify.Core

/-- Trazabilidad: Ley N.° 26887 (Ley General de Sociedades), Art. 220° (Reducción obligatoria). -/
def refArt220_LGS : NormRef :=
  { ley := "Ley N.° 26887"
  , articulo := "Art. 220°"
  , inciso := some "inciso 1"
  , fechaVigencia := "1998-01-01"
  , fuente := "SPIJ / SUNARP / El Peruano"
  }

/-- Trazabilidad: Ley N.° 26887, Art. 229° (Reserva legal 10% hasta 1/5 capital). -/
def refArt229_LGS : NormRef :=
  { ley := "Ley N.° 26887"
  , articulo := "Art. 229°"
  , inciso := some "inciso 1"
  , fechaVigencia := "1998-01-01"
  , fuente := "SPIJ / SUNARP / El Peruano"
  }

/-- Trazabilidad: Ley N.° 26887, Art. 407° (Disolución por patrimonio < 1/3 del capital). -/
def refArt407_LGS : NormRef :=
  { ley := "Ley N.° 26887"
  , articulo := "Art. 407°"
  , inciso := some "inciso 1"
  , fechaVigencia := "1998-01-01"
  , fuente := "SPIJ / SUNARP / El Peruano"
  }

/-- Detracción anual mínima para reserva legal (10% utilidad hasta 20% del capital, Art. 229°). -/
def reservaLegalAnualCentimosArt229 (utilidadNeta capital reservaActual : MontoCentimos) :
    MontoCentimos :=
  min (utilidadNeta / 10) (capital / 5 - reservaActual)

/-- Verifica reducción obligatoria del capital cuando pérdidas > 50% (`2 * patrimonio < capital`, Art. 220°). -/
def requiereReduccionObligatoriaArt220 (capital patrimonioNeto : MontoCentimos) : Bool :=
  decide (2 * patrimonioNeto < capital)

/-- Verifica causal de disolución por pérdidas (`3 * patrimonio < capital`, Art. 407°). -/
def causalDisolucionPorPerdidasArt407 (capital patrimonioNeto : MontoCentimos) : Bool :=
  decide (3 * patrimonioNeto < capital)

end LexVerify.Laws.Sociedades_26887
