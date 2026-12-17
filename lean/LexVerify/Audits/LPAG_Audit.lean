import LexVerify.Laws.LPAG_27444

namespace LexVerify.Audits.LPAG

open LexVerify.Core
open LexVerify.Laws.LPAG_27444

-- ============================================================================
-- Invariantes Positivos Verificados (LPAG - D.S. N.° 004-2019-JUS)
-- ============================================================================

/-- En primera instancia, la regla general (Art. 35.1.1) y la excepción (Art. 38.1) son excluyentes. -/
theorem primera_instancia_sin_contradiccion (afectaArt38_1 : Bool) :
    evaluarSilencioPrimeraInstancia afectaArt38_1 = .positivo ↔ afectaArt38_1 = false := by
  cases afectaArt38_1 <;> simp [evaluarSilencioPrimeraInstancia]

/-- En procedimientos sancionadores (Art. 199.6), el régimen de silencio en recursos es exhaustivo y excluyente. -/
theorem sancionador_art199_6_exhaustivo_y_excluyente (c : CasoRecurso)
    (hSanc : c.esSancionador = true) :
    aplicaNegativoArt199_6 c = true ↔ aplicaPositivoArt199_6 c = false := by
  simp [aplicaNegativoArt199_6, aplicaPositivoArt199_6, hSanc]

/-- La Ley N.° 31603 redujo el plazo de resolución de reconsideración estrictamente por debajo del de apelación. -/
theorem reconsideracion_ley31603_menor_que_apelacion :
    plazoResolucionRecurso .reconsideracion < plazoResolucionRecurso .apelacion := by
  decide

-- ============================================================================
-- Legal CVEs Demostrados con Contraejemplo Concreto
-- ============================================================================

/--
Testigo concreto para LEGAL-CVE-2026-0001:
Recurso de apelación contra la denegatoria ficta (opción por silencio negativo)
de un procedimiento que incide en bienes jurídicos protegidos del Art. 38.1
(p. ej. medio ambiente o salud pública).
-/
def casoColisionArt225 : CasoRecurso :=
  { recurso := .apelacion
  , esSancionador := false
  , optoSilencioNegativoPrevio := true
  , afectaInteresPublicoArt38_1 := true
  , esContraDesestimacion := true
  }

/--
LEGAL-CVE-2026-0001: Contradicción normativa en la remisión del Art. 225.
Dispara simultáneamente silencio positivo (Art. 35.1.2) y silencio negativo (Art. 38.2)
sin regla legal de precedencia en el propio Art. 225.
-/
theorem cve_lpag_art225_contradiccion :
    aplicaPositivoArt35_1_2 casoColisionArt225 = true ∧
    aplicaNegativoArt38_2 casoColisionArt225 = true ∧
    ∃ msg, evaluarSilencioRecursoArt225 casoColisionArt225 = .contradiccion msg := by
  refine ⟨by decide, by decide, ?_⟩
  exact ⟨_, rfl⟩

/--
Testigo concreto para LEGAL-CVE-2026-0002:
Recurso interpuesto contra una resolución expresa estimatoria (favorable a un
tercero) que NO afecta los bienes jurídicos del Art. 38.1, o recurso contra
resolución expresa desestimatoria sin opción previa de silencio negativo y sin
afectación al Art. 38.1.
-/
def casoVacioArt225 : CasoRecurso :=
  { recurso := .reconsideracion
  , esSancionador := false
  , optoSilencioNegativoPrevio := false
  , afectaInteresPublicoArt38_1 := false
  , esContraDesestimacion := true
  }

/--
LEGAL-CVE-2026-0002: Vacío legal de cobertura en el Art. 225.
La remisión exclusiva al Art. 38 y al Art. 35.1.2 deja sin regla de silencio
administrativo a recursos ordinarios contra resoluciones expresas fuera del Art. 38.1.
-/
theorem cve_lpag_art225_vacio_legal :
    aplicaPositivoArt35_1_2 casoVacioArt225 = false ∧
    aplicaNegativoArt38_2 casoVacioArt225 = false ∧
    ∃ msg, evaluarSilencioRecursoArt225 casoVacioArt225 = .vacioLegal msg := by
  refine ⟨by decide, by decide, ?_⟩
  exact ⟨_, rfl⟩

/--
LEGAL-CVE-2026-0003 (Teorema general): Ventana asimétrica de 5 días hábiles
entre el silencio negativo (Art. 199.3, vence en `plazoBase`) y el silencio
positivo (Art. 199.1 + Art. 24.1, vence en `plazoBase + 5`).
-/
theorem cve_lpag_asimetria_plazo_silencio (plazoBase d : Nat)
    (h1 : plazoBase < d)
    (h2 : d ≤ plazoBase + plazoNotificacionHabiles) :
    estadoSilencioEnDia .negativo plazoBase d = .habilitadoSilencioNegativo ∧
    estadoSilencioEnDia .positivo plazoBase d = .pendiente := by
  simp only [estadoSilencioEnDia, plazoVencido, plazoEfectivoSilencioNegativo,
    plazoEfectivoSilencioPositivo]
  have hPos : ¬ (plazoBase + plazoNotificacionHabiles < d) := by omega
  simp [h1, hPos]

/--
Testigo concreto para LEGAL-CVE-2026-0003 tras la Ley N.° 31603:
En un recurso de reconsideración (plazo = 15 días hábiles), al día hábil 16
el silencio negativo ya se encuentra habilitado pero el positivo sigue pendiente
hasta el día 21 (15 + 5 días de notificación del Art. 24.1).
-/
theorem cve_lpag_asimetria_reconsideracion_dia16 :
    estadoSilencioEnDia .negativo (plazoResolucionRecurso .reconsideracion) 16 =
      .habilitadoSilencioNegativo ∧
    estadoSilencioEnDia .positivo (plazoResolucionRecurso .reconsideracion) 16 =
      .pendiente := by
  decide

end LexVerify.Audits.LPAG
