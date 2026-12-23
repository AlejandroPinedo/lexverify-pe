import LexVerify.Core

namespace LexVerify.Laws.BCRP_26123

open LexVerify.Core

/-- Trazabilidad: Decreto Ley N.° 26123 (Ley Orgánica del BCRP), Art. 61°. -/
def refArt61_BCRP : NormRef :=
  { ley := "Decreto Ley N.° 26123"
  , articulo := "Art. 61°"
  , inciso := some "inciso 1"
  , fechaVigencia := "1993-01-01"
  , fuente := "BCRP / SPIJ / El Peruano"
  }

/-- Trazabilidad: Decreto Ley N.° 26123 (Ley Orgánica del BCRP), Art. 77°. -/
def refArt77_BCRP : NormRef :=
  { ley := "Decreto Ley N.° 26123"
  , articulo := "Art. 77°"
  , inciso := some "inciso 1"
  , fechaVigencia := "1993-01-01"
  , fuente := "BCRP / SPIJ / El Peruano"
  }

/-- Tope anual de compra secundaria de valores del Tesoro: 5% de la base monetaria (Art. 61°). -/
def topeAnualCompraTesoroPctArt61 : Nat := 5

/-- Prohibición de financiamiento monetario directo al Tesoro Público (Art. 77°). -/
def prohibeFinanciamientoDirectoArt77 : Bool := true

/-- Verifica si la compra secundaria anual respeta el tope del 5% de la base monetaria. -/
def compraAnualPermitidaArt61 (baseMonetaria compra : Nat) : Bool :=
  decide (100 * compra ≤ topeAnualCompraTesoroPctArt61 * baseMonetaria)

/-- Acumulación lineal de valores del Tesoro tras varios años consecutivos en el tope legal. -/
def stockAcumuladoAnios (compraAnual anios : Nat) : Nat :=
  compraAnual * anios

end LexVerify.Laws.BCRP_26123
