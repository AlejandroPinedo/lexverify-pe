/**
 * Pure TypeScript mirrors of the verified Lean 4 models (`LPAG_27444` and `LIR_TUO`).
 * Used exclusively to drive interactive counterexample exploration in the UI.
 */

export type TipoRecurso = "reconsideracion" | "apelacion";

export interface LpagArt225Input {
  recurso: TipoRecurso;
  esContraDesestimacion: boolean;
  optoSilencioNegativoPrevio: boolean;
  afectaInteresPublicoArt38_1: boolean;
}

export interface LpagArt225Result {
  aplicaPositivoArt35_1_2: boolean;
  aplicaNegativoArt38_2: boolean;
  outcome: "valido_positivo" | "valido_negativo" | "contradiccion" | "vacio_legal";
  message: string;
  triggeredCve: "LEGAL-CVE-2026-0001" | "LEGAL-CVE-2026-0002" | null;
}

export function evaluateLpagArt225(input: LpagArt225Input): LpagArt225Result {
  const aplicaPositivo =
    input.esContraDesestimacion && input.optoSilencioNegativoPrevio;
  const aplicaNegativo =
    input.esContraDesestimacion && input.afectaInteresPublicoArt38_1;

  if (aplicaPositivo && aplicaNegativo) {
    return {
      aplicaPositivoArt35_1_2: true,
      aplicaNegativoArt38_2: true,
      outcome: "contradiccion",
      message:
        "Colisión normativa: la remisión del Art. 225 dispara simultáneamente silencio positivo (Art. 35.1.2) y silencio negativo (Art. 38.2) sin regla de prelación.",
      triggeredCve: "LEGAL-CVE-2026-0001",
    };
  }
  if (!aplicaPositivo && !aplicaNegativo) {
    return {
      aplicaPositivoArt35_1_2: false,
      aplicaNegativoArt38_2: false,
      outcome: "vacio_legal",
      message:
        "Vacío legal: la remisión cerrada del Art. 225 al Art. 38 y al Art. 35.1.2 no cubre este supuesto.",
      triggeredCve: "LEGAL-CVE-2026-0002",
    };
  }
  if (aplicaPositivo) {
    return {
      aplicaPositivoArt35_1_2: true,
      aplicaNegativoArt38_2: false,
      outcome: "valido_positivo",
      message: "Aplica silencio administrativo positivo conforme al Art. 35.1.2.",
      triggeredCve: null,
    };
  }
  return {
    aplicaPositivoArt35_1_2: false,
    aplicaNegativoArt38_2: true,
    outcome: "valido_negativo",
    message: "Aplica silencio administrativo negativo conforme al Art. 38.2.",
    triggeredCve: null,
  };
}

export interface LpagTimelineResult {
  recurso: TipoRecurso;
  diaHabil: number;
  plazoBase: number;
  umbralNegativo: number;
  umbralPositivo: number;
  estadoNegativo: "pendiente" | "habilitadoSilencioNegativo";
  estadoPositivo: "pendiente" | "aprobadoPorSilencioPositivo";
  inAsymmetryWindow: boolean;
  triggeredCve: "LEGAL-CVE-2026-0003" | null;
}

export function evaluateLpagSilenceTimeline(
  recurso: TipoRecurso,
  diaHabil: number,
): LpagTimelineResult {
  const plazoNotificacionArt24_1 = 5;
  const plazoBase = recurso === "reconsideracion" ? 15 : 30;
  const umbralNegativo = plazoBase;
  const umbralPositivo = plazoBase + plazoNotificacionArt24_1;

  const estadoNegativo =
    diaHabil > umbralNegativo ? "habilitadoSilencioNegativo" : "pendiente";
  const estadoPositivo =
    diaHabil > umbralPositivo ? "aprobadoPorSilencioPositivo" : "pendiente";
  const inAsymmetryWindow =
    estadoNegativo === "habilitadoSilencioNegativo" &&
    estadoPositivo === "pendiente";

  return {
    recurso,
    diaHabil,
    plazoBase,
    umbralNegativo,
    umbralPositivo,
    estadoNegativo,
    estadoPositivo,
    inAsymmetryWindow,
    triggeredCve: inAsymmetryWindow ? "LEGAL-CVE-2026-0003" : null,
  };
}

export interface LirBracketItem {
  label: string;
  ratePct: number;
  baseSoles: number;
  taxSoles: number;
}

