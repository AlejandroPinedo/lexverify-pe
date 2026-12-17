import LexVerify.Laws.MYPE_013_2013
import LexVerify.Laws.DL_728

namespace LexVerify.Audits.MYPE_vs_DL728

open LexVerify.Core
open LexVerify.Laws.MYPE_013_2013
open LexVerify.Laws.DL_728

-- ============================================================================
-- Invariantes Positivos Cross-Law (TUO MYPE D.S. 013-2013-PRODUCE vs D.L. 728)
-- ============================================================================

/-- Toda indemnización en régimen MYPE/General respeta su tope legal en días. -/
theorem indemnizacion_mype_acotada (r : RegimenEmpresarial) (anios : Nat) :
    indemnizacionDespidoDias r anios ≤ topeIndemnizacionDias r := by
  unfold indemnizacionDespidoDias
  omega

/-- Los topes de indemnización crecen estrictamente: Micro (90) < Pequeña (120) < General (360). -/
theorem escala_topes_creciente :
    topeIndemnizacionDias .microempresa < topeIndemnizacionDias .pequenaEmpresa ∧
    topeIndemnizacionDias .pequenaEmpresa < topeIndemnizacionDias .regimenGeneral := by
  decide

/-- Concordancia exacta entre el tope del Régimen General (360 días) y 12 meses del Art. 38° D.L. 728. -/
theorem concordancia_regimen_general_dl728 :
    topeIndemnizacionDias .regimenGeneral = 12 * 30 := by
  decide

-- ============================================================================
-- Legal CVE Demostrado con Contraejemplo Concreto (Cross-Law)
-- ============================================================================

/--
LEGAL-CVE-2026-0009: Acantilado laboral (cliff) al cruzar los umbrales de 150 UIT y
1,700 UIT entre el D.S. N.° 013-2013-PRODUCE (MYPE) y el D.S. N.° 003-97-TR (D.L. 728).
Con UIT 2026 = S/ 5,500.00 (550,000 céntimos):
1. Pasar de S/ 825,000.00 (150 UIT) a S/ 825,001.00 (+S/ 1.00) duplica la tasa anual
   de indemnización por despido de 10 a 20 remuneraciones diarias por año.
2. Pasar de S/ 9,350,000.00 (1,700 UIT) a S/ 9,350,001.00 (+S/ 1.00) triplica el tope
   máximo de indemnización de 120 a 360 remuneraciones diarias (12 sueldos mensuales).
-/
theorem cve_mype_vs_dl728_acantilado_laboral_2026 :
    clasificarEmpresaArt5 uit2026 82500000 = .microempresa ∧
    clasificarEmpresaArt5 uit2026 82500100 = .pequenaEmpresa ∧
    indemnizacionDiariaPorAnio (clasificarEmpresaArt5 uit2026 82500100) =
      2 * indemnizacionDiariaPorAnio (clasificarEmpresaArt5 uit2026 82500000) ∧
    clasificarEmpresaArt5 uit2026 935000000 = .pequenaEmpresa ∧
    clasificarEmpresaArt5 uit2026 935000100 = .regimenGeneral ∧
    topeIndemnizacionDias (clasificarEmpresaArt5 uit2026 935000100) =
      3 * topeIndemnizacionDias (clasificarEmpresaArt5 uit2026 935000000) := by
  decide

end LexVerify.Audits.MYPE_vs_DL728
