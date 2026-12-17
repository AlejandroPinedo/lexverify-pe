# LexVerify-PE

**Code Review y Verificación Formal de Leyes Peruanas con Lean 4.**

LexVerify-PE modela normas vigentes del ordenamiento jurídico peruano como código verificable en Lean 4, demuestra propiedades esperadas (invariantes legales) y documenta inconsistencias reproducibles (*Legal CVEs*) con artículos citados, contraejemplo concreto y prueba compilable.

## Principios de Ingeniería

1. **Cero alucinaciones normativas:** Toda definición, tipo o axioma en Lean 4 incluye trazabilidad exacta (`ley`, `articulo`, `inciso`, `fecha_vigencia`, `fuente`).
2. **El compilador es la fuente de verdad:** Ninguna fase termina si `lake build` falla. Prohibido `sorry` fuera de `lean/LexVerify/Conjectures/`.
3. **Arquitectura modular y compilación rápida:** Se evita `Mathlib` completo cuando `Std` y tácticas nativas (`omega`, `decide`, `simp`) bastan.
4. **Ejecución por fases con Gate Checks:** Desarrollo incremental verificado fase a fase.

## Estructura del Monorepo

```text
lexverify-pe/
├── lean/                    # Workspace Lean 4 (lakefile.lean, lean-toolchain)
│   ├── LexVerify/
│   │   ├── Core/            # Primitivas comunes (NormRef, MontoCentimos, PlazoDias)
│   │   ├── Laws/            # Módulos por norma (Fase 1+)
│   │   ├── Audits/          # Teoremas de invariantes y Legal CVEs (Fase 1+)
│   │   └── Conjectures/     # Borradores abiertos con sorry explícito
│   └── LexVerifyTests/      # Tests compilables en Lean 4
├── pipeline/                # Ingesta, parseo y formalización asistida (Python 3.12)
│   ├── schemas/             # Esquema JSON canónico
│   ├── ingest/              # Conectores/parsers oficiales
│   ├── verifier/            # Loop LLM -> Lean 4 -> lake build
│   └── tests/               # Suite pytest
├── data/
│   ├── raw/                 # Textos legales originales versionados
│   └── canonical/           # Normas estructuradas en JSON
├── reports/                 # Legal CVEs en Markdown
├── web/                     # Frontend React + TypeScript + Tailwind (Fase 4)
├── Dockerfile
└── .github/workflows/ci.yml
```

## Configuración Local

### 1. Lean 4 (`elan` y `lake`)

```bash
curl https://elan.lean-lang.org/elan-init.sh -sSf | sh -s -- -y --default-toolchain leanprover/lean4:stable
export PATH="$HOME/.elan/bin:$PATH"
cd lean && lake build
```

### 2. Pipeline Python 3.12

```bash
uv venv --python 3.12 pipeline/.venv
uv pip install --python pipeline/.venv/bin/python -e "pipeline[dev]"
cd pipeline && .venv/bin/pytest -v
```

### 3. Plataforma Web Pública (`web/`)

```bash
cd pipeline && .venv/bin/python -m verifier.export_web_data
cd ../web && npm install && npm run dev
```

### 4. Docker (CI / Reproducibilidad)

```bash
docker build -t lexverify-pe .
docker run --rm lexverify-pe
```

## Estado Actual

- **Fase 0 (Bootstrap del Entorno y Scaffolding):** Completada.
- **Fase 1 (MVP Vertical Slice — LPAG 27444 y TUO LIR 5ta Cat.):** Completada.
- **Fase 2 (Ingesta Automatizada y Escalado Multi-Ley):** Completada.
- **Fase 3 (Pipeline Agéntico y Detección de Regresiones):** Completada.
- **Fase 4 (Plataforma Web Pública — Explorer de Legal CVEs):** Completada.
