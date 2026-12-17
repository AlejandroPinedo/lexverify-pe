import LexVerify.Laws.CodigoTributario

namespace LexVerify.Audits.CodigoTributario

open LexVerify.Laws.CodigoTributario

-- ============================================================================
-- Invariantes Positivos Verificados (TUO Código Tributario - D.S. 133-2013-EF)
-- ============================================================================

/-- Todos los plazos de prescripción del Art. 43° se encuentran entre 4 y 10 años. -/
theorem prescripcion_art43_acotada (decl agente : Bool) :
    4 ≤ plazoPrescripcionSunatAnios decl agente ∧
    plazoPrescripcionSunatAnios decl agente ≤ 10 := by
  cases decl <;> cases agente <;> decide

/-- Jerarquía de prescripción SUNAT: con DDJJ (4) < sin DDJJ (6) < agente retenedor (10). -/
theorem prescripcion_art43_jerarquia :
    plazoPrescripcionSunatAnios true false < plazoPrescripcionSunatAnios false false ∧
    plazoPrescripcionSunatAnios false false < plazoPrescripcionSunatAnios true true := by
  decide

/-- El plazo de reclamación (20 días hábiles, Art. 137°) es mayor que el de apelación (15, Art. 146°). -/
theorem reclamacion_mayor_que_apelacion :
    plazoApelacionTFHabiles < plazoReclamacionHabiles := by
  decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0008: Asimetría estructural de prescripción en el Art. 43°.
Al año 5, la acción del contribuyente para solicitar devolución o compensación
de pagos indebidos o en exceso (4 años, inc. 4) ya prescribió, mientras la
Administración Tributaria conserva facultad vigente de cobro y sanción en los
supuestos de 6 años (sin declaración, inc. 2) y 10 años (retención no pagada, inc. 3).
-/
theorem cve_ct_art43_asimetria_prescripcion :
    prescritoEnAnio 5 plazoPrescripcionDevolucionAnios = true ∧
    prescritoEnAnio 5 (plazoPrescripcionSunatAnios false false) = false ∧
    prescritoEnAnio 5 (plazoPrescripcionSunatAnios true true) = false := by
  decide

end LexVerify.Audits.CodigoTributario
