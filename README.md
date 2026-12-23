# LexVerify-PE

[![LexVerify-PE CI](https://github.com/AlejandroPinedo/lexverify-pe/actions/workflows/ci.yml/badge.svg)](https://github.com/AlejandroPinedo/lexverify-pe/actions/workflows/ci.yml)
[![GitHub Pages](https://github.com/AlejandroPinedo/lexverify-pe/actions/workflows/pages.yml/badge.svg)](https://alejandropinedo.github.io/lexverify-pe/)

**Code Review y Verificación Formal de Leyes Peruanas con Lean 4.**

LexVerify-PE modela normas vigentes del ordenamiento jurídico peruano como código verificable en Lean 4 (`0 sorry`, sin `Mathlib` pesado), demuestra invariantes legales y documenta inconsistencias reproducibles (**Legal CVEs**) con artículos citados, contraejemplo concreto, prueba compilable y simuladores interactivos en la web.

> **Explorer Público (GitHub Pages):** https://alejandropinedo.github.io/lexverify-pe/

## Arquitectura

```mermaid
flowchart LR
  A["Fuentes Oficiales (SPIJ / El Peruano / SUNAT)"] --> B["pipeline/ingest (Pydantic + BS4)"]
  B --> C["data/canonical/*.json (Esquema Canónico)"]
  C --> D["lean/LexVerify/Laws & Audits (Lean 4.37.0)"]
  D --> E["lake build (0 sorry)"]
  E --> F["reports/LEGAL-CVE-*.md & Regresiones"]
  E --> G["web/ (React + TS + Tailwind Explorer)"]
```

## Normas Auditadas (29 Leyes y Resoluciones en Lean 4)

| ID | Norma Oficial | Módulo Lean 4 | Estado |
| :--- | :--- | :--- | :--- |
| `lpag_27444` | D.S. N.° 004-2019-JUS + Ley N.° 31603 (TUO LPAG) | `LexVerify.Laws.LPAG_27444` | Formalizada y Auditada |
| `lir_tuo` | D.S. N.° 179-2004-EF + D.L. 1258 + D.S. 301-2025-EF (5ta Cat.) | `LexVerify.Laws.LIR_TUO` | Formalizada y Auditada |
| `dl_728_lpcl` | D.S. N.° 003-97-TR (TUO D.L. 728 — LPCL) | `LexVerify.Laws.DL_728` | Formalizada y Auditada |
| `rnt_016_2009_mtc` | D.S. N.° 016-2009-MTC (TUO Reglamento Nacional de Tránsito) | `LexVerify.Laws.RNT_MTC` | Formalizada y Auditada |
| `consumidor_29571` | Ley N.° 29571 + Ley N.° 31435 (Código del Consumidor) | `LexVerify.Laws.Consumidor_29571` | Formalizada y Auditada |
| `codigo_tributario` | D.S. N.° 133-2013-EF (TUO Código Tributario) | `LexVerify.Laws.CodigoTributario` | Formalizada y Auditada |
| `mype_013_2013` | D.S. N.° 013-2013-PRODUCE (TUO Ley MYPE) | `LexVerify.Laws.MYPE_013_2013` | Formalizada y Auditada |
| `constitucion_1993` | Constitución Política del Perú (Arts. 113°, 132°–134°) | `LexVerify.Laws.Constitucion_1993` | Formalizada y Auditada |
| `contrataciones_32069` | Ley N.° 32069 (Ley General de Contrataciones Públicas) | `LexVerify.Laws.Contrataciones_32069` | Formalizada y Auditada |
| `datos_personales_29733` | Ley N.° 29733 (Ley de Protección de Datos Personales) | `LexVerify.Laws.DatosPersonales_29733` | Formalizada y Auditada |
| `codigo_civil_295` | D.L. N.° 295 (Código Civil — Art. 2001°) | `LexVerify.Laws.CodigoCivil_295` | Formalizada y Auditada |
| `codigo_penal_635` | D.L. N.° 635 + Ley N.° 31751 (Código Penal — Prescripción) | `LexVerify.Laws.CodigoPenal_635` | Formalizada y Auditada |
| `cts_gratificaciones` | D.S. N.° 001-97-TR (CTS) y Ley N.° 27735 (Gratificaciones) | `LexVerify.Laws.CTS_Gratificaciones` | Formalizada y Auditada |
| `igv_nrus` | D.S. N.° 055-99-EF (IGV) y D.L. N.° 937 (Nuevo RUS) | `LexVerify.Laws.IGV_NRUS` | Formalizada y Auditada |
| `ley_electoral_26859` | Ley N.° 26859 (Ley Orgánica de Elecciones) | `LexVerify.Laws.LeyElectoral_26859` | Formalizada y Auditada |
| `sistema_financiero_26702` | Ley N.° 26702 + D.L. 1531 + D.L. 1646 (Sistema Financiero y SBS) | `LexVerify.Laws.SistemaFinanciero_26702` | Formalizada y Auditada |
| `sbs_conducta_mercado_3274_2017` | Resolución SBS N.° 3274-2017 + Res. SBS 1870-2020 (Conducta de Mercado) | `LexVerify.Laws.ConductaMercado_SBS_3274` | Formalizada y Auditada |
| `transparencia_27806` | D.S. N.° 021-2019-JUS (TUO Ley N.° 27806 — Transparencia) | `LexVerify.Laws.Transparencia_27806` | Formalizada y Auditada |
| `sst_29783` | Ley N.° 29783 (Ley de Seguridad y Salud en el Trabajo) | `LexVerify.Laws.SST_29783` | Formalizada y Auditada |
| `libre_competencia_1034` | D.S. N.° 030-2019-PCM (TUO D.L. N.° 1034 — Libre Competencia) | `LexVerify.Laws.LibreCompetencia_1034` | Formalizada y Auditada |
| `sociedades_26887` | Ley N.° 26887 (Ley General de Sociedades) | `LexVerify.Laws.Sociedades_26887` | Formalizada y Auditada |
| `cas_1057` | D.L. N.° 1057 mod. Ley N.° 31131 (Régimen Especial CAS) | `LexVerify.Laws.CAS_1057` | Formalizada y Auditada |
| `ambiente_28611` | Ley N.° 28611 mod. Ley N.° 30011 (Ley General del Ambiente / OEFA) | `LexVerify.Laws.Ambiente_28611` | Formalizada y Auditada |
| `responsabilidad_fiscal_1276` | D.L. N.° 1276 (Responsabilidad y Transparencia Fiscal) | `LexVerify.Laws.ResponsabilidadFiscal_1276` | Formalizada y Auditada |
| `ley_bcrp_26123` | Decreto Ley N.° 26123 (Ley Orgánica del BCRP) | `LexVerify.Laws.BCRP_26123` | Formalizada y Auditada |
| `salud_essalud_26790` | Ley N.° 26790 (Seguridad Social en Salud — EsSalud) | `LexVerify.Laws.EsSalud_26790` | Formalizada y Auditada |
| `pensiones_spp_054_97` | D.S. N.° 054-97-EF (TUO Sistema Privado de Pensiones / AFP) | `LexVerify.Laws.Pensiones_SPP_054_97` | Formalizada y Auditada |
| `municipalidades_27972` | Ley N.° 27972 (Ley Orgánica de Municipalidades) | `LexVerify.Laws.Municipalidades_27972` | Formalizada y Auditada |
| `procesal_constitucional_31307` | Ley N.° 31307 (Nuevo Código Procesal Constitucional) | `LexVerify.Laws.ProcesalConstitucional_31307` | Formalizada y Auditada |

## Catálogo de Legal CVEs Verificados (35)

Ver el índice completo en [reports/README.md](./reports/README.md):
* `LEGAL-CVE-2026-0001`..`0003`: Colisión y vacío en Art. 225 LPAG + ventana asimétrica post Ley N.° 31603.
* `LEGAL-CVE-2026-0004`: Descalce de retención en exceso en 5ta categoría (Art. 75° vs Art. 46° TUO LIR, S/ 2,310.00 en 2026).
* `LEGAL-CVE-2026-0005`: Divergencia de caducidad laboral Art. 36° D.L. 728 (30 días naturales = 22 días hábiles).
* `LEGAL-CVE-2026-0006`: Vacío de día 0 y salto abrupto (+S/ 880.00) en pronto pago Art. 336° RNT.
* `LEGAL-CVE-2026-0007`: Acantilado sancionador de 30x en Art. 110° del Código del Consumidor al cruzar 150 UIT.
* `LEGAL-CVE-2026-0008`: Asimetría de prescripción Art. 43° Código Tributario (4 años contribuyente vs 6/10 años SUNAT).
* `LEGAL-CVE-2026-0009`: Acantilado Cross-Law MYPE vs D.L. 728 en 150 UIT (2x) y 1,700 UIT (3x tope).
* `LEGAL-CVE-2026-0010`: Asimetría constitucional Año 5 (Art. 134° bloquea disolución mientras subsisten censura y vacancia).
* `LEGAL-CVE-2026-0011`: Discontinuidad de apelación precontractual en el umbral de 8 UIT (Ley N.° 32069).
* `LEGAL-CVE-2026-0012`: Fragmentación Cross-Law de plazos de impugnación (15 / 20 / 22 / 30 días).
* `LEGAL-CVE-2026-0013`: Intervalo sancionador vacío en Art. 39° LPDP (piso 0.5 UIT vs tope 10% de ingresos).
* `LEGAL-CVE-2026-0014`: Asimetría prescriptiva de 5x (10 años vs 2 años) en Art. 2001° del Código Civil.
* `LEGAL-CVE-2026-0015`: Extinción penal anticipada en penas bajas por tope de suspensión de 1 año (Ley N.° 31751).
* `LEGAL-CVE-2026-0016`: Acantilado binario en CTS (239 vs 240 min/día) y Gratificaciones (29 vs 30 días).
* `LEGAL-CVE-2026-0017`: Acantilado tributario >28x entre Nuevo RUS Categoría 2 (S/ 50) y débito IGV-IPM 18%.
* `LEGAL-CVE-2026-0018`: Exclusión total en la barrera del 5% (Art. 20° LOE) con 21+ listas simétricas.
* `LEGAL-CVE-2026-0019`: Exclusión asimétrica de depósitos a plazo y ahorros de PJ lucrativas en FSD (Ley N.° 26702 Art. 152°).
* `LEGAL-CVE-2026-0020`: Fragilidad ante default único del 15% Tier 1 entre Art. 199° (Basilea III) y Art. 204° (D.L. 1646).
* `LEGAL-CVE-2026-0021`: Acantilado de 2 cuotas en pago anticipado vs adelanto de cuotas (Resolución SBS N.° 3274-2017 Art. 29°).
* `LEGAL-CVE-2026-0022`: Colisión entre preaviso de 45 días (Arts. 33°–34° Res. SBS 3274-2017) y excepción prudencial de 0 días.
* `LEGAL-CVE-2026-0023`: Prórroga sin techo numérico en Art. 11° del TUO de Transparencia (D.S. N.° 021-2019-JUS).
* `LEGAL-CVE-2026-0024`: Acantilado SST en 20 trabajadores: salto 4x en órgano y RISST obligatorio (Ley N.° 29783).
* `LEGAL-CVE-2026-0025`: Intervalo sancionador vacío en infracciones muy graves del TUO D.L. 1034 (>1,000 UIT vs tope 12%).
* `LEGAL-CVE-2026-0026`: Acantilado societario de disolución en 1/3 del capital pagado (Ley N.° 26887 Arts. 220° y 407°).
* `LEGAL-CVE-2026-0027`: Asimetría salarial de 20x en beneficios anuales CAS vs régimen privado (D.L. 1057 Art. 6°).
* `LEGAL-CVE-2026-0028`: Colisión entre techo de 30,000 UIT (Ley 28611/30011 Art. 136°) y límite 10% con ingresos cero.
* `LEGAL-CVE-2026-0029`: Deriva dinámica de deuda pública (30% → 31% PBI) bajo déficit anual de 1% (D.L. 1276 Art. 6°).
* `LEGAL-CVE-2026-0030`: Acumulación plurianual sin tope de stock en compras secundarias del BCRP (D.L. 26123 Arts. 61° y 77°).
* `LEGAL-CVE-2026-0031`: Tasa efectiva >20% en EsSalud para contratos part-time por piso de RMV (Ley 26790 Art. 6°).
* `LEGAL-CVE-2026-0032`: Acantilado etario a los 65 años y reemplazo del 10% en el SPP (D.S. 054-97-EF Arts. 30° y 41°).
* `LEGAL-CVE-2026-0033`: Asimetría de redondeo entero en dos tercios (66% vs 71%) para vacancia municipal (Ley 27972 Art. 23°).
* `LEGAL-CVE-2026-0034`: Asimetría temporal 2x (60 vs 30 días hábiles) en prescripción del amparo (Ley 31307 Art. 45°).
* `LEGAL-CVE-2026-0035`: **Cross-Law:** Trampa de formalización MYPE al superar S/ 8,000/mes (acantilado NRUS → IGV 18% + tasa efectiva EsSalud >20% + salto indemnizatorio 2x).

## Capacidades v2.0 (Escalado, Calculadoras y Watchdog)

* **Calculadoras Ciudadanas (`web/` → pestaña *Calculadoras*):** Simulador gratuito en tiempo real de IR 5ta Categoría (2026), Gratificación + CTS + Despido MYPE/728, Reparto Electoral D'Hondt + Valla 5% (`CifraRepartidora.lean`) y Trampa Cross-Law.
* **Arquitectura Web Lazy (`web/public/data/`):** Índice ligero (`index.json`) + 29 módulos cargados bajo demanda (`laws/*.json`), badges **Legal CVSS** deterministas y enlace **Lean 4 Web 1-Clic** hacia `live.lean-lang.org`.
* **Pruebas de Paridad Lean ↔ TypeScript:** `npm run test:parity` verifica que las funciones de TypeScript reproduzcan los mismos valores y contraejemplos demostrados en Lean 4.
* **Escalado Zero-Token & Google Colab:** Filtro heurístico (`python -m ingest.formalizability_filter`) + notebook `notebooks/colab_batch_formalizer.ipynb` para pre-filtrar normas extensas y compilar borradores Lean 4 fuera de tu máquina.
* **Watchdog Legislativo (*El Peruano*):** `python -m ingest.el_peruano_monitor` + workflow semanal [weekly-monitor.yml](./.github/workflows/weekly-monitor.yml) que detecta normas modificadas y abre reportes automáticos.

## Detector de Regresiones por Modificatorias (23 Simulaciones)

El detector aislado en `lean/` ([regression.py](./pipeline/verifier/regression.py)) evalúa propuestas de reforma en `data/amendments/*.json` y genera reportes Markdown en `reports/regressions/`:

```bash
cd pipeline
.venv/bin/python -m verifier.regression --all --expect-regression --output-dir ../reports/regressions
```

Cubre 23 simulaciones activas en `data/amendments/*.json`, incluyendo todas las áreas clave: macrofiscal (D.L. 1276), monetaria (BCRP 26123), tributaria (LIR, CT, Nuevo RUS), laboral y salud (D.L. 728, MYPE, CTS, CAS, SST, EsSalud), pensiones (SPP), financiera (Ley 26702, SBS 3274-2017), competencia y consumidor (D.L. 1034, Ley 29571), societaria (LGS), ambiental (OEFA), contratación pública (Ley 32069), administrativa y transparencia (LPAG, Ley 27806), civil, penal, municipal, electoral y constitucional.

## Configuración Local

```bash
# 1. Lean 4
cd lean && lake build

# 2. Pipeline Python 3.12 (ingesta, tests, reportes y monitor)
uv venv --python 3.12 pipeline/.venv
uv pip install --python pipeline/.venv/bin/python -e "pipeline[dev]"
cd pipeline && .venv/bin/pytest -v

# 3. Plataforma Web
cd web && npm install && npm run dev
```

Para contribuir nuevas normas o Legal CVEs, revisa [CONTRIBUTING.md](./CONTRIBUTING.md).
