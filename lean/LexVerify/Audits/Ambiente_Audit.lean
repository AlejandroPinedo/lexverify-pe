import LexVerify.Laws.Ambiente_28611

namespace LexVerify.Audits.Ambiente

open LexVerify.Core
open LexVerify.Laws.Ambiente_28611

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 28611 / Ley N.° 30011)
-- ============================================================================

/-- Ninguna multa OEFA puede superar el techo estatutario de 30,000 UIT (Art. 136°). -/
theorem multa_oefa_no_excede_30000_uit (uit ingresos : Nat) :
    multaMaximaAplicableOEFA uit ingresos ≤ 30000 * uit := by
  unfold multaMaximaAplicableOEFA topeLegalMultaCentimosArt136
    topeMultaAmbientalUITArt136 multiplosUIT
  dsimp only [MontoCentimos, UITCentimos]
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0028: Colisión entre el techo ambiental de 30,000 UIT (Ley N.° 28611 Art. 136°
mod. Ley N.° 30011) y el tope del 10% de ingresos brutos en fase preoperativa.
Con UIT 2026 = S/ 5,500.00, 30,000 UIT ascienden a S/ 165,000,000.00 (16,500,000,000 céntimos),
pero para un titular en construcción sin ventas previas (`ingresos = 0`), la intersección con
el tope de no confiscatoriedad colapsa la multa exigible a S/ 0.00 sin piso alternativo.
-/
theorem cve_lga_art136_colision_30000uit_vs_ingresos_cero_2026 :
    topeLegalMultaCentimosArt136 uit2026 = 16500000000 ∧
    multaMaximaAplicableOEFA uit2026 0 = 0 := by
  decide

end LexVerify.Audits.Ambiente