export interface LirQuintaResult {
  uitSoles: number;
  rentaBrutaSoles: number;
  gastosArt46Soles: number;
  deduccionFijaSoles: number;
  deduccionAdicionalAplicadaSoles: number;
  deduccionTotalArt46Soles: number;
  rentaNetaPlanillaSoles: number;
  rentaNetaAnualSoles: number;
  retencionArt75Soles: number;
  impuestoRealSoles: number;
  excesoRetenidoSoles: number;
  bracketsReal: LirBracketItem[];
  triggeredCve: "LEGAL-CVE-2026-0004" | null;
}

function computeScaleX100(
  uitCentimos: number,
  rnCentimos: number,
): { totalX100: number; brackets: LirBracketItem[] } {
  const t1 = Math.min(rnCentimos, 5 * uitCentimos);
  const t2 = Math.min(Math.max(0, rnCentimos - 5 * uitCentimos), 15 * uitCentimos);
  const t3 = Math.min(Math.max(0, rnCentimos - 20 * uitCentimos), 15 * uitCentimos);
  const t4 = Math.min(Math.max(0, rnCentimos - 35 * uitCentimos), 10 * uitCentimos);
  const t5 = Math.max(0, rnCentimos - 45 * uitCentimos);

  const specs: Array<[string, number, number]> = [
    ["Hasta 5 UIT", 8, t1],
    ["Más de 5 hasta 20 UIT", 14, t2],
    ["Más de 20 hasta 35 UIT", 17, t3],
    ["Más de 35 hasta 45 UIT", 20, t4],
    ["Más de 45 UIT", 30, t5],
  ];

  let totalX100 = 0;
  const brackets: LirBracketItem[] = specs.map(([label, ratePct, baseC]) => {
    const taxX100 = ratePct * baseC;
    totalX100 += taxX100;
    return {
      label,
      ratePct,
      baseSoles: baseC / 100,
      taxSoles: Math.floor(taxX100 / 100) / 100,
    };
  });

  return { totalX100, brackets };
}

export function calculateLirQuinta(
  uitSoles: number,
  rentaBrutaSoles: number,
  gastosArt46Soles: number,
): LirQuintaResult {
  const uitC = Math.max(100, Math.round(uitSoles * 100));
  const rbC = Math.max(0, Math.round(rentaBrutaSoles * 100));
  const gC = Math.max(0, Math.round(gastosArt46Soles * 100));

  const dedFijaC = 7 * uitC;
  const dedAdicC = Math.min(gC, 3 * uitC);
  const dedTotalC = dedFijaC + dedAdicC;

  const rnPlanillaC = Math.max(0, rbC - dedFijaC);
  const rnAnualC = Math.max(0, rbC - dedTotalC);

  const retScale = computeScaleX100(uitC, rnPlanillaC);
  const realScale = computeScaleX100(uitC, rnAnualC);

  const retCentimos = Math.floor(retScale.totalX100 / 100);
  const realCentimos = Math.floor(realScale.totalX100 / 100);
  const excesoCentimos = Math.max(0, retCentimos - realCentimos);

  return {
    uitSoles: uitC / 100,
    rentaBrutaSoles: rbC / 100,
    gastosArt46Soles: gC / 100,
    deduccionFijaSoles: dedFijaC / 100,
    deduccionAdicionalAplicadaSoles: dedAdicC / 100,
    deduccionTotalArt46Soles: dedTotalC / 100,
    rentaNetaPlanillaSoles: rnPlanillaC / 100,
    rentaNetaAnualSoles: rnAnualC / 100,
    retencionArt75Soles: retCentimos / 100,
    impuestoRealSoles: realCentimos / 100,
    excesoRetenidoSoles: excesoCentimos / 100,
    bracketsReal: realScale.brackets,
    triggeredCve: excesoCentimos > 0 ? "LEGAL-CVE-2026-0004" : null,
  };
}

export interface Dl728Result {
  indemnizacionSoles: number;
  topeAplicado: boolean;
  diasNaturalesArt36: number;
  diasHabilesEquivalentes: number;
  brechaDiasHabiles: number;
}

export function evaluateDl728(
  remuneracionSoles: number,
  mesesServicio: number,
  superoPrueba: boolean,
): Dl728Result {
  const remC = Math.max(0, Math.round(remuneracionSoles * 100));
  const rawC = superoPrueba ? Math.floor((3 * remC * mesesServicio) / 24) : 0;
  const capC = 12 * remC;
  const indC = Math.min(rawC, capC);
  return {
    indemnizacionSoles: indC / 100,
    topeAplicado: superoPrueba && rawC >= capC && capC > 0,
    diasNaturalesArt36: 30,
    diasHabilesEquivalentes: 22,
    brechaDiasHabiles: 8,
  };
}

