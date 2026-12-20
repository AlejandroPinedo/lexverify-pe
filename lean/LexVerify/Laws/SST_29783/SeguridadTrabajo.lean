import LexVerify.Core

namespace LexVerify.Laws.SST_29783

open LexVerify.Core

/-- Trazabilidad: Ley N.° 29783 (Seguridad y Salud en el Trabajo), Art. 29°. -/
def refArt29_SST29783 : NormRef :=
  { ley := "Ley N.° 29783"
  , articulo := "Art. 29°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "2011-08-21"
  , fuente := "SPIJ / MTPE / El Peruano"
  }

/-- Trazabilidad: Ley N.° 29783, Art. 34° (Reglamento Interno de SST desde 20 trabajadores). -/
def refArt34_SST29783 : NormRef :=
  { ley := "Ley N.° 29783"
  , articulo := "Art. 34°"
  , inciso := some "inciso 1"
  , fechaVigencia := "2011-08-21"
  , fuente := "SPIJ / MTPE / El Peruano"
  }

/-- Umbral de trabajadores para Comité Paritario SST y RISST: 20 trabajadores (Arts. 29° y 34°). -/
def umbralComiteSSTTrabajadores : Nat := 20

/-- Exigencia de constituir Comité Paritario SST (`≥ 20` trabajadores, Art. 29°). -/
def requiereComiteParitarioArt29 (numTrabajadores : Nat) : Bool :=
  decide (umbralComiteSSTTrabajadores ≤ numTrabajadores)

/-- Exigencia de elaborar Reglamento Interno de SST (`≥ 20` trabajadores, Art. 34°). -/
def requiereRISSTArt34 (numTrabajadores : Nat) : Bool :=
  decide (umbralComiteSSTTrabajadores ≤ numTrabajadores)

/-- Número mínimo legal de miembros del órgano SST (1 Supervisor vs 4 Comité Paritario). -/
def minimoMiembrosOrganoSST (numTrabajadores : Nat) : Nat :=
  if requiereComiteParitarioArt29 numTrabajadores then 4 else 1

end LexVerify.Laws.SST_29783
