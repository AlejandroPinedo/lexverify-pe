import LexVerify.Core

namespace LexVerify.Laws.CodigoTributario

open LexVerify.Core

/-- Trazabilidad: D.S. N.° 133-2013-EF (TUO Código Tributario), Art. 43°. -/
def refArt43_CT : NormRef :=
  { ley := "D.S. N.° 133-2013-EF (TUO Código Tributario)"
  , articulo := "Art. 43°"
  , inciso := some "1 - 4"
  , fechaVigencia := "2013-06-23"
  , fuente := "SUNAT / MEF / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 133-2013-EF (TUO Código Tributario), Art. 137°. -/
def refArt137_CT : NormRef :=
  { ley := "D.S. N.° 133-2013-EF (TUO Código Tributario)"
  , articulo := "Art. 137°"
  , inciso := none
  , fechaVigencia := "2013-06-23"
  , fuente := "SUNAT / MEF / El Peruano"
  }

/-- Trazabilidad: D.S. N.° 133-2013-EF (TUO Código Tributario), Art. 146°. -/
def refArt146_CT : NormRef :=
  { ley := "D.S. N.° 133-2013-EF (TUO Código Tributario)"
  , articulo := "Art. 146°"
  , inciso := none
  , fechaVigencia := "2013-06-23"
  , fuente := "SUNAT / MEF / El Peruano"
  }

/--
Plazo de prescripción (en años) de la acción de la Administración Tributaria
para determinar, exigir pago y aplicar sanciones (Art. 43° inc. 1-3).
Trazabilidad: ley = D.S. N.° 133-2013-EF, articulo = Art. 43°, inciso = 1 - 3,
fecha_vigencia = 2013-06-23, fuente = SUNAT / El Peruano.
-/
def plazoPrescripcionSunatAnios (presentoDeclaracion esAgenteRetencionNoPago : Bool) : Nat :=
  if esAgenteRetencionNoPago then 10
  else if presentoDeclaracion then 4
  else 6

/--
Plazo de prescripción (en años) del contribuyente para solicitar compensación o devolución.
Trazabilidad: ley = D.S. N.° 133-2013-EF, articulo = Art. 43°, inciso = 4,
fecha_vigencia = 2013-06-23, fuente = SUNAT / El Peruano.
-/
def plazoPrescripcionDevolucionAnios : Nat := 4

/--
Plazo improrrogable para interponer recurso de reclamación tributaria: 20 días hábiles.
Trazabilidad: ley = D.S. N.° 133-2013-EF, articulo = Art. 137°, inciso = none,
fecha_vigencia = 2013-06-23, fuente = SUNAT / El Peruano.
-/
def plazoReclamacionHabiles : Nat := 20

/--
Plazo para formular apelación ante el Tribunal Fiscal y subsanar omisiones: 15 días hábiles.
Trazabilidad: ley = D.S. N.° 133-2013-EF, articulo = Art. 146°, inciso = none,
fecha_vigencia = 2013-06-23, fuente = SUNAT / El Peruano.
-/
def plazoApelacionTFHabiles : Nat := 15

/-- Verdadero si el número de años transcurridos supera el plazo legal de prescripción. -/
def prescritoEnAnio (aniosTranscurridos plazoAnios : Nat) : Bool :=
  decide (plazoAnios < aniosTranscurridos)

end LexVerify.Laws.CodigoTributario
