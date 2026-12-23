# Catálogo de Legal CVEs — LexVerify-PE

Inconsistencias normativas demostradas formalmente en Lean 4 sin `sorry`.

| CVE ID | Severidad | Categoría | Norma | Teorema Lean 4 | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| [LEGAL-CVE-2026-0001](./LEGAL-CVE-2026-0001.md) | `critica` | `contradiccion` | D.S. N.° 004-2019-JUS (TUO de la Ley N.° 27444) | `cve_lpag_art225_contradiccion` | `verificado` |
| [LEGAL-CVE-2026-0002](./LEGAL-CVE-2026-0002.md) | `alta` | `vacio_legal` | D.S. N.° 004-2019-JUS (TUO de la Ley N.° 27444) | `cve_lpag_art225_vacio_legal` | `verificado` |
| [LEGAL-CVE-2026-0003](./LEGAL-CVE-2026-0003.md) | `media` | `error_plazo` | D.S. N.° 004-2019-JUS (mod. Ley N.° 31603) | `cve_lpag_asimetria_reconsideracion_dia16` | `verificado` |
| [LEGAL-CVE-2026-0004](./LEGAL-CVE-2026-0004.md) | `alta` | `descalce_aritmetico` | D.S. N.° 179-2004-EF (TUO de la LIR, mod. D.L. N.° 1258 y Ley N.° 30296) | `cve_lir_contraejemplo_2026` | `verificado` |
| [LEGAL-CVE-2026-0005](./LEGAL-CVE-2026-0005.md) | `media` | `error_plazo` | D.S. N.° 003-97-TR (TUO del D.L. N.° 728) | `cve_dl728_art36_divergencia_naturales_vs_habiles` | `verificado` |
| [LEGAL-CVE-2026-0006](./LEGAL-CVE-2026-0006.md) | `alta` | `vacio_legal` | D.S. N.° 016-2009-MTC (TUO del Reglamento Nacional de Tránsito) | `cve_rnt_art336_salto_y_dia_cero` | `verificado` |
| [LEGAL-CVE-2026-0007](./LEGAL-CVE-2026-0007.md) | `critica` | `descalce_aritmetico` | Ley N.° 29571 (Código de Protección y Defensa del Consumidor) | `cve_consumidor_art110_acantilado_microempresa_2026` | `verificado` |
| [LEGAL-CVE-2026-0008](./LEGAL-CVE-2026-0008.md) | `alta` | `error_plazo` | D.S. N.° 133-2013-EF (TUO del Código Tributario) | `cve_ct_art43_asimetria_prescripcion` | `verificado` |
| [LEGAL-CVE-2026-0009](./LEGAL-CVE-2026-0009.md) | `critica` | `descalce_aritmetico` | D.S. N.° 013-2013-PRODUCE (TUO MYPE) vs D.S. N.° 003-97-TR (D.L. 728) | `cve_mype_vs_dl728_acantilado_laboral_2026` | `verificado` |
| [LEGAL-CVE-2026-0010](./LEGAL-CVE-2026-0010.md) | `alta` | `contradiccion` | Constitución Política del Perú (1993) | `cve_constitucion_art134_asimetria_anio5` | `verificado` |
| [LEGAL-CVE-2026-0011](./LEGAL-CVE-2026-0011.md) | `media` | `vacio_legal` | Ley N.° 32069 (Ley General de Contrataciones Públicas) | `cve_contrataciones_32069_umbral_8uit_2026` | `verificado` |
| [LEGAL-CVE-2026-0012](./LEGAL-CVE-2026-0012.md) | `media` | `error_plazo` | LPAG (D.S. 004-2019-JUS) · Código Tributario · D.L. 728 · Consumo (Ley 31435) | `cve_crosslaw_fragmentacion_plazos_impugnacion` | `verificado` |
| [LEGAL-CVE-2026-0013](./LEGAL-CVE-2026-0013.md) | `alta` | `contradiccion` | Ley N.° 29733 (Ley de Protección de Datos Personales) | `cve_lpdp_art39_intervalo_vacio_2026` | `verificado` |
| [LEGAL-CVE-2026-0014](./LEGAL-CVE-2026-0014.md) | `alta` | `error_plazo` | Decreto Legislativo N.° 295 (Código Civil) | `cve_cc_art2001_asimetria_contractual_extracontractual` | `verificado` |
| [LEGAL-CVE-2026-0015](./LEGAL-CVE-2026-0015.md) | `critica` | `regresion_modificatoria` | D.L. N.° 635 (Código Penal) mod. por Ley N.° 31751 | `cve_cp_art84_tope_suspension_ley31751` | `verificado` |
| [LEGAL-CVE-2026-0016](./LEGAL-CVE-2026-0016.md) | `alta` | `descalce_aritmetico` | D.S. N.° 001-97-TR (Art. 4°) y Ley N.° 27735 (Art. 6°) | `cve_cts_gratificaciones_acantilado_parcial` | `verificado` |
| [LEGAL-CVE-2026-0017](./LEGAL-CVE-2026-0017.md) | `critica` | `descalce_aritmetico` | D.L. N.° 937 (Art. 7°) y D.S. N.° 055-99-EF (Art. 17°) | `cve_nrus_igv_acantilado_tributario` | `verificado` |
| [LEGAL-CVE-2026-0018](./LEGAL-CVE-2026-0018.md) | `media` | `vacio_legal` | Ley N.° 26859 (Ley Orgánica de Elecciones) | `cve_loe_art20_paradoja_fragmentacion_5pct` | `verificado` |
| [LEGAL-CVE-2026-0019](./LEGAL-CVE-2026-0019.md) | `alta` | `contradiccion` | Ley N.° 26702 (Ley General del Sistema Financiero) | `cve_sbs_art152_asimetria_fsd_persona_juridica` | `verificado` |
| [LEGAL-CVE-2026-0020](./LEGAL-CVE-2026-0020.md) | `critica` | `descalce_aritmetico` | Ley N.° 26702 (mod. D.L. N.° 1531 y D.L. N.° 1646) | `cve_sbs_art199_vs_art204_fragilidad_exposicion_unica` | `verificado` |
| [LEGAL-CVE-2026-0021](./LEGAL-CVE-2026-0021.md) | `alta` | `descalce_aritmetico` | Resolución SBS N.° 3274-2017 (Reglamento de Conducta de Mercado) | `cve_sbs3274_art29_acantilado_dos_cuotas` | `verificado` |
| [LEGAL-CVE-2026-0022](./LEGAL-CVE-2026-0022.md) | `alta` | `contradiccion` | Resolución SBS N.° 3274-2017 y Art. 85° del Código del Consumidor | `cve_sbs3274_art33_colision_preaviso_45_vs_prudencial` | `verificado` |
| [LEGAL-CVE-2026-0023](./LEGAL-CVE-2026-0023.md) | `alta` | `vacio_legal` | D.S. N.° 021-2019-JUS (TUO de la Ley N.° 27806) | `cve_transparencia_art11_prorroga_sin_techo` | `verificado` |
| [LEGAL-CVE-2026-0024](./LEGAL-CVE-2026-0024.md) | `media` | `descalce_aritmetico` | Ley N.° 29783 (Ley de Seguridad y Salud en el Trabajo) | `cve_sst_art29_art34_acantilado_20_trabajadores` | `verificado` |
| [LEGAL-CVE-2026-0025](./LEGAL-CVE-2026-0025.md) | `alta` | `contradiccion` | D.S. N.° 030-2019-PCM (TUO del D.L. N.° 1034) | `cve_dl1034_art46_intervalo_vacio_muy_grave_2026` | `verificado` |
| [LEGAL-CVE-2026-0026](./LEGAL-CVE-2026-0026.md) | `alta` | `descalce_aritmetico` | Ley N.° 26887 (Ley General de Sociedades) | `cve_lgs_art220_art407_acantilado_tercio_capital` | `verificado` |
| [LEGAL-CVE-2026-0027](./LEGAL-CVE-2026-0027.md) | `alta` | `descalce_aritmetico` | D.L. N.° 1057 mod. Ley N.° 31131 | `cve_cas_art6_asimetria_beneficios_vs_privado` | `verificado` |
| [LEGAL-CVE-2026-0028](./LEGAL-CVE-2026-0028.md) | `critica` | `contradiccion` | Ley N.° 28611 mod. Ley N.° 30011 | `cve_lga_art136_colision_30000uit_vs_ingresos_cero_2026` | `verificado` |
| [LEGAL-CVE-2026-0029](./LEGAL-CVE-2026-0029.md) | `alta` | `contradiccion` | Decreto Legislativo N.° 1276 (Marco de Responsabilidad y Transparencia Fiscal) | `cve_dl1276_art6_deriva_deuda_con_deficit_1pct` | `verificado` |
| [LEGAL-CVE-2026-0030](./LEGAL-CVE-2026-0030.md) | `alta` | `vacio_legal` | Decreto Ley N.° 26123 (Ley Orgánica del BCRP) | `cve_bcrp_art61_art77_efecto_compuesto_base_monetaria` | `verificado` |
| [LEGAL-CVE-2026-0031](./LEGAL-CVE-2026-0031.md) | `alta` | `descalce_aritmetico` | Ley N.° 26790 (Seguridad Social en Salud — EsSalud) | `cve_essalud_art6_tasa_efectiva_part_time_sobre_rmv` | `verificado` |
| [LEGAL-CVE-2026-0032](./LEGAL-CVE-2026-0032.md) | `alta` | `descalce_aritmetico` | D.S. N.° 054-97-EF (TUO del Sistema Privado de Pensiones) | `cve_spp_art30_art41_acantilado_edad_65_y_densidad` | `verificado` |
| [LEGAL-CVE-2026-0033](./LEGAL-CVE-2026-0033.md) | `media` | `descalce_aritmetico` | Ley N.° 27972 (Ley Orgánica de Municipalidades) | `cve_lom_art23_asimetria_redondeo_dos_tercios` | `verificado` |
| [LEGAL-CVE-2026-0034](./LEGAL-CVE-2026-0034.md) | `alta` | `error_plazo` | Ley N.° 31307 (Nuevo Código Procesal Constitucional) | `cve_ncpc_art45_asimetria_plazo_amparo_60_vs_30` | `verificado` |
| [LEGAL-CVE-2026-0035](./LEGAL-CVE-2026-0035.md) | `critica` | `descalce_aritmetico` | D.L. N.° 937 + D.S. 055-99-EF + Ley N.° 26790 (EsSalud) + D.S. 013-2013-PRODUCE (MYPE) | `cve_crosslaw_trampa_formalizacion_mype_2026` | `verificado` |
