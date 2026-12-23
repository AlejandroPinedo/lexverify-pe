import LexVerify.Core

namespace LexVerify.Laws.ResponsabilidadFiscal_1276

open LexVerify.Core

/-- Trazabilidad: Decreto Legislativo N.° 1276, Art. 6° (Reglas macrofiscales SPNF). -/
def refArt6_DL1276 : NormRef :=
  { ley := "Decreto Legislativo N.° 1276"
  , articulo := "Art. 6°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "2016-12-24"
  , fuente := "SPIJ / MEF / Consejo Fiscal / El Peruano"
  }

/-- Techo legal de deuda pública bruta del SPNF como porcentaje del PBI: 30% (Art. 6°). -/
def techoDeudaPctPBIArt6 : Nat := 30

/-- Techo legal de déficit fiscal anual del SPNF como porcentaje del PBI: 1% (Art. 6°). -/
def techoDeficitPctPBIArt6 : Nat := 1

/-- Verifica cumplimiento de la regla de deuda pública (`100 * deuda ≤ 30 * pbi`). -/
def cumpleReglaDeudaArt6 (pbi deuda : Nat) : Bool :=
  decide (0 < pbi ∧ 100 * deuda ≤ techoDeudaPctPBIArt6 * pbi)

/-- Verifica cumplimiento de la regla de déficit anual (`100 * deficit ≤ 1 * pbi`). -/
def cumpleReglaDeficitArt6 (pbi deficit : Nat) : Bool :=
  decide (0 < pbi ∧ 100 * deficit ≤ techoDeficitPctPBIArt6 * pbi)

end LexVerify.Laws.ResponsabilidadFiscal_1276
