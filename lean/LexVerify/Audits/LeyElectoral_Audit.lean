import LexVerify.Laws.LeyElectoral_26859

namespace LexVerify.Audits.LeyElectoral

open LexVerify.Laws.LeyElectoral_26859

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 26859)
-- ============================================================================

/-- Toda votación que alcanza >50% en primera vuelta presidencial supera automáticamente el 5%. -/
theorem primera_vuelta_implica_supera_valla (votos total : Nat)
    (h : ganaEnPrimeraVueltaArt111 votos total = true) :
    superaValla5PctArt20 votos total = true := by
  unfold ganaEnPrimeraVueltaArt111 at h
  unfold superaValla5PctArt20
  have hp : 0 < total ∧ 2 * votos > total := of_decide_eq_true h
  exact decide_eq_true ⟨hp.1, by omega⟩

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0018: Exclusión total en la barrera del 5% por fragmentación multipartidaria
(Ley N.° 26859, Art. 20°).
Con 21 listas que obtienen 100 votos válidos cada una (total 2,100 votos válidos = 4.76% c/u):
- El 100% de los votos válidos emitidos (2,100) se concentra en esas 21 listas.
- Exactamente 0 listas alcanzan la valla porcentual del 5% nacional (`20 * 100 < 2,100`),
  dejando un vacío de asignación en el criterio porcentual puro sin regla de respaldo.
-/
theorem cve_loe_art20_paradoja_fragmentacion_5pct :
    cuantasSuperanVallaArt20 (List.replicate 21 100) 2100 = 0 ∧
    (List.replicate 21 100).sum = 2100 ∧
    superaValla5PctArt20 100 2100 = false := by
  decide

end LexVerify.Audits.LeyElectoral
