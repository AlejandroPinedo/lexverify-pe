# Contribuir a LexVerify-PE

¡Las contribuciones de juristas, economistas e ingenieros de verificación formal son bienvenidas!

## Principios Obligatorios

1. **Cero alucinaciones normativas:** Toda definición o axioma en Lean 4 debe citar `ley`, `articulo`, `inciso`, `fechaVigencia` y `fuente` mediante `NormRef`.
2. **Compilación limpia sin `sorry`:** `lake build` debe pasar sin errores y ningún archivo fuera de `lean/LexVerify/Conjectures/` puede contener `sorry`.
3. **Sin `Mathlib` innecesario:** Prioriza tipos de `Core/` y tácticas nativas (`omega`, `decide`, `simp`) para mantener compilaciones rápidas.

## Cómo agregar una nueva Ley Peruana

1. Guarda el texto verificado en `data/raw/<norma>.txt` (o `.html`).
2. Registra la norma en `data/laws_registry.json` indicando `expected_articles` y, cuando la formalices, `lean_symbols`.
3. Ejecuta la ingesta y valida el esquema canónico:
   ```bash
   cd pipeline && .venv/bin/python -m ingest.runner --all
   ```
4. Crea `lean/LexVerify/Laws/<Modulo>/` y `lean/LexVerify/Audits/<Modulo>_Audit.lean` y regístralos en `lean/LexVerify/Audits.lean` y `lean/LexVerify.lean`.
5. Si demuestras un defecto normativo con contraejemplo concreto, agrégalo a `data/canonical/legal_cves.json` y regenera reportes + bundle web; si además agregas una modificatoria simulada en `data/amendments/*.json`, valida también el detector de regresiones:
   ```bash
   cd pipeline
   .venv/bin/python -m verifier.cve_reporter --verify-lean
   .venv/bin/python -m verifier.regression --all --expect-regression --output-dir ../reports/regressions
   .venv/bin/python -m verifier.export_web_data
   .venv/bin/pytest -v
   ```
6. Abre un Pull Request contra `main`; GitHub Actions ejecutará automáticamente `lake build`, `pytest`, el detector de regresiones y el build web.