export type RntGravedad =
  | "leve"
  | "grave"
  | "muyGrave12"
  | "muyGrave24"
  | "muyGrave50"
  | "muyGrave100";

export interface RntProntoPagoResult {
  porcentajeBaseUIT: number;
  multaBaseSoles: number;
  porcentajeProntoPago: number | null;
  montoPagarSoles: number | null;
  saltoDesdeDia5Soles: number;
  estadoDia: "vacio_dia_0" | "tramo_17" | "tramo_33" | "sin_descuento";
}

export function evaluateRntArt336(
  uitSoles: number,
  gravedad: RntGravedad,
  diaHabil: number,
  esExceptuada: boolean,
): RntProntoPagoResult {
  const pctMap: Record<RntGravedad, number> = {
    leve: 4,
    grave: 8,
    muyGrave12: 12,
    muyGrave24: 24,
    muyGrave50: 50,
    muyGrave100: 100,
  };
  const pctUIT = pctMap[gravedad];
  const uitC = Math.round(uitSoles * 100);
  const baseC = Math.floor((pctUIT * uitC) / 100);
  const montoDia5C = Math.floor((baseC * 17) / 100);
  const montoDia6C = Math.floor((baseC * 33) / 100);

  if (esExceptuada) {
    return {
      porcentajeBaseUIT: pctUIT,
      multaBaseSoles: baseC / 100,
      porcentajeProntoPago: 100,
      montoPagarSoles: baseC / 100,
      saltoDesdeDia5Soles: 0,
      estadoDia: "sin_descuento",
    };
  }
  if (diaHabil === 0) {
    return {
      porcentajeBaseUIT: pctUIT,
      multaBaseSoles: baseC / 100,
      porcentajeProntoPago: null,
      montoPagarSoles: null,
      saltoDesdeDia5Soles: (montoDia6C - montoDia5C) / 100,
      estadoDia: "vacio_dia_0",
    };
  }
  const pct = diaHabil <= 5 ? 17 : 33;
  const pagarC = Math.floor((baseC * pct) / 100);
  return {
    porcentajeBaseUIT: pctUIT,
    multaBaseSoles: baseC / 100,
    porcentajeProntoPago: pct,
    montoPagarSoles: pagarC / 100,
    saltoDesdeDia5Soles: (montoDia6C - montoDia5C) / 100,
    estadoDia: diaHabil <= 5 ? "tramo_17" : "tramo_33",
  };
}

export type ConsumidorGravedad = "leve" | "grave" | "muyGrave";

export interface ConsumidorArt110Result {
  esMicroempresa: boolean;
  umbralMicroSoles: number;
  multaMaximaSoles: number;
  topeGeneralSoles: number;
  factorSaltoRespecto150UIT: number;
}

export function evaluateConsumidorArt110(
  uitSoles: number,
  ingresosAnualesSoles: number,
  gravedad: ConsumidorGravedad,
  cumpleCondicionesTope: boolean,
): ConsumidorArt110Result {
  const topeUits: Record<ConsumidorGravedad, number> = {
    leve: 50,
    grave: 150,
    muyGrave: 450,
  };
  const uitC = Math.round(uitSoles * 100);
  const ingC = Math.max(0, Math.round(ingresosAnualesSoles * 100));
  const umbralC = 150 * uitC;
  const topeGenC = topeUits[gravedad] * uitC;
  const esMicro = ingC <= umbralC;
  const multaC =
    esMicro && cumpleCondicionesTope
      ? Math.min(topeGenC, Math.floor(ingC / 10))
      : topeGenC;
  const topeMicroEnUmbralC = Math.min(topeGenC, Math.floor(umbralC / 10));

  return {
    esMicroempresa: esMicro,
    umbralMicroSoles: umbralC / 100,
    multaMaximaSoles: multaC / 100,
    topeGeneralSoles: topeGenC / 100,
    factorSaltoRespecto150UIT:
      topeMicroEnUmbralC > 0 ? Number((multaC / topeMicroEnUmbralC).toFixed(1)) : 1,
  };
}

export interface CodigoTributarioResult {
  anio: number;
  prescritoContribuyente: boolean;
  prescritoSunatConDDJJ: boolean;
  prescritoSunatSinDDJJ: boolean;
  prescritoSunatAgente: boolean;
  inAsymmetryWindow: boolean;
}

