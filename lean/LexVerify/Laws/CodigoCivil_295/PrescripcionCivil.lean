import LexVerify.Core

namespace LexVerify.Laws.CodigoCivil_295

open LexVerify.Core

/-- Trazabilidad: Decreto Legislativo N.° 295 (Código Civil), Art. 2001°. -/
def refArt2001_CC : NormRef :=
  { ley := "Decreto Legislativo N.° 295"
  , articulo := "Art. 2001°"
  , inciso := some "incisos 1, 3 y 4"
  , fechaVigencia := "1984-11-14"
  , fuente := "SPIJ / El Peruano"
  }

/-- Pretensiones civiles típicas reguladas en el Art. 2001° del Código Civil. -/
inductive PretensionCivil where
  | accionPersonal
  | accionReal
  | nulidadActoJuridico
  | serviciosNoLaborales
  | anulabilidad
  | revocatoria
  | indemnizacionExtracontractual
  deriving Repr, DecidableEq

/-- Plazo de prescripción extintiva en años (Art. 2001° CC). -/
def plazoPrescripcionAniosArt2001 : PretensionCivil → Nat
  | .accionPersonal => 10
  | .accionReal => 10
  | .nulidadActoJuridico => 10
  | .serviciosNoLaborales => 3
  | .anulabilidad => 2
  | .revocatoria => 2
  | .indemnizacionExtracontractual => 2

/-- Diferencia absoluta en años entre responsabilidad contractual (10) y extracontractual (2). -/
def brechaResponsabilidadDanioAnios : Nat :=
  plazoPrescripcionAniosArt2001 .accionPersonal -
    plazoPrescripcionAniosArt2001 .indemnizacionExtracontractual

end LexVerify.Laws.CodigoCivil_295
