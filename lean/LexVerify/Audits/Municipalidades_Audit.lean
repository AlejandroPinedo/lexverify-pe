import LexVerify.Laws.Municipalidades_27972

namespace LexVerify.Audits.Municipalidades

open LexVerify.Laws.Municipalidades_27972

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 27972)
-- ============================================================================

/-- El concejo municipal debe pronunciarse sobre la vacancia en un máximo de 30 días hábiles. -/
theorem plazo_concejo_es_30_habiles :
    plazoResolucionVacanciaHabilesArt23 = 30 := by
  decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0033: Asimetría por redondeo entero de la mayoría calificada de dos tercios (2/3)
en vacancia municipal (Ley N.° 27972, Art. 23°).
- Un concejo de 6 miembros requiere 4 votos (`66%` efectivo).
- Un concejo de 7 miembros requiere 5 votos (`71%` efectivo; 4 votos no alcanzan `false`).
-/
theorem cve_lom_art23_asimetria_redondeo_dos_tercios :
    votosMinimosVacanciaArt23 6 = 4 ∧
    votosMinimosVacanciaArt23 7 = 5 ∧
    apruebaVacanciaArt23 7 4 = false ∧
    100 * 5 / 7 = 71 ∧
    100 * 4 / 6 = 66 := by
  decide

end LexVerify.Audits.Municipalidades
