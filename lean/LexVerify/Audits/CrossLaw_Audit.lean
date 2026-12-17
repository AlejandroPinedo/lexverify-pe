import LexVerify.Laws.LPAG_27444
import LexVerify.Laws.CodigoTributario
import LexVerify.Laws.DL_728
import LexVerify.Laws.Consumidor_29571

namespace LexVerify.Audits.CrossLaw

open LexVerify.Laws.LPAG_27444
open LexVerify.Laws.CodigoTributario
open LexVerify.Laws.DL_728
open LexVerify.Laws.Consumidor_29571

-- ============================================================================
-- Auditoría Sistémica Cross-Law (Coherencia entre 4 Regímenes Peruanos)
-- ============================================================================

/--
LEGAL-CVE-2026-0012: Fragmentación heterogénea de plazos impugnatorios y de respuesta
entre cuatro regímenes legales peruanos (LPAG, Código Tributario, D.L. 728 y Consumo):
- 15 días hábiles: Recursos LPAG (Art. 218.2), Apelación Tributaria (Art. 146°),
  y Respuesta a Reclamos de Consumo (Ley 31435, Art. 24.1).
- 20 días hábiles: Reclamación Tributaria ante SUNAT (Art. 137°).
- 22 días hábiles semanales equivalentes: Caducidad Laboral D.L. 728 (30 días naturales, Art. 36°).
- 30 días hábiles: Apelación LPAG (Art. 218.2).
-/
theorem cve_crosslaw_fragmentacion_plazos_impugnacion :
    plazoApelacionTFHabiles = plazoInterposicionRecursoHabiles ∧
    plazoInterposicionRecursoHabiles = plazoRespuestaReclamoHabiles ∧
    plazoInterposicionRecursoHabiles < plazoReclamacionHabiles ∧
    plazoReclamacionHabiles < diasHabilesEnPeriodo plazoCaducidadNaturales ∧
    diasHabilesEnPeriodo plazoCaducidadNaturales < plazoResolucionRecurso .apelacion := by
  decide

end LexVerify.Audits.CrossLaw