export function evaluateCodigoTributarioArt43(anio: number): CodigoTributarioResult {
  const prescritoContribuyente = anio > 4;
  const prescritoSunatConDDJJ = anio > 4;
  const prescritoSunatSinDDJJ = anio > 6;
  const prescritoSunatAgente = anio > 10;
  return {
    anio,
    prescritoContribuyente,
    prescritoSunatConDDJJ,
    prescritoSunatSinDDJJ,
    prescritoSunatAgente,
    inAsymmetryWindow:
      prescritoContribuyente && (!prescritoSunatSinDDJJ || !prescritoSunatAgente),
  };
}

export type RegimenEmpresarial = "microempresa" | "pequenaEmpresa" | "regimenGeneral";

export interface MypeVsDl728Result {
  regimen: RegimenEmpresarial;
  tasaDiariaPorAnio: number;
  topeDias: number;
  indemnizacionDias: number;
  esAcantilado150: boolean;
  esAcantilado1700: boolean;
}

export function evaluateMypeVsDl728(
  uitSoles: number,
  ventasAnualesSoles: number,
  aniosServicio: number,
): MypeVsDl728Result {
  const umbral150 = 150 * uitSoles;
  const umbral1700 = 1700 * uitSoles;
  const regimen: RegimenEmpresarial =
    ventasAnualesSoles <= umbral150
      ? "microempresa"
      : ventasAnualesSoles <= umbral1700
        ? "pequenaEmpresa"
        : "regimenGeneral";
  const tasa =
    regimen === "microempresa" ? 10 : regimen === "pequenaEmpresa" ? 20 : 45;
  const tope =
    regimen === "microempresa" ? 90 : regimen === "pequenaEmpresa" ? 120 : 360;
  return {
    regimen,
    tasaDiariaPorAnio: tasa,
    topeDias: tope,
    indemnizacionDias: Math.min(tasa * aniosServicio, tope),
    esAcantilado150: ventasAnualesSoles > umbral150 && ventasAnualesSoles <= umbral150 + 50000,
    esAcantilado1700: ventasAnualesSoles > umbral1700,
  };
}

export interface ConstitucionResult {
  puedeDisolverCongreso: boolean;
  puedeCensurarGabinete: boolean;
  puedeVacarPresidente: boolean;
  asimetriaAnio5: boolean;
}

export function evaluateConstitucionEstado(
  anioMandato: number,
  enEstadoDeSitio: boolean,
  gabinetesCensurados: number,
  votosCongreso: number,
): ConstitucionResult {
  const puedeDisolverCongreso =
    !enEstadoDeSitio && anioMandato < 5 && gabinetesCensurados >= 2;
  const puedeCensurarGabinete = votosCongreso >= 66;
  const puedeVacarPresidente = votosCongreso >= 87;
  return {
    puedeDisolverCongreso,
    puedeCensurarGabinete,
    puedeVacarPresidente,
    asimetriaAnio5:
      anioMandato >= 5 &&
      gabinetesCensurados >= 2 &&
      !puedeDisolverCongreso &&
      (puedeCensurarGabinete || puedeVacarPresidente),
  };
}

export interface ContratacionesResult {
  esContratoMenor: boolean;
  procedeApelacion: boolean;
  umbral8UITSoles: number;
  topePenalidad10PctSoles: number;
}

export function evaluateContrataciones32069(
  uitSoles: number,
  montoContratoSoles: number,
): ContratacionesResult {
  const umbral = 8 * uitSoles;
  const esMenor = montoContratoSoles <= umbral;
  return {
    esContratoMenor: esMenor,
    procedeApelacion: !esMenor,
    umbral8UITSoles: umbral,
    topePenalidad10PctSoles: Math.floor(montoContratoSoles * 10) / 100,
  };
}

export type LpdpGravedad = "leve" | "grave" | "muyGrave";

export interface LpdpResult {
  pisoEscalaSoles: number;
  techoEscalaSoles: number;
  tope10PctSoles: number;
  intervaloVacio: boolean;
}

export function evaluateDatosPersonalesArt39(
  uitSoles: number,
  ingresosAnualesSoles: number,
  gravedad: LpdpGravedad,
): LpdpResult {
  const multPiso = gravedad === "leve" ? 0.5 : gravedad === "grave" ? 5 : 50;
  const multTecho = gravedad === "leve" ? 5 : gravedad === "grave" ? 50 : 100;
  const pisoEscalaSoles = multPiso * uitSoles;
  const techoEscalaSoles = Math.min(multTecho * uitSoles, ingresosAnualesSoles * 0.1);
  const tope10PctSoles = ingresosAnualesSoles * 0.1;
  return {
    pisoEscalaSoles,
    techoEscalaSoles,
    tope10PctSoles,
    intervaloVacio: techoEscalaSoles < pisoEscalaSoles,
  };
}

