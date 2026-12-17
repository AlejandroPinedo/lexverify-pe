import LexVerify.Laws.Consumidor_29571

namespace LexVerify.Audits.Consumidor

open LexVerify.Core
open LexVerify.Laws.Consumidor_29571

-- ============================================================================
-- Invariantes Positivos Verificados (Ley N.° 29571 / Ley N.° 31435)
-- ============================================================================

/-- Escala creciente de topes de multa en el Art. 110°: 50 < 150 < 450 UIT. -/
theorem topes_art110_crecientes :
    topeMultaUITArt110 .leve < topeMultaUITArt110 .grave ∧
    topeMultaUITArt110 .grave < topeMultaUITArt110 .muyGrave := by
  decide

/-- El plazo improrrogable de respuesta de reclamos (Ley 31435) vence exactamente tras el día 15. -/
theorem reclamo_ley31435_en_plazo_limite :
    reclamoRespondidoEnPlazo 15 = true ∧ reclamoRespondidoEnPlazo 16 = false := by
  decide

/-- Cuando aplica el tope protector de microempresa, la multa nunca excede 10% de sus ingresos. -/
theorem tope_microempresa_acotado (uit ingresos : Nat) (g : GravedadConsumidor)
    (hMicro : ingresos ≤ 150 * uit) :
    multaMaximaArt110 uit ingresos g true ≤ ingresos / 10 := by
  unfold multaMaximaArt110 multiplosUIT limiteVentasMicroempresaUIT
  dsimp only [MontoCentimos, UITCentimos]
  have hDec : decide (ingresos ≤ 150 * uit) = true := decide_eq_true hMicro
  simp [hDec]
  omega

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto
-- ============================================================================

/--
LEGAL-CVE-2026-0007: Acantilado sancionador ("cliff") de 30x en el Art. 110° por
el umbral rígido de microempresa (150 UIT). Con UIT 2026 = S/ 5,500.00:
- Con ingresos anuales de 150 UIT exactas (S/ 825,000.00 = 82,500,000 céntimos),
  la multa máxima por infracción muy grave tiene tope de 10% = S/ 82,500.00
  (8,250,000 céntimos).
- Ganar S/ 1.00 adicional (S/ 825,001.00 = 82,500,100 céntimos) hace perder la
  condición de microempresa y dispara el tope máximo legal a 450 UIT =
  S/ 2,475,000.00 (247,500,000 céntimos): un salto de 30 veces por S/ 1.00 de ventas.
-/
theorem cve_consumidor_art110_acantilado_microempresa_2026 :
    multaMaximaArt110 uit2026 82500000 .muyGrave true = 8250000 ∧
    multaMaximaArt110 uit2026 82500100 .muyGrave true = 247500000 ∧
    multaMaximaArt110 uit2026 82500100 .muyGrave true =
      30 * multaMaximaArt110 uit2026 82500000 .muyGrave true := by
  decide

end LexVerify.Audits.Consumidor
