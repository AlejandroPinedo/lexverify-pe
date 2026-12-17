import LexVerify.Core

namespace LexVerify.Laws.CodigoPenal_635

open LexVerify.Core

/-- Trazabilidad: Decreto Legislativo N.° 635 (Código Penal), Art. 80°. -/
def refArt80_CP : NormRef :=
  { ley := "Decreto Legislativo N.° 635"
  , articulo := "Art. 80°"
  , inciso := none
  , fechaVigencia := "1991-04-08"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: Código Penal, Art. 83° (prescripción extraordinaria = 1.5x ordinaria). -/
def refArt83_CP : NormRef :=
  { ley := "Decreto Legislativo N.° 635"
  , articulo := "Art. 83°"
  , inciso := none
  , fechaVigencia := "1991-04-08"
  , fuente := "SPIJ / El Peruano"
  }

/-- Trazabilidad: Código Penal, Art. 84° modificado por Ley N.° 31751 (tope 1 año de suspensión). -/
def refArt84_CP_Ley31751 : NormRef :=
  { ley := "Ley N.° 31751 (mod. D.L. N.° 635)"
  , articulo := "Art. 84°"
  , inciso := none
  , fechaVigencia := "2023-05-26"
  , fuente := "SPIJ / El Peruano"
  }

/-- Tope máximo ordinario para pena temporal: 20 años = 240 meses (Art. 80°). -/
def topeOrdinarioMesesArt80 : Nat := 240

/-- Tope legal único de suspensión incorporado por la Ley N.° 31751: 1 año = 12 meses. -/
def topeSuspensionMesesLey31751 : Nat := 12

/-- Plazo ordinario de prescripción penal en meses (Art. 80° CP). -/
def prescripcionOrdinariaMesesArt80 (penaMaximaAnios : Nat) : Nat :=
  min (penaMaximaAnios * 12) topeOrdinarioMesesArt80

/-- Plazo extraordinario de prescripción penal en meses: 1.5x el ordinario (Art. 83° CP). -/
def prescripcionExtraordinariaMesesArt83 (penaMaximaAnios : Nat) : Nat :=
  (prescripcionOrdinariaMesesArt80 penaMaximaAnios * 3) / 2

/-- Tiempo total máximo de persecución penal sumando el tope de suspensión de 12 meses (Art. 84°). -/
def techoTotalConSuspensionMesesArt84 (penaMaximaAnios suspensionRequeridaMeses : Nat) : Nat :=
  prescripcionExtraordinariaMesesArt83 penaMaximaAnios +
    min suspensionRequeridaMeses topeSuspensionMesesLey31751

end LexVerify.Laws.CodigoPenal_635
