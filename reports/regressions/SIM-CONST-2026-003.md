# Reporte de Regresión Normativa: SIM-CONST-2026-003

| Campo | Valor |
| :--- | :--- |
| **ID Modificatoria** | `SIM-CONST-2026-003` |
| **Norma Propuesta** | Proyecto de Reforma Constitucional (Simulación) — Disolución del Congreso tras 1 sola censura (Art. 134°) |
| **Ley Afectada** | `constitucion_1993` |
| **Módulo Auditado** | `LexVerify.Audits.Constitucion_Audit` |
| **Baseline (`lake build`)** | `True` |
| **Post-Modificatoria** | `False` |
| **Estado** | **REGRESIÓN DETECTADA** |

## Teoremas e Invariantes Rotos

| Teorema Roto | Archivo Lean | Línea | Error del Compilador |
| :--- | :--- | ---: | :--- |
| `no_disolucion_con_una_censura` | `LexVerify/Audits/Constitucion_Audit.lean` | 20 | `unsolved goals` |

## Diff del Texto Legal

```diff
--- a/Art. 134
+++ b/Art. 134
@@ -1 +1 @@
-El Presidente de la República puede disolver el Congreso cuando éste haya censurado o negado confianza a dos (2) Consejos de Ministros.
+El Presidente de la República puede disolver el Congreso cuando éste haya censurado o negado confianza a un (1) Consejo de Ministros.
```

## Diff en Formalización Lean 4

```diff
--- a/lean/LexVerify/Laws/Constitucion_1993/EquilibrioPoderes.lean
+++ b/lean/LexVerify/Laws/Constitucion_1993/EquilibrioPoderes.lean
@@ -1,2 +1,2 @@
   decide (s.anioMandato < 5) &&
-  decide (2 ≤ s.gabinetesCensurados)
+  decide (1 ≤ s.gabinetesCensurados)
```

## Salida del Compilador (`lake build`)

```text
✔ [3/18] Built LexVerify.Core.Basic (366ms)
✔ [5/18] Built LexVerify.Core.Plazos (392ms)
✔ [7/18] Built LexVerify.Core.Silencio (412ms)
✔ [9/18] Built LexVerify.Core.UIT (261ms)
✔ [11/18] Built LexVerify.Core (257ms)
✔ [13/18] Built LexVerify.Laws.Constitucion_1993.EquilibrioPoderes (291ms)
✔ [15/18] Built LexVerify.Laws.Constitucion_1993 (268ms)
✖ [17/18] Building LexVerify.Audits.Constitucion_Audit (259ms)
trace: .> LEAN_PATH=/private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-ncak0852/lean/.lake/build/lib/lean /Users/herivera/.elan/toolchains/leanprover--lean4---v4.37.0/bin/lean /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-ncak0852/lean/LexVerify/Audits/Constitucion_Audit.lean -o /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-ncak0852/lean/.lake/build/lib/lean/LexVerify/Audits/Constitucion_Audit.olean -i /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-ncak0852/lean/.lake/build/lib/lean/LexVerify/Audits/Constitucion_Audit.ilean -c /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-ncak0852/lean/.lake/build/ir/LexVerify/Audits/Constitucion_Audit.c --setup /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-ncak0852/lean/.lake/build/ir/LexVerify/Audits/Constitucion_Audit.setup.json --json
error: LexVerify/Audits/Constitucion_Audit.lean:20:45: unsolved goals
s : EstadoConstitucional
hCens : s.gabinetesCensurados = 1
⊢ s.congresoDisuelto = false → s.presidenteVacado = false → s.enEstadoDeSitio = false → 5 ≤ s.anioMandato
Some required targets logged failures:
- LexVerify.Audits.Constitucion_Audit
error: build failed
```