export interface CodigoCivilResult {
  contractualAnios: number;
  extracontractualAnios: number;
  serviciosNoLaboralesAnios: number;
  brechaAnios: number;
  ratioContractualSobreExtra: number;
}

export function evaluateCodigoCivilArt2001(anioEvaluado: number): CodigoCivilResult & {
  extracontractualPrescrito: boolean;
  contractualPrescrito: boolean;
} {
  const contractualAnios = 10;
  const extracontractualAnios = 2;
  return {
    contractualAnios,
    extracontractualAnios,
    serviciosNoLaboralesAnios: 3,
    brechaAnios: contractualAnios - extracontractualAnios,
    ratioContractualSobreExtra: contractualAnios / extracontractualAnios,
    extracontractualPrescrito: anioEvaluado > extracontractualAnios,
    contractualPrescrito: anioEvaluado > contractualAnios,
  };
}

export interface CodigoPenalResult {
  ordinariaMeses: number;
  extraordinariaMeses: number;
  topeSuspensionMeses: number;
  techoTotalMeses: number;
  extinguidoPorLey31751: boolean;
}

export function evaluateCodigoPenalLey31751(
  penaMaximaAnios: number,
  duracionProcesoMeses: number,
): CodigoPenalResult {
  const ordinariaMeses = Math.min(penaMaximaAnios * 12, 240);
  const extraordinariaMeses = Math.floor((ordinariaMeses * 3) / 2);
  const topeSuspensionMeses = 12;
  const techoTotalMeses = extraordinariaMeses + topeSuspensionMeses;
  return {
    ordinariaMeses,
    extraordinariaMeses,
    topeSuspensionMeses,
    techoTotalMeses,
    extinguidoPorLey31751: duracionProcesoMeses > techoTotalMeses,
  };
}

export interface CtsGratificacionesResult {
  calificaCts: boolean;
  ctsSemestralSoles: number;
  calificaGratificacionMes: boolean;
  gratificacionSextoSoles: number;
}

export function evaluateCtsGratificaciones(
  remuneracionSoles: number,
  minutosDiarios: number,
  diasLaboradosMes: number,
): CtsGratificacionesResult {
  const calificaCts = minutosDiarios >= 240;
  const ctsSemestralSoles = calificaCts ? remuneracionSoles / 2 : 0;
  const calificaGratificacionMes = diasLaboradosMes >= 30;
  const gratificacionSextoSoles = calificaGratificacionMes ? remuneracionSoles / 6 : 0;
  return {
    calificaCts,
    ctsSemestralSoles,
    calificaGratificacionMes,
    gratificacionSextoSoles,
  };
}

export interface IgvNrusResult {
  regimen: "Nuevo RUS Cat. 1" | "Nuevo RUS Cat. 2" | "Expulsado a IGV-IPM 18%";
  obligacionMensualSoles: number;
  factorSaltoVsCat2: number;
}

export function evaluateIgvNrus(ventasMensualesSoles: number): IgvNrusResult {
  if (ventasMensualesSoles <= 5000) {
    return {
      regimen: "Nuevo RUS Cat. 1",
      obligacionMensualSoles: 20,
      factorSaltoVsCat2: 0.4,
    };
  }
  if (ventasMensualesSoles <= 8000) {
    return {
      regimen: "Nuevo RUS Cat. 2",
      obligacionMensualSoles: 50,
      factorSaltoVsCat2: 1,
    };
  }
  const igv = Math.round(ventasMensualesSoles * 18) / 100;
  return {
    regimen: "Expulsado a IGV-IPM 18%",
    obligacionMensualSoles: igv,
    factorSaltoVsCat2: igv / 50,
  };
}

export interface LeyElectoralResult {
  porcentajePorLista: number;
  listasQueSuperanValla: number;
  vacioRepresentacionPorcentual: boolean;
}

export function evaluateLeyElectoral26859(numListasSimetricas: number): LeyElectoralResult {
  const listas = Math.max(1, numListasSimetricas);
  const porcentajePorLista = 100 / listas;
  const supera = porcentajePorLista >= 5;
  return {
    porcentajePorLista,
    listasQueSuperanValla: supera ? listas : 0,
    vacioRepresentacionPorcentual: !supera,
  };
}

export type SbsDepositante =
  | "personaNatural"
  | "pjSinFinesLucro"
  | "pjConFinesLucro"
  | "empresaSistemaFinanciero";

export type SbsModalidad = "ahorro" | "plazoFijo" | "vista" | "cts";

