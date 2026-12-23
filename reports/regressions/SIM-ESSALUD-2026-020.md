# Reporte de Regresión Normativa: SIM-ESSALUD-2026-020

| Campo | Valor |
| :--- | :--- |
| **ID Modificatoria** | `SIM-ESSALUD-2026-020` |
| **Norma Propuesta** | Proyecto de Modificatoria a la Ley N.° 26790 (Simulación) — Reducción de la carencia de incapacidad a cargo del empleador de 20 a 15 días (Art. 12°) |
| **Ley Afectada** | `salud_essalud_26790` |
| **Módulo Auditado** | `LexVerify.Audits.EsSalud_Audit` |
| **Baseline (`lake build`)** | `True` |
| **Post-Modificatoria** | `False` |
| **Estado** | **REGRESIÓN DETECTADA** |

## Teoremas e Invariantes Rotos

| Teorema Roto | Archivo Lean | Línea | Error del Compilador |
| :--- | :--- | ---: | :--- |
| `primeros_20_dias_a_cargo_empleador` | `LexVerify/Audits/EsSalud_Audit.lean` | 16 | `omega could not prove the goal:` |

## Diff del Texto Legal

```diff
--- a/Art. 12 (inc. 1)
+++ b/Art. 12 (inc. 1)
@@ -1 +1 @@
-Los primeros veinte (20) días acumulados de incapacidad temporal en el año calendario son asumidos por el empleador.
+Los primeros quince (15) días acumulados de incapacidad temporal en el año calendario son asumidos por el empleador.
```

## Diff en Formalización Lean 4

```diff
--- a/lean/LexVerify/Laws/EsSalud_26790/AportesYSubsidios.lean
+++ b/lean/LexVerify/Laws/EsSalud_26790/AportesYSubsidios.lean
@@ -1 +1 @@
-def diasCargoEmpleadorArt12 : Nat := 20
+def diasCargoEmpleadorArt12 : Nat := 15
```

## Salida del Compilador (`lake build`)

```text
✔ [3/18] Built LexVerify.Core.Basic (385ms)
✔ [5/18] Built LexVerify.Core.Plazos (403ms)
✔ [7/18] Built LexVerify.Core.Silencio (376ms)
✔ [9/18] Built LexVerify.Core.UIT (280ms)
✔ [11/18] Built LexVerify.Core (234ms)
✔ [13/18] Built LexVerify.Laws.EsSalud_26790.AportesYSubsidios (271ms)
✔ [15/18] Built LexVerify.Laws.EsSalud_26790 (249ms)
✖ [17/18] Building LexVerify.Audits.EsSalud_Audit (250ms)
trace: .> LEAN_PATH=/private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-grr1c16b/lean/.lake/build/lib/lean /Users/herivera/.elan/toolchains/leanprover--lean4---v4.37.0/bin/lean /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-grr1c16b/lean/LexVerify/Audits/EsSalud_Audit.lean -o /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-grr1c16b/lean/.lake/build/lib/lean/LexVerify/Audits/EsSalud_Audit.olean -i /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-grr1c16b/lean/.lake/build/lib/lean/LexVerify/Audits/EsSalud_Audit.ilean -c /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-grr1c16b/lean/.lake/build/ir/LexVerify/Audits/EsSalud_Audit.c --setup /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-grr1c16b/lean/.lake/build/ir/LexVerify/Audits/EsSalud_Audit.setup.json --json
error: LexVerify/Audits/EsSalud_Audit.lean:16:28: omega could not prove the goal:
a possible counterexample may satisfy the constraints
  16 ≤ a ≤ 20
where
 a := ↑d
Some required targets logged failures:
- LexVerify.Audits.EsSalud_Audit
error: build failed
```
