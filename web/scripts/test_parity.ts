import assert from "node:assert/strict";
import {
  calculateDhondtSeats,
  calculateLirQuinta,
  computeLegalCvss,
  evaluateAmparoArt45,
  evaluateAmbienteOefaArt136,
  evaluateBcrpArt61,
  evaluateCasVsPrivado,
  evaluateCrossLawTrampaFormalizacion,
  evaluateDatosPersonalesArt39,
  evaluateEsSaludArt6,
  evaluateIgvNrus,
  evaluateLibreCompetenciaArt46,
  evaluateMunicipalidadVacanciaArt23,
  evaluateMypeVsDl728,
  evaluatePensionesSppArt41,
  evaluateResponsabilidadFiscalArt6,
  evaluateSbs3274PagoAnticipado,
  evaluateSociedadesLey26887,
  evaluateSstLey29783,
  evaluateTransparenciaArt11,
} from "../src/lib/legalSimulators.ts";

// 1. LEGAL-CVE-2026-0004: LIR 5ta categoría (UIT 2026 = S/ 5,500)
const lir = calculateLirQuinta(5500, 100000, 16500);
assert.equal(lir.retencionArt75Soles, 6960);
assert.equal(lir.impuestoRealSoles, 4650);
assert.equal(lir.excesoRetenidoSoles, 2310);

// 2. LEGAL-CVE-2026-0009: MYPE vs D.L. 728 (150 UIT * 5500 = 825,000)
const mypeBelow = evaluateMypeVsDl728(5500, 825000, 2);
assert.equal(mypeBelow.regimen, "microempresa");
assert.equal(mypeBelow.tasaDiariaPorAnio, 10);
assert.equal(mypeBelow.indemnizacionDias, 20);

const mypeJump = evaluateMypeVsDl728(5500, 825001, 2);
assert.equal(mypeJump.regimen, "pequenaEmpresa");
assert.equal(mypeJump.tasaDiariaPorAnio, 20);
assert.equal(mypeJump.indemnizacionDias, 40);

// 3. LEGAL-CVE-2026-0013: Datos Personales Art. 39 (0.5 UIT vs 10%)
const dpEmpty = evaluateDatosPersonalesArt39(5500, 10000, "leve");
assert.equal(dpEmpty.pisoEscalaSoles, 2750);
assert.equal(dpEmpty.tope10PctSoles, 1000);
assert.equal(dpEmpty.intervaloVacio, true);

// 4. LEGAL-CVE-2026-0017: IGV vs Nuevo RUS
const nrusCat2 = evaluateIgvNrus(8000);
assert.equal(nrusCat2.regimen, "Nuevo RUS Cat. 2");
assert.equal(nrusCat2.obligacionMensualSoles, 50);
const igvJump = evaluateIgvNrus(8001);
assert.equal(igvJump.regimen, "Expulsado a IGV-IPM 18%");
assert.ok(Math.abs(igvJump.obligacionMensualSoles - 1440.18) < 0.01);

// 5. Ley Electoral 26859 D'Hondt + valla 5% (matched against CifraRepartidora.lean)
const dhondtSinValla = calculateDhondtSeats(
  [
    { name: "Lista A", votes: 500 },
    { name: "Lista B", votes: 250 },
    { name: "Lista C", votes: 205 },
    { name: "Lista D", votes: 45 },
  ],
  24,
  0,
);
assert.deepEqual(
  dhondtSinValla.map((p) => p.seats),
  [12, 6, 5, 1],
);

const dhondtConValla = calculateDhondtSeats(
  [
    { name: "Lista A", votes: 500 },
    { name: "Lista B", votes: 250 },
    { name: "Lista C", votes: 205 },
    { name: "Lista D", votes: 45 },
  ],
  24,
  5,
);
assert.deepEqual(
  dhondtConValla.map((p) => p.seats),
  [13, 6, 5, 0],
);

// 6. LEGAL-CVE-2026-0021..0034: Determinism & Lean counterexamples
assert.equal(evaluateSbs3274PagoAnticipado(1000, 1500, false).clasificacion, "adelantoCuotas");
assert.equal(evaluateSbs3274PagoAnticipado(1000, 2001, false).clasificacion, "pagoAnticipado");
assert.equal(evaluateTransparenciaArt11(20).plazoEfectivoHabiles, 30);
assert.equal(evaluateTransparenciaArt11(20).superaApelacion15d, true);
assert.equal(evaluateSstLey29783(19).requiereComiteParitario, false);
assert.equal(evaluateSstLey29783(20).requiereComiteParitario, true);
assert.equal(evaluateLibreCompetenciaArt46(5500, 10).intervaloVacio, true);
assert.equal(evaluateSociedadesLey26887(300000, 99000).disolucionArt407, true);
assert.equal(evaluateCasVsPrivado(4000).factorAsimetria, 20);
assert.equal(evaluateAmbienteOefaArt136(5500, 0).multaMaximaExigibleSoles, 0);
assert.equal(evaluateResponsabilidadFiscalArt6(30, 1).deudaFinalViolaTecho, true);
assert.equal(evaluateBcrpArt61(1000, 5, 6).stockAcumuladoPctBase, 30);
assert.ok(Math.abs(evaluateEsSaludArt6(500, 1130).tasaEfectivaPct - 20.34) < 0.01);
assert.equal(evaluatePensionesSppArt41(65, 3000, 240).tasaReemplazoPct, 10);
assert.equal(evaluateMunicipalidadVacanciaArt23(7).votosMinimos, 5);
assert.equal(evaluateAmparoArt45(31).amparoJudicialVigente, false);
assert.equal(evaluateAmparoArt45(31).amparoGeneralVigente, true);

// 7. LEGAL-CVE-2026-0035: Cross-Law Trampa Formalización MYPE
const cross = evaluateCrossLawTrampaFormalizacion(8001, 500);
assert.ok(Math.abs(cross.obligacionTributariaMensualSoles - 1440.18) < 0.01);
assert.ok(Math.abs(cross.tasaEfectivaEssaludPct - 20.34) < 0.01);
assert.equal(cross.tasaIndemnizacionMypeDiasAnio, 10);

// 8. Legal CVSS range & deterministic boosts
assert.equal(computeLegalCvss("critica", "contradiccion", true), 9.9);
assert.equal(computeLegalCvss("alta", "vacio_legal", false), 7.6);

console.log("LexVerify-PE Lean<->TS parity suite passed (all assertions green).");
