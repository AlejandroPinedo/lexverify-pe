import LexVerify.Core

namespace LexVerify.Laws.SistemaFinanciero_26702

open LexVerify.Core

/-- Trazabilidad: Ley N.° 26702 (Ley General del Sistema Financiero), Art. 152°. -/
def refArt152_Ley26702 : NormRef :=
  { ley := "Ley N.° 26702"
  , articulo := "Art. 152°"
  , inciso := some "incisos 1, 2 y 3"
  , fechaVigencia := "1996-12-09"
  , fuente := "SPIJ / SBS / FSD / El Peruano"
  }

/-- Trazabilidad: Ley N.° 26702, Art. 199° modificado por D.L. N.° 1531 (Basilea III). -/
def refArt199_Ley26702_DL1531 : NormRef :=
  { ley := "Ley N.° 26702 (mod. D.L. N.° 1531)"
  , articulo := "Art. 199°"
  , inciso := some "incisos 1, 2 y 3"
  , fechaVigencia := "2022-03-19"
  , fuente := "SPIJ / SBS / El Peruano"
  }

/-- Trazabilidad: Ley N.° 26702, Art. 204° modificado por D.L. N.° 1646 (Grandes Exposiciones). -/
def refArt204_Ley26702_DL1646 : NormRef :=
  { ley := "Ley N.° 26702 (mod. D.L. N.° 1646)"
  , articulo := "Art. 204°"
  , inciso := some "incisos 1 y 2"
  , fechaVigencia := "2025-06-01"
  , fuente := "SPIJ / SBS / El Peruano"
  }

/-- Tipos de depositante contemplados en el Art. 152° de la Ley N.° 26702. -/
inductive TipoDepositante where
  | personaNatural
  | pjSinFinesLucro
  | pjConFinesLucro
  | empresaSistemaFinanciero
  deriving Repr, DecidableEq

/-- Modalidades de depósito evaluadas ante el Fondo de Seguro de Depósitos (FSD). -/
inductive ModalidadDeposito where
  | ahorro
  | plazoFijo
  | vista
  | cts
  deriving Repr, DecidableEq

/-- Determina si la imposición cuenta con respaldo del FSD según el Art. 152°. -/
def depositoRespaldadoArt152 (t : TipoDepositante) (m : ModalidadDeposito) : Bool :=
  match t with
  | .personaNatural => true
  | .pjSinFinesLucro => true
  | .pjConFinesLucro => m == .vista
  | .empresaSistemaFinanciero => false

/-- Cobertura efectiva del FSD en céntimos sujeta al tope vigente del Art. 153°. -/
def coberturaFSDArt152 (t : TipoDepositante) (m : ModalidadDeposito)
    (monto topeFSD : MontoCentimos) : MontoCentimos :=
  if depositoRespaldadoArt152 t m then min monto topeFSD else 0

/-- Estado de solvencia patrimonial de una empresa del sistema financiero (en unidades homogéneas). -/
structure EstadoSolvencia where
  apr : Nat
  cet1 : Nat
  tier1 : Nat
  peTotal : Nat
  deriving Repr, DecidableEq

/-- Verifica Capital Ordinario de Nivel 1 ≥ 4.5% de APR (`200 * cet1 ≥ 9 * apr`, Art. 199°). -/
def cumpleCET1Art199 (s : EstadoSolvencia) : Bool :=
  decide (0 < s.apr ∧ 200 * s.cet1 ≥ 9 * s.apr)

/-- Verifica Patrimonio Efectivo de Nivel 1 ≥ 6% de APR (`100 * tier1 ≥ 6 * apr`, Art. 199°). -/
def cumpleTier1Art199 (s : EstadoSolvencia) : Bool :=
  decide (0 < s.apr ∧ 100 * s.tier1 ≥ 6 * s.apr)

/-- Verifica Límite Global: Patrimonio Efectivo Total ≥ 10% de APR (`10 * peTotal ≥ apr`, Art. 199°). -/
def cumpleLimiteGlobalArt199 (s : EstadoSolvencia) : Bool :=
  decide (0 < s.apr ∧ 10 * s.peTotal ≥ s.apr)

/-- Verifica cumplimiento conjunto de los tres mínimos de solvencia del Art. 199° (D.L. 1531). -/
def cumpleSolvenciaArt199 (s : EstadoSolvencia) : Bool :=
  cumpleCET1Art199 s && cumpleTier1Art199 s && cumpleLimiteGlobalArt199 s

/-- Límite porcentual de exposición sobre Patrimonio Efectivo de Nivel 1 (Art. 204°, D.L. 1646). -/
def limiteExposicionPctArt204 (conGarantiaCalificada : Bool) : Nat :=
  if conGarantiaCalificada then 25 else 15

/-- Verifica que la exposición a una contraparte no supere 15% (sin garantía) o 25% (con garantía) del Nivel 1. -/
def cumpleLimiteExposicionArt204 (tier1 exposicion : Nat) (conGarantiaCalificada : Bool) : Bool :=
  decide (100 * exposicion ≤ limiteExposicionPctArt204 conGarantiaCalificada * tier1)

/-- Simula la absorción de pérdida total por default de una exposición concentrada (sin recuperación). -/
def aplicarIncumplimientoTotal (s : EstadoSolvencia) (perdida : Nat) : EstadoSolvencia :=
  { apr := s.apr - perdida
  , cet1 := s.cet1 - perdida
  , tier1 := s.tier1 - perdida
  , peTotal := s.peTotal - perdida
  }

end LexVerify.Laws.SistemaFinanciero_26702
