namespace LexVerify.Core

/-- Administrative silence modality under Peruvian administrative law. -/
inductive TipoSilencio where
  | positivo
  | negativo
  deriving Repr, DecidableEq

/-- Generic normative evaluation outcome capturing gaps and contradictions explicitly. -/
inductive ResultadoNormativo (α : Type) where
  | valido (valor : α)
  | vacioLegal (motivo : String)
  | contradiccion (detalle : String)
  deriving Repr, DecidableEq

/-- Procedural state of administrative silence on a given elapsed day count. -/
inductive ResultadoSilencio where
  | pendiente
  | aprobadoPorSilencioPositivo
  | habilitadoSilencioNegativo
  deriving Repr, DecidableEq

end LexVerify.Core
