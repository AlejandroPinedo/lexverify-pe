import LexVerify.Core

namespace LexVerify.Laws.Contrataciones_32069

open LexVerify.Core

/-- Trazabilidad: Ley N.° 32069 (Ley General de Contrataciones Públicas), Art. 34°. -/
def refArt34_Ley32069 : NormRef :=
  { ley := "Ley N.° 32069"
  , articulo := "Art. 34°"
  , inciso := none
  , fechaVigencia := "2025-04-22"
  , fuente := "SPIJ / OECE / El Peruano"
  }

/-- Trazabilidad: Ley N.° 32069, Art. 72° (exclusión de apelación en contratos menores). -/
def refArt72_Ley32069 : NormRef :=
  { ley := "Ley N.° 32069"
  , articulo := "Art. 72°"
  , inciso := none
  , fechaVigencia := "2025-04-22"
  , fuente := "SPIJ / OECE / El Peruano"
  }

/-- Trazabilidad: Ley N.° 32069, Art. 73° (plazos hábiles y tope de penalidad 10%). -/
def refArt73_Ley32069 : NormRef :=
  { ley := "Ley N.° 32069"
  , articulo := "Art. 73°"
  , inciso := none
  , fechaVigencia := "2025-04-22"
  , fuente := "SPIJ / OECE / El Peruano"
  }

/-- Umbral legal de contratos menores: 8 UIT (Art. 34°). -/
def umbralContratoMenorUIT : Nat := 8

/-- Determina si la contratación califica como contrato menor (≤ 8 UIT, Art. 34°). -/
def esContratoMenorArt34 (uit montoContrato : MontoCentimos) : Bool :=
  decide (montoContrato ≤ multiplosUIT umbralContratoMenorUIT uit)

/-- Procede recurso de apelación precontractual únicamente cuando supera 8 UIT (Art. 72°). -/
def procedeApelacionPrecontractualArt72 (uit montoContrato : MontoCentimos) : Bool :=
  !esContratoMenorArt34 uit montoContrato

/-- Límite máximo de penalidades acumuladas: 10% del monto vigente del contrato. -/
def topePenalidadCentimos (montoContrato : MontoCentimos) : MontoCentimos :=
  montoContrato / 10

end LexVerify.Laws.Contrataciones_32069
