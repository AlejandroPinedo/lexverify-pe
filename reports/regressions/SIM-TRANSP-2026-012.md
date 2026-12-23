# Reporte de Regresión Normativa: SIM-TRANSP-2026-012

| Campo | Valor |
| :--- | :--- |
| **ID Modificatoria** | `SIM-TRANSP-2026-012` |
| **Norma Propuesta** | Proyecto de Modificatoria al TUO Ley N.° 27806 (Simulación) — Ampliación del plazo ordinario de entrega a 30 días hábiles (Art. 11°) |
| **Ley Afectada** | `transparencia_27806` |
| **Módulo Auditado** | `LexVerify.Audits.Transparencia_Audit` |
| **Baseline (`lake build`)** | `True` |
| **Post-Modificatoria** | `False` |
| **Estado** | **REGRESIÓN DETECTADA** |

## Teoremas e Invariantes Rotos

| Teorema Roto | Archivo Lean | Línea | Error del Compilador |
| :--- | :--- | ---: | :--- |
| `entrega_sin_prorroga_es_10_dias` | `LexVerify/Audits/Transparencia_Audit.lean` | 15 | `Tactic `decide` proved that the proposition` |
| `cve_transparencia_art11_prorroga_sin_techo` | `LexVerify/Audits/Transparencia_Audit.lean` | 32 | `Tactic `decide` proved that the proposition` |

## Diff del Texto Legal

```diff
--- a/Art. 11 (inc. 1)
+++ b/Art. 11 (inc. 1)
@@ -1 +1 @@
-La entidad debe entregar la información requerida en un plazo máximo de diez (10) días hábiles contados desde la presentación.
+La entidad debe entregar la información requerida en un plazo máximo de treinta (30) días hábiles contados desde la presentación.
```

## Diff en Formalización Lean 4

```diff
--- a/lean/LexVerify/Laws/Transparencia_27806/AccesoInformacion.lean
+++ b/lean/LexVerify/Laws/Transparencia_27806/AccesoInformacion.lean
@@ -1 +1 @@
-def plazoOrdinarioEntregaHabiles : Nat := 10
+def plazoOrdinarioEntregaHabiles : Nat := 30
```

## Salida del Compilador (`lake build`)

```text
✔ [3/18] Built LexVerify.Core.Basic (381ms)
✔ [5/18] Built LexVerify.Core.Plazos (401ms)
✔ [7/18] Built LexVerify.Core.Silencio (401ms)
✔ [9/18] Built LexVerify.Core.UIT (278ms)
✔ [11/18] Built LexVerify.Core (257ms)
✔ [13/18] Built LexVerify.Laws.Transparencia_27806.AccesoInformacion (257ms)
✔ [15/18] Built LexVerify.Laws.Transparencia_27806 (247ms)
✖ [17/18] Building LexVerify.Audits.Transparencia_Audit (247ms)
trace: .> LEAN_PATH=/private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-mq8uwmn6/lean/.lake/build/lib/lean /Users/herivera/.elan/toolchains/leanprover--lean4---v4.37.0/bin/lean /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-mq8uwmn6/lean/LexVerify/Audits/Transparencia_Audit.lean -o /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-mq8uwmn6/lean/.lake/build/lib/lean/LexVerify/Audits/Transparencia_Audit.olean -i /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-mq8uwmn6/lean/.lake/build/lib/lean/LexVerify/Audits/Transparencia_Audit.ilean -c /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-mq8uwmn6/lean/.lake/build/ir/LexVerify/Audits/Transparencia_Audit.c --setup /private/var/folders/y9/l517gtzj3n3_m2f5kz_mf56r0000gp/T/lexverify-shadow-mq8uwmn6/lean/.lake/build/ir/LexVerify/Audits/Transparencia_Audit.setup.json --json
error: LexVerify/Audits/Transparencia_Audit.lean:15:2: Tactic `decide` proved that the proposition
  plazoEfectivoEntregaHabiles false 0 = 10 ∧ plazoAvisoProrrogaHabiles = 2
is false
error: LexVerify/Audits/Transparencia_Audit.lean:32:2: Tactic `decide` proved that the proposition
  plazoEfectivoEntregaHabiles false 0 = 10 ∧
    plazoEfectivoEntregaHabiles true 90 = 100 ∧ plazoEfectivoEntregaHabiles true 90 > 30
is false
Some required targets logged failures:
- LexVerify.Audits.Transparencia_Audit
error: build failed
```
