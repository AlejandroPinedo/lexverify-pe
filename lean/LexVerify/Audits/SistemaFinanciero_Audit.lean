import LexVerify.Laws.SistemaFinanciero_26702

namespace LexVerify.Audits.SistemaFinanciero

open LexVerify.Core
open LexVerify.Laws.SistemaFinanciero_26702

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 26702)
-- ============================================================================

/-- La cobertura del Fondo de Seguro de Depósitos nunca excede el tope legal del Art. 153°. -/
theorem fsd_nunca_excede_tope (t : TipoDepositante) (m : ModalidadDeposito)
    (monto tope : Nat) :
    coberturaFSDArt152 t m monto tope ≤ tope := by
  unfold coberturaFSDArt152
  dsimp only [MontoCentimos]
  split <;> omega

/-- Todo estado solvente conforme al Art. 199° garantiza Patrimonio Efectivo Total ≥ 10% de APR. -/
theorem solvencia_garantiza_respaldo_minimo_10pct (s : EstadoSolvencia)
    (h : cumpleSolvenciaArt199 s = true) :
    10 * s.peTotal ≥ s.apr := by
  unfold cumpleSolvenciaArt199 cumpleLimiteGlobalArt199 at h
  rw [Bool.and_eq_true, Bool.and_eq_true] at h
  exact (of_decide_eq_true h.2).2

-- ============================================================================
-- Legal CVEs Demostrados con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0019: Exclusión asimétrica de depósitos de personas jurídicas lucrativas en el FSD
(Ley N.° 26702, Art. 152° num. 3).
Para una MYPES/persona jurídica con fines de lucro con S/ 100,000.00 (10,000,000 céntimos) dentro
del tope FSD de S/ 120,000.00 (12,000,000 céntimos):
- En cuenta a la vista (corriente) → FSD cubre S/ 100,000.00.
- En depósito a plazo fijo o cuenta de ahorros → cobertura FSD cae abruptamente a S/ 0.00.
-/
theorem cve_sbs_art152_asimetria_fsd_persona_juridica :
    coberturaFSDArt152 .pjConFinesLucro .vista 10000000 12000000 = 10000000 ∧
    coberturaFSDArt152 .pjConFinesLucro .plazoFijo 10000000 12000000 = 0 ∧
    coberturaFSDArt152 .pjConFinesLucro .ahorro 10000000 12000000 = 0 := by
  decide

/--
LEGAL-CVE-2026-0020: Fragilidad ante default de una sola gran exposición autorizada entre
Art. 199° (D.L. 1531) y Art. 204° (D.L. 1646) de la Ley N.° 26702.
Una entidad que cumple exactamente los tres mínimos de solvencia (APR = 10,000; CET1 = 450 [4.5%];
Nivel 1 = 600 [6.0%]; PE Total = 1,000 [10.0%]) y concentra una exposición única sin garantía del 15%
de su Nivel 1 (`90`, permitida por Art. 204° num. 1):
- Ante el incumplimiento total de esa única contraparte (`perdida = 90`), la entidad perfora
  simultáneamente los tres umbrales mínimos de solvencia del Art. 199° (CET1, Nivel 1 y PE Total).
-/
theorem cve_sbs_art199_vs_art204_fragilidad_exposicion_unica :
    let s : EstadoSolvencia := { apr := 10000, cet1 := 450, tier1 := 600, peTotal := 1000 }
    cumpleSolvenciaArt199 s = true ∧
    cumpleLimiteExposicionArt204 s.tier1 90 false = true ∧
    cumpleCET1Art199 (aplicarIncumplimientoTotal s 90) = false ∧
    cumpleTier1Art199 (aplicarIncumplimientoTotal s 90) = false ∧
    cumpleLimiteGlobalArt199 (aplicarIncumplimientoTotal s 90) = false := by
  decide

end LexVerify.Audits.SistemaFinanciero
