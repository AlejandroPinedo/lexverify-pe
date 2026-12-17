import LexVerify.Core
import LexVerify.Laws.LPAG_27444
import LexVerify.Laws.LIR_TUO
import LexVerify.Audits

namespace LexVerifyTests.Phase1Tests

open LexVerify.Core
open LexVerify.Laws.LPAG_27444
open LexVerify.Laws.LIR_TUO
open LexVerify.Audits.LPAG
open LexVerify.Audits.LIR

-- Core UIT checks
example : uit2025 = 535000 := by decide
example : uit2026 = 550000 := by decide
example : multiplosUIT 7 uit2026 = 3850000 := by decide
example : multiplosUIT 3 uit2026 = 1650000 := by decide

-- Core Plazos checks (Art. 145.2 prórroga al día hábil siguiente)
example : prorrogarSiInhabil (esDiaHabilSemanal [0, 7]) 5 5 = 8 := by decide
example : plazoVencido 15 15 = false := by decide
example : plazoVencido 16 15 = true := by decide

-- LPAG checks (Ley 31603 + Art. 225)
example : plazoResolucionRecurso .reconsideracion = 15 := by decide
example : plazoResolucionRecurso .apelacion = 30 := by decide
example : plazoEfectivoSilencioPositivo 15 = 20 := by decide
example : recursoEnPlazo 15 = true := by decide
example : recursoEnPlazo 16 = false := by decide

-- LIR Quinta Categoría checks (UIT 2026 = S/ 5,500.00)
example : impuestoAnualQuintaCentimos uit2026 3850000 0 = 0 := by decide
example : retencionAnualArt75Centimos uit2026 10000000 = 696000 := by decide
example : impuestoAnualQuintaCentimos uit2026 10000000 1650000 = 465000 := by decide

end LexVerifyTests.Phase1Tests
