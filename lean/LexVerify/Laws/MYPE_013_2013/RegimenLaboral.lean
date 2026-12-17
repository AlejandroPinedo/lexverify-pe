import LexVerify.Core

namespace LexVerify.Laws.MYPE_013_2013

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 013-2013-PRODUCE (TUO Ley MYPE), Art. 5°. -/
def refArt5_MYPE : NormRef :=
  { ley := "D.S. N.° 013-2013-PRODUCE (TUO Ley MYPE)"
  , articulo := "Art. 5°"
  , inciso := some "1 y 2"
  , fechaVigencia := "2013-12-29"
  , fuente := "SPIJ / PRODUCE / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 013-2013-PRODUCE (TUO Ley MYPE), Art. 56°. -/
def refArt56_MYPE : NormRef :=
  { ley := "D.S. N.° 013-2013-PRODUCE (TUO Ley MYPE)"
  , articulo := "Art. 56°"
  , inciso := some "1 y 2"
  , fechaVigencia := "2013-12-29"
  , fuente := "SPIJ / PRODUCE / El Peruano"
  }

/-- Clasificación empresarial peruana (MYPE Art. 5° vs Régimen General D.L. 728). -/
inductive RegimenEmpresarial where
  | microempresa
  | pequenaEmpresa
  | regimenGeneral
  deriving Repr, DecidableEq

/--
Clasifica la empresa según ventas anuales en UIT (Art. 5° D.S. 013-2013-PRODUCE):
- Microempresa: ≤ 150 UIT
- Pequeña empresa: > 150 UIT hasta 1,700 UIT
- Régimen General: > 1,700 UIT
Trazabilidad: ley = D.S. N.° 013-2013-PRODUCE, articulo = Art. 5°, inciso = 1 y 2,
fecha_vigencia = 2013-12-29, fuente = SPIJ / PRODUCE.
-/
def clasificarEmpresaArt5 (uit ventasAnuales : MontoCentimos) : RegimenEmpresarial :=
  if ventasAnuales ≤ multiplosUIT 150 uit then .microempresa
  else if ventasAnuales ≤ multiplosUIT 1700 uit then .pequenaEmpresa
  else .regimenGeneral

/--
Remuneraciones diarias de indemnización por año completo de servicios:
- Microempresa (Art. 56°): 10 días/año
- Pequeña empresa (Art. 56°): 20 días/año
- Régimen General (D.L. 728 Art. 38°, 1.5 meses = 45 días/año)
-/
def indemnizacionDiariaPorAnio : RegimenEmpresarial → Nat
  | .microempresa => 10
  | .pequenaEmpresa => 20
  | .regimenGeneral => 45

/--
Tope máximo de indemnización expresado en remuneraciones diarias:
- Microempresa (Art. 56°): 90 días
- Pequeña empresa (Art. 56°): 120 días
- Régimen General (D.L. 728 Art. 38°, 12 meses = 360 días)
-/
def topeIndemnizacionDias : RegimenEmpresarial → Nat
  | .microempresa => 90
  | .pequenaEmpresa => 120
  | .regimenGeneral => 360

/-- Indemnización por despido injustificado expresada en días de remuneración. -/
def indemnizacionDespidoDias (r : RegimenEmpresarial) (aniosCompletos : Nat) : Nat :=
  min (indemnizacionDiariaPorAnio r * aniosCompletos) (topeIndemnizacionDias r)

end LexVerify.Laws.MYPE_013_2013
