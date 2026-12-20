import LexVerify.Laws.SST_29783

namespace LexVerify.Audits.SST

open LexVerify.Laws.SST_29783

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 29783)
-- ============================================================================

/-- Con menos de 20 trabajadores basta designar un Supervisor SST (1 miembro). -/
theorem bajo_20_trabajadores_basta_supervisor (n : Nat) (h : n < 20) :
    requiereComiteParitarioArt29 n = false ∧ minimoMiembrosOrganoSST n = 1 := by
  have h1 : requiereComiteParitarioArt29 n = false := by
    unfold requiereComiteParitarioArt29 umbralComiteSSTTrabajadores
    exact decide_eq_false (by omega)
  exact ⟨h1, by simp [minimoMiembrosOrganoSST, h1]⟩

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0024: Acantilado institucional de SST en 20 trabajadores
(Ley N.° 29783, Arts. 29° y 34°).
Al pasar de 19 a 20 trabajadores (+1 persona en planilla) se activan simultáneamente
el Comité Paritario SST (4x miembros mínimos: 1 → 4) y el Reglamento Interno de SST (RISST).
-/
theorem cve_sst_art29_art34_acantilado_20_trabajadores :
    requiereComiteParitarioArt29 19 = false ∧
    requiereRISSTArt34 19 = false ∧
    minimoMiembrosOrganoSST 19 = 1 ∧
    requiereComiteParitarioArt29 20 = true ∧
    requiereRISSTArt34 20 = true ∧
    minimoMiembrosOrganoSST 20 = 4 := by
  decide

end LexVerify.Audits.SST