export interface SbsFsdResult {
  respaldado: boolean;
  coberturaSoles: number;
}

export function evaluateSbsFsdArt152(
  depositante: SbsDepositante,
  modalidad: SbsModalidad,
  montoSoles: number,
  topeFsdSoles: number,
): SbsFsdResult {
  const respaldado =
    depositante === "personaNatural" ||
    depositante === "pjSinFinesLucro" ||
    (depositante === "pjConFinesLucro" && modalidad === "vista");
  return {
    respaldado,
    coberturaSoles: respaldado ? Math.min(montoSoles, topeFsdSoles) : 0,
  };
}

export interface SbsSolvenciaExposicionResult {
  cumpleInicial: boolean;
  exposicionPermitidaArt204: boolean;
  limitePctArt204: number;
  exposicionSobreTier1Pct: number;
  cet1PostDefaultPct: number;
  tier1PostDefaultPct: number;
  peTotalPostDefaultPct: number;
  perforaTresUmbrales: boolean;
}

export function evaluateSbsSolvenciaExposicion(
  apr: number,
  exposicionPctTier1: number,
  conGarantiaCalificada: boolean,
): SbsSolvenciaExposicionResult {
  const cet1Inicial = apr * 0.045;
  const tier1Inicial = apr * 0.06;
  const peTotalInicial = apr * 0.1;
  const perdida = tier1Inicial * (exposicionPctTier1 / 100);
  const aprPost = Math.max(1, apr - perdida);
  const cet1PostPct = ((cet1Inicial - perdida) / aprPost) * 100;
  const tier1PostPct = ((tier1Inicial - perdida) / aprPost) * 100;
  const peTotalPostPct = ((peTotalInicial - perdida) / aprPost) * 100;
  const limitePctArt204 = conGarantiaCalificada ? 25 : 15;
  const perforaTresUmbrales = cet1PostPct < 4.5 && tier1PostPct < 6 && peTotalPostPct < 10;
  return {
    cumpleInicial: true,
    exposicionPermitidaArt204: exposicionPctTier1 <= limitePctArt204,
    limitePctArt204,
    exposicionSobreTier1Pct: exposicionPctTier1,
    cet1PostDefaultPct: cet1PostPct,
    tier1PostDefaultPct: tier1PostPct,
    peTotalPostDefaultPct: peTotalPostPct,
    perforaTresUmbrales,
  };
}

export interface Sbs3274PagoAnticipadoResult {
  clasificacion: "pagoAnticipado" | "adelantoCuotas";
  reduceInteresesFuturos: boolean;
  cuotasPagadas: number;
}

export function evaluateSbs3274PagoAnticipado(
  cuotaExigibleSoles: number,
  pagoRealizadoSoles: number,
  instruccionExpresa: boolean,
): Sbs3274PagoAnticipadoResult {
  const esAnticipado = instruccionExpresa || pagoRealizadoSoles > 2 * cuotaExigibleSoles;
  return {
    clasificacion: esAnticipado ? "pagoAnticipado" : "adelantoCuotas",
    reduceInteresesFuturos: esAnticipado,
    cuotasPagadas: cuotaExigibleSoles > 0 ? pagoRealizadoSoles / cuotaExigibleSoles : 0,
  };
}

export interface Sbs3274PreavisoResult {
  preavisoEfectivoDias: number;
  cumpleGarantia45Dias: boolean;
}

export function evaluateSbs3274Preaviso(
  causalPrudencialSinPreaviso: boolean,
): Sbs3274PreavisoResult {
  const preavisoEfectivoDias = causalPrudencialSinPreaviso ? 0 : 45;
  return {
    preavisoEfectivoDias,
    cumpleGarantia45Dias: preavisoEfectivoDias >= 45,
  };
}

export function evaluateTransparenciaArt11(diasProrroga: number): {
  plazoOrdinarioHabiles: number;
  plazoEfectivoHabiles: number;
  superaApelacion15d: boolean;
} {
  const plazoOrdinarioHabiles = 10;
  return {
    plazoOrdinarioHabiles,
    plazoEfectivoHabiles: plazoOrdinarioHabiles + Math.max(0, diasProrroga),
    superaApelacion15d: plazoOrdinarioHabiles + Math.max(0, diasProrroga) > 15,
  };
}

export function evaluateSstLey29783(trabajadores: number): {
  requiereComiteParitario: boolean;
  requiereRisst: boolean;
  minimoMiembros: number;
} {
  const req = trabajadores >= 20;
  return {
    requiereComiteParitario: req,
    requiereRisst: req,
    minimoMiembros: req ? 4 : 1,
  };
}

