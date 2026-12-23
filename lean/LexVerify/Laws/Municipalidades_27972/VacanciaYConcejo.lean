import LexVerify.Core

namespace LexVerify.Laws.Municipalidades_27972

open LexVerify.Core

/-- Trazabilidad: Ley N.° 27972 (Ley Orgánica de Municipalidades), Art. 23° (Vacancia). -/
def refArt23_LOM : NormRef :=
  { ley := "Ley N.° 27972"
  , articulo := "Art. 23°"
  , inciso := some "incisos 1, 2 y 3"
  , fechaVigencia := "2003-05-28"
  , fuente := "SPIJ / JNE / El Peruano"
  }

/-- Plazo máximo para que el concejo municipal se pronuncie sobre vacancia: 30 días hábiles. -/
def plazoResolucionVacanciaHabilesArt23 : Nat := 30

/-- Plazo para interponer reconsideración o apelación ante el JNE: 15 días hábiles. -/
def plazoApelacionJNEHabilesArt23 : Nat := 15

/-- Verifica aprobación de vacancia municipal con al menos 2/3 del número legal (Art. 23°). -/
def apruebaVacanciaArt23 (miembros votosAFavor : Nat) : Bool :=
  decide (0 < miembros ∧ 3 * votosAFavor ≥ 2 * miembros)

/-- Número entero mínimo de votos exigidos para alcanzar los 2/3 redondeando hacia arriba. -/
def votosMinimosVacanciaArt23 (miembros : Nat) : Nat :=
  (2 * miembros + 2) / 3

end LexVerify.Laws.Municipalidades_27972
