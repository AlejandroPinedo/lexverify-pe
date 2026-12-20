# Reporte de Regresión Normativa: SIM-CONTRAT-2026-004

| Campo | Valor |
| :--- | :--- |
| **ID Modificatoria** | `SIM-CONTRAT-2026-004` |
| **Norma Propuesta** | Proyecto de Modificatoria a la Ley N.° 32069 (Simulación) — Elevación del tope de contratos menores de 8 UIT a 12 UIT (Art. 34°) |
| **Ley Afectada** | `contrataciones_32069` |
| **Módulo Auditado** | `LexVerify.Audits.Contrataciones_Audit` |
| **Baseline (`lake build`)** | `True` |
| **Post-Modificatoria** | `False` |
| **Estado** | **REGRESIÓN DETECTADA** |

## Teoremas e Invariantes Rotos

| Teorema Roto | Archivo Lean | Línea | Error del Compilador |
| :--- | :--- | ---: | :--- |
| `contrato_menor_sin_apelacion_precontractual` | `LexVerify/Audits/Contrataciones_Audit.lean` | 22 | `unsolved goals` |
| `cve_contrataciones_32069_umbral_8uit_2026` | `LexVerify/Audits/Contrataciones_Audit.lean` | 45 | `Tactic `decide` proved that the proposition` |

## Diff del Texto Legal

```diff
--- a/Art. 34
+++ b/Art. 34
@@ -1 +1 @@
-Contratos menores cuyos montos sean iguales o inferiores a ocho (8) UIT.
+Contratos menores cuyos montos sean iguales o inferiores a doce (12) UIT.
```

## Diff en Formalización Lean 4

```diff
--- a/lean/LexVerify/Laws/Contrataciones_32069/ContratosMenores.lean
+++ b/lean/LexVerify/Laws/Contrataciones_32069/ContratosMenores.lean
@@ -1 +1 @@
-def umbralContratoMenorUIT : Nat := 8
+def umbralContratoMenorUIT : Nat := 12
```

## Salida del Compilador (`lake build`)

```text
✔ [3/18] Built LexVerify.Core.Basic (408ms)
✔ [5/18] Built LexVerify.Core.Plazos (366ms)
✔ [7/18] Built LexVerify.Core.Silencio (406ms)
✔ [9/18] Built LexVerify.Core.UIT (267ms)
✔ [11/18] Built LexVerify.Core (253ms)
✔ [13/18] Built LexVerify.Laws.Contrataciones_32069.ContratosMenores (256ms)
✔ [15/18] Built LexVerify.Laws.Contrataciones_32069 (264ms)
✖ [17/18] Building LexVerify.Audits.Contrataciones_Audit (257ms)
trace: .> LEAN_PATH=/private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-z_j370ky/lean/.lake/build/lib/lean /Users/herivera/.elan/toolchains/leanprover--lean4---v4.37.0/bin/lean /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-z_j370ky/lean/LexVerify/Audits/Contrataciones_Audit.lean -o /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-z_j370ky/lean/.lake/build/lib/lean/LexVerify/Audits/Contrataciones_Audit.olean -i /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-z_j370ky/lean/.lake/build/lib/lean/LexVerify/Audits/Contrataciones_Audit.ilean -c /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-z_j370ky/lean/.lake/build/ir/LexVerify/Audits/Contrataciones_Audit.c --setup /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-z_j370ky/lean/.lake/build/ir/LexVerify/Audits/Contrataciones_Audit.setup.json --json
error: LexVerify/Audits/Contrataciones_Audit.lean:22:61: unsolved goals
uit monto : Nat
h : monto ≤ 8 * uit
hDec : decide (monto ≤ 8 * uit) = true
⊢ monto ≤ 12 * uit
warning: LexVerify/Audits/Contrataciones_Audit.lean:27:8: This simp argument is unused:
  hDec

Hint: Omit it from the simp argument list.
  [apply] simp

Note: This linter can be disabled with `set_option linter.unusedSimpArgs false`
error: LexVerify/Audits/Contrataciones_Audit.lean:45:2: Tactic `decide` proved that the proposition
  esContratoMenorArt34 uit2026 4400000 = true ∧
    procedeApelacionPrecontractualArt72 uit2026 4400000 = false ∧
      esContratoMenorArt34 uit2026 4400100 = false ∧ procedeApelacionPrecontractualArt72 uit2026 4400100 = true
is false
Some required targets logged failures:
- LexVerify.Audits.Contrataciones_Audit
error: build failed
```