export function evaluateLibreCompetenciaArt46(
  uitSoles: number,
  ingresosMillonesSoles: number,
): {
  pisoMuyGraveSoles: number;
  tope12PctSoles: number;
  intervaloVacio: boolean;
} {
  const pisoMuyGraveSoles = 1000 * uitSoles;
  const tope12PctSoles = ingresosMillonesSoles * 1_000_000 * 0.12;
  return {
    pisoMuyGraveSoles,
    tope12PctSoles,
    intervaloVacio: tope12PctSoles < pisoMuyGraveSoles,
  };
}

export function evaluateSociedadesLey26887(
  capitalSoles: number,
  patrimonioNetoSoles: number,
): {
  reduccionObligatoriaArt220: boolean;
  disolucionArt407: boolean;
  umbralTercioSoles: number;
} {
  return {
    reduccionObligatoriaArt220: 2 * patrimonioNetoSoles < capitalSoles,
    disolucionArt407: 3 * patrimonioNetoSoles < capitalSoles,
    umbralTercioSoles: capitalSoles / 3,
  };
}

export function evaluateCasVsPrivado(remuneracionMensualSoles: number): {
  beneficiosAnualesCasSoles: number;
  beneficiosAnualesPrivadoSoles: number;
  factorAsimetria: number;
} {
  const beneficiosAnualesCasSoles = 600;
  const beneficiosAnualesPrivadoSoles = 3 * remuneracionMensualSoles;
  return {
    beneficiosAnualesCasSoles,
    beneficiosAnualesPrivadoSoles,
    factorAsimetria: beneficiosAnualesPrivadoSoles / beneficiosAnualesCasSoles,
  };
}

export function evaluateAmbienteOefaArt136(
  uitSoles: number,
  ingresosAnualesSoles: number,
): {
  techo30000UitSoles: number;
  tope10PctIngresosSoles: number;
  multaMaximaExigibleSoles: number;
} {
  const techo30000UitSoles = 30000 * uitSoles;
  const tope10PctIngresosSoles = ingresosAnualesSoles * 0.1;
  return {
    techo30000UitSoles,
    tope10PctIngresosSoles,
    multaMaximaExigibleSoles: Math.min(techo30000UitSoles, tope10PctIngresosSoles),
  };
}

export function evaluateResponsabilidadFiscalArt6(
  deudaPctPbi: number,
  deficitPctPbi: number,
): {
  deudaInicialCumple: boolean;
  deficitAnualCumple: boolean;
  deudaFinalPctPbi: number;
  deudaFinalViolaTecho: boolean;
} {
  const deudaFinalPctPbi = deudaPctPbi + deficitPctPbi;
  return {
    deudaInicialCumple: deudaPctPbi <= 30,
    deficitAnualCumple: deficitPctPbi <= 1,
    deudaFinalPctPbi,
    deudaFinalViolaTecho: deudaFinalPctPbi > 30,
  };
}

export function evaluateBcrpArt61(
  baseMonetaria: number,
  compraAnualPct: number,
  anios: number,
): {
  compraAnualPermitida: boolean;
  stockAcumuladoMonto: number;
  stockAcumuladoPctBase: number;
} {
  const compraAnualMonto = (baseMonetaria * compraAnualPct) / 100;
  const stockAcumuladoMonto = compraAnualMonto * anios;
  return {
    compraAnualPermitida: compraAnualPct <= 5,
    stockAcumuladoMonto,
    stockAcumuladoPctBase: compraAnualPct * anios,
  };
}

export function evaluateEsSaludArt6(
  remuneracionSoles: number,
  rmvSoles: number,
): {
  aporteSoles: number;
  tasaEfectivaPct: number;
} {
  const aporteSoles = (Math.max(remuneracionSoles, rmvSoles) * 9) / 100;
  return {
    aporteSoles,
    tasaEfectivaPct: remuneracionSoles > 0 ? (aporteSoles / remuneracionSoles) * 100 : 0,
  };
}

export function evaluatePensionesSppArt41(
  edad: number,
  remuneracionSoles: number,
  mesesAporte: number,
): {
  calificaEdad65: boolean;
  fondoAcumuladoSoles: number;
  pensionLineal240mSoles: number;
  tasaReemplazoPct: number;
} {
  const fondoAcumuladoSoles = remuneracionSoles * 0.1 * mesesAporte;
  const pensionLineal240mSoles = fondoAcumuladoSoles / 240;
  return {
    calificaEdad65: edad >= 65,
    fondoAcumuladoSoles,
    pensionLineal240mSoles,
    tasaReemplazoPct: remuneracionSoles > 0 ? (pensionLineal240mSoles / remuneracionSoles) * 100 : 0,
  };
}

