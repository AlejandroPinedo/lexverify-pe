import LexVerify.Laws.CAS_1057

namespace LexVerify.Audits.CAS

open LexVerify.Laws.CAS_1057

-- ============================================================================
-- Invariantes Positivos Verificados (D.L. N.° 1057 / Ley N.° 31131)
-- ============================================================================

/-- El trabajador CAS tiene derecho a un mínimo de 30 días naturales de vacaciones anuales. -/
theorem vacaciones_cas_minimo_30_dias :
    30 ≤ vacacionesAnualesDiasArt6 := by
  decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0027: Asimetría salarial de 20x en beneficios anuales CAS frente al régimen
privado equivalente (D.L. N.° 1057 mod. Ley N.° 31131, Art. 6°).
Para un servidor con remuneración mensual de S/ 4,000.00 (400,000 céntimos):
- En CAS percibe 2 aguinaldos referenciales fijos = S/ 600.00 anuales (60,000 céntimos), sin CTS.
- En el régimen privado equivalente percibe S/ 12,000.00 anuales (1 sueldo CTS + 2 gratificaciones),
  produciendo una brecha exacta de 20x para funciones equivalentes.
-/
theorem cve_cas_art6_asimetria_beneficios_vs_privado :
    beneficiosAnualesCASCentimos = 60000 ∧
    beneficiosAnualesPrivadoRefCentimos 400000 = 1200000 ∧
    20 * beneficiosAnualesCASCentimos = beneficiosAnualesPrivadoRefCentimos 400000 := by
  decide

end LexVerify.Audits.CAS
