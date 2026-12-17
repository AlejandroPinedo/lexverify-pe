import LexVerify.Core

namespace LexVerify.Laws.Constitucion_1993

open LexVerify.Core

/-- Trazabilidad: Constitución Política del Perú (1993), Art. 113° y Art. 89-A Regl. Congreso. -/
def refArt113_Const : NormRef :=
  { ley := "Constitución Política del Perú (1993)"
  , articulo := "Art. 113°"
  , inciso := none
  , fechaVigencia := "1993-12-31"
  , fuente := "SPIJ / Congreso / El Peruano"
  }

/-- Trazabilidad: Constitución Política del Perú (1993), Art. 132° y Art. 133°. -/
def refArt132_Const : NormRef :=
  { ley := "Constitución Política del Perú (1993)"
  , articulo := "Arts. 132° y 133°"
  , inciso := none
  , fechaVigencia := "1993-12-31"
  , fuente := "SPIJ / Congreso / El Peruano"
  }

/-- Trazabilidad: Constitución Política del Perú (1993), Art. 134°. -/
def refArt134_Const : NormRef :=
  { ley := "Constitución Política del Perú (1993)"
  , articulo := "Art. 134°"
  , inciso := none
  , fechaVigencia := "1993-12-31"
  , fuente := "SPIJ / Congreso / El Peruano"
  }

/-- Número legal de congresistas (130) para el cómputo de quórums constitucionales. -/
def numeroLegalCongresistas : Nat := 130

/-- Mayoría absoluta requerida para censura o rechazo de confianza (Art. 132°): 66 votos. -/
def votosMayoriaAbsolutaCensura : Nat := 66

/-- Dos tercios requeridos para vacancia presidencial (Art. 89-A Regl. Congreso): 87 votos. -/
def votosVacanciaPresidencial : Nat := 87

/-- Máquina de estados formal del equilibrio Ejecutivo-Legislativo (Arts. 113°, 132°–134°). -/
structure EstadoConstitucional where
  anioMandato : Nat
  enEstadoDeSitio : Bool
  gabinetesCensurados : Nat
  congresoDisuelto : Bool
  presidenteVacado : Bool
  deriving Repr, DecidableEq

/--
Verifica si el Presidente está habilitado para disolver el Congreso según el Art. 134°:
- Al menos 2 Consejos de Ministros censurados/negados
- No encontrarse en el último año del mandato parlamentario (`anioMandato < 5`)
- No encontrarse bajo estado de sitio
-/
def puedeDisolverCongresoArt134 (s : EstadoConstitucional) : Bool :=
  !s.congresoDisuelto &&
  !s.presidenteVacado &&
  !s.enEstadoDeSitio &&
  decide (s.anioMandato < 5) &&
  decide (2 ≤ s.gabinetesCensurados)

/-- Verifica si el Congreso puede censurar al gabinete conforme al Art. 132° (≥ 66 votos). -/
def puedeCensurarGabineteArt132 (s : EstadoConstitucional) (votos : Nat) : Bool :=
  !s.congresoDisuelto &&
  !s.presidenteVacado &&
  decide (votosMayoriaAbsolutaCensura ≤ votos)

/-- Verifica si el Congreso puede declarar la vacancia presidencial conforme al Art. 113° (≥ 87 votos). -/
def puedeVacarPresidenteArt113 (s : EstadoConstitucional) (votos : Nat) : Bool :=
  !s.congresoDisuelto &&
  !s.presidenteVacado &&
  decide (votosVacanciaPresidencial ≤ votos)

/-- Transición de estado tras censura o rechazo de cuestión de confianza (Art. 133°). -/
def aplicarCensura (s : EstadoConstitucional) : EstadoConstitucional :=
  { s with gabinetesCensurados := s.gabinetesCensurados + 1 }

end LexVerify.Laws.Constitucion_1993