export function evaluateMunicipalidadVacanciaArt23(miembros: number): {
  votosMinimos: number;
  porcentajeEfectivo: number;
} {
  const votosMinimos = Math.floor((2 * miembros + 2) / 3);
  return {
    votosMinimos,
    porcentajeEfectivo: miembros > 0 ? Math.floor((100 * votosMinimos) / miembros) : 0,
  };
}

export function evaluateAmparoArt45(diaHabil: number): {
  amparoGeneralVigente: boolean;
  amparoJudicialVigente: boolean;
} {
  return {
    amparoGeneralVigente: diaHabil <= 60,
    amparoJudicialVigente: diaHabil <= 30,
  };
}

export interface DhondtPartyAllocation {
  name: string;
  votes: number;
  voteSharePct: number;
  passedThreshold: boolean;
  seats: number;
}

export function calculateDhondtSeats(
  parties: Array<{ name: string; votes: number }>,
  totalSeats: number,
  thresholdPct = 5,
): DhondtPartyAllocation[] {
  const totalVotes = parties.reduce((acc, p) => acc + Math.max(0, p.votes), 0);
  const effectiveVotes = parties.map((p) => {
    const share = totalVotes > 0 ? (p.votes / totalVotes) * 100 : 0;
    const passed = totalVotes > 0 && share >= thresholdPct;
    return passed ? Math.max(0, p.votes) : 0;
  });

  const seats = new Array<number>(parties.length).fill(0);
  const sumEffective = effectiveVotes.reduce((a, b) => a + b, 0);

  if (sumEffective > 0) {
    for (let k = 0; k < totalSeats; k++) {
      let bestIdx = 0;
      let bestV = effectiveVotes[0] ?? 0;
      let bestS = seats[0] ?? 0;
      for (let idx = 1; idx < effectiveVotes.length; idx++) {
        const v = effectiveVotes[idx] ?? 0;
        const s = seats[idx] ?? 0;
        if (v * (bestS + 1) > bestV * (s + 1)) {
          bestIdx = idx;
          bestV = v;
          bestS = s;
        }
      }
      seats[bestIdx] = (seats[bestIdx] ?? 0) + 1;
    }
  }

  return parties.map((p, idx) => {
    const share = totalVotes > 0 ? (p.votes / totalVotes) * 100 : 0;
    return {
      name: p.name,
      votes: p.votes,
      voteSharePct: share,
      passedThreshold: totalVotes > 0 && share >= thresholdPct,
      seats: seats[idx] ?? 0,
    };
  });
}

export function evaluateCrossLawTrampaFormalizacion(
  ventasMensualesSoles: number,
  remPartTimeSoles: number,
): {
  obligacionTributariaMensualSoles: number;
  factorSaltoNrusVsCat2: number;
  aporteEssaludSoles: number;
  tasaEfectivaEssaludPct: number;
  tasaIndemnizacionMypeDiasAnio: number;
} {
  const tax = evaluateIgvNrus(ventasMensualesSoles);
  const health = evaluateEsSaludArt6(remPartTimeSoles, 1130);
  const ventasAnualesSoles = ventasMensualesSoles * 12;
  const tasaIndemnizacionMypeDiasAnio = ventasAnualesSoles > 825000 ? 20 : 10;
  return {
    obligacionTributariaMensualSoles: tax.obligacionMensualSoles,
    factorSaltoNrusVsCat2: tax.factorSaltoVsCat2,
    aporteEssaludSoles: health.aporteSoles,
    tasaEfectivaEssaludPct: health.tasaEfectivaPct,
    tasaIndemnizacionMypeDiasAnio,
  };
}

export function computeLegalCvss(
  severity: "critica" | "alta" | "media" | "baja",
  category: string,
  isCrossLaw: boolean,
): number {
  const baseBySeverity =
    severity === "critica"
      ? 9.0
      : severity === "alta"
        ? 7.5
        : severity === "media"
          ? 5.5
          : 3.5;
  const categoryAdj =
    category === "contradiccion" || category === "regresion_modificatoria"
      ? 0.4
      : category === "descalce_aritmetico"
        ? 0.3
        : 0.1;
  const crossLawAdj = isCrossLaw ? 0.5 : 0;
  return Math.min(10, Math.round((baseBySeverity + categoryAdj + crossLawAdj) * 10) / 10);
}
