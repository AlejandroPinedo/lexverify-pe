import LexVerify.Core

namespace LexVerify.Laws.LeyElectoral_26859

open LexVerify.Core

/-- Trazabilidad: Ley N.° 26859 (Ley Orgánica de Elecciones), Art. 20° (valla electoral 5%). -/
def refArt20_LOE : NormRef :=
  { ley := "Ley N.° 26859"
  , articulo := "Art. 20°"
  , inciso := none
  , fechaVigencia := "1997-10-02"
  , fuente := "SPIJ / JNE / El Peruano"
  }

/-- Trazabilidad: Ley N.° 26859, Art. 111° (mayoría absoluta en primera vuelta presidencial). -/
def refArt111_LOE : NormRef :=
  { ley := "Ley N.° 26859"
  , articulo := "Art. 111°"
  , inciso := none
  , fechaVigencia := "1997-10-02"
  , fuente := "SPIJ / JNE / El Peruano"
  }

/-- Verifica si una lista alcanza al menos el 5% de los votos válidos (`20 * votos ≥ total`, Art. 20°). -/
def superaValla5PctArt20 (votosLista votosValidosTotales : Nat) : Bool :=
  decide (0 < votosValidosTotales ∧ 20 * votosLista ≥ votosValidosTotales)

/-- Verifica si una fórmula gana en primera vuelta presidencial (`> 50%`, Art. 111°). -/
def ganaEnPrimeraVueltaArt111 (votosFormula votosValidosTotales : Nat) : Bool :=
  decide (0 < votosValidosTotales ∧ 2 * votosFormula > votosValidosTotales)

/-- Cuenta cuántas listas de un escrutinio superan la barrera porcentual del 5%. -/
def cuantasSuperanVallaArt20 (votosPorLista : List Nat) (votosValidosTotales : Nat) : Nat :=
  (votosPorLista.filter (fun v => superaValla5PctArt20 v votosValidosTotales)).length

end LexVerify.Laws.LeyElectoral_26859
