import LexVerify.Laws.CodigoCivil_295

namespace LexVerify.Audits.CodigoCivil

open LexVerify.Laws.CodigoCivil_295

-- ============================================================================
-- Invariantes Positivos Verificados (Código Civil Art. 2001°)
-- ============================================================================

/-- Toda pretensión civil del Art. 2001° cuenta con un plazo mínimo de 2 años. -/
theorem plazo_prescripcion_minimo_2_anios (p : PretensionCivil) :
    2 ≤ plazoPrescripcionAniosArt2001 p := by
  cases p <;> decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0014: Asimetría temporal de 5x entre responsabilidad contractual (10 años)
y responsabilidad extracontractual (2 años) en el Art. 2001° del Código Civil.
Un mismo daño económico sufre 8 años de diferencia prescriptiva según la calificación
jurídica de la demanda.
-/
theorem cve_cc_art2001_asimetria_contractual_extracontractual :
    plazoPrescripcionAniosArt2001 .accionPersonal = 10 ∧
    plazoPrescripcionAniosArt2001 .indemnizacionExtracontractual = 2 ∧
    plazoPrescripcionAniosArt2001 .accionPersonal =
      5 * plazoPrescripcionAniosArt2001 .indemnizacionExtracontractual ∧
    brechaResponsabilidadDanioAnios = 8 := by
  decide

end LexVerify.Audits.CodigoCivil
