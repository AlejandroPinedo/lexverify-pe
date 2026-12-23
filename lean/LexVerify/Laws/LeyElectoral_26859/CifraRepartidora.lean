import LexVerify.Core
import LexVerify.Laws.LeyElectoral_26859.VallaElectoral

namespace LexVerify.Laws.LeyElectoral_26859

open LexVerify.Core

/-- Trazabilidad: Ley N.° 26859 (Ley Orgánica de Elecciones), Art. 30° (Cifra Repartidora / D'Hondt). -/
def refArt30_LOE : NormRef :=
  { ley := "Ley N.° 26859"
  , articulo := "Art. 30°"
  , inciso := some "método cifra repartidora"
  , fechaVigencia := "1997-10-02"
  , fuente := "SPIJ / JNE / El Peruano"
  }

/-- Filtra los votos de listas según barrera nacional del 5% (las excluidas pasan a 0 votos). -/
def filtrarPorValla5Pct (votos : List Nat) : List Nat :=
  let total := votos.sum
  votos.map (fun v => if superaValla5PctArt20 v total then v else 0)

/-- Selecciona el índice del cociente D'Hondt máximo `v / (s + 1)` con comparación entera exacta. -/
def indiceMaximoCociente (votos escanos : List Nat) : Nat :=
  let pairs := votos.zip escanos
  let rec go (idx bestIdx bestV bestS : Nat) : List (Nat × Nat) → Nat
    | [] => bestIdx
    | (v, s) :: rest =>
      if idx == 0 then
        go 1 0 v s rest
      else if v * (bestS + 1) > bestV * (s + 1) then
        go (idx + 1) idx v s rest
      else
        go (idx + 1) bestIdx bestV bestS rest
  go 0 0 0 0 pairs

/-- Incrementa en 1 el contador de escaños del índice `target`. -/
def incrementarEnIndice : List Nat → Nat → List Nat
  | [], _ => []
  | x :: xs, 0 => (x + 1) :: xs
  | x :: xs, n + 1 => x :: incrementarEnIndice xs n

/-- Ejecuta `k` iteraciones de asignación de escaños por cifra repartidora (D'Hondt). -/
def asignarEscanosDHondtAux (votos escanos : List Nat) : Nat → List Nat
  | 0 => escanos
  | k + 1 =>
    if votos.sum == 0 then
      escanos
    else
      let winIdx := indiceMaximoCociente votos escanos
      asignarEscanosDHondtAux votos (incrementarEnIndice escanos winIdx) k

/-- Asigna `totalEscanos` mediante método D'Hondt exacto en enteros (Art. 30° LOE). -/
def asignarEscanosDHondt (votos : List Nat) (totalEscanos : Nat) : List Nat :=
  asignarEscanosDHondtAux votos (List.replicate votos.length 0) totalEscanos

end LexVerify.Laws.LeyElectoral_26859
