import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import {
  calculateLirQuinta,
  evaluateCodigoCivilArt2001,
  evaluateCodigoPenalLey31751,
  evaluateCodigoTributarioArt43,
  evaluateConstitucionEstado,
  evaluateConsumidorArt110,
  evaluateContrataciones32069,
  evaluateCtsGratificaciones,
  evaluateDatosPersonalesArt39,
  evaluateDl728,
  evaluateIgvNrus,
  evaluateLeyElectoral26859,
  evaluateLpagArt225,
  evaluateLpagSilenceTimeline,
  evaluateMypeVsDl728,
  evaluateRntArt336,
  evaluateSbsFsdArt152,
  evaluateSbsSolvenciaExposicion,
  evaluateSbs3274PagoAnticipado,
  evaluateSbs3274Preaviso,
  evaluateTransparenciaArt11,
  evaluateSstLey29783,
  evaluateLibreCompetenciaArt46,
  evaluateSociedadesLey26887,
  evaluateCasVsPrivado,
  evaluateAmbienteOefaArt136,
  evaluateResponsabilidadFiscalArt6,
  evaluateBcrpArt61,
  evaluateEsSaludArt6,
  evaluatePensionesSppArt41,
  evaluateMunicipalidadVacanciaArt23,
  evaluateAmparoArt45,
  evaluateCrossLawTrampaFormalizacion,
  type ConsumidorGravedad,
  type LpdpGravedad,
  type RntGravedad,
  type SbsDepositante,
  type SbsModalidad,
  type TipoRecurso,
} from "../lib/legalSimulators";

interface SimulatorProps {
  activeCveId: string;
}

const PEN_FORMAT = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

export function InteractiveSimulators({ activeCveId }: SimulatorProps) {
  // LPAG Art. 225 state
  const [recurso225, setRecurso225] = useState<TipoRecurso>("apelacion");
  const [esContraDesestimacion, setEsContraDesestimacion] = useState(true);
  const [optoSilencioNegativo, setOptoSilencioNegativo] = useState(true);
  const [afectaInteresPublico, setAfectaInteresPublico] = useState(true);

  // LPAG Ley 31603 timeline state
  const [recursoPlazo, setRecursoPlazo] = useState<TipoRecurso>("reconsideracion");
  const [diaHabil, setDiaHabil] = useState(16);

  // LIR Quinta Categoría state
  const [uitSoles, setUitSoles] = useState(5500);
  const [rentaBrutaSoles, setRentaBrutaSoles] = useState(100000);
  const [gastosSoles, setGastosSoles] = useState(16500);

  // DL 728 state
  const [remMesSoles, setRemMesSoles] = useState(3000);
  const [mesesServicio, setMesesServicio] = useState(48);
  const [superoPrueba, setSuperoPrueba] = useState(true);

  // RNT Art. 336 state
  const [rntGravedad, setRntGravedad] = useState<RntGravedad>("muyGrave100");
  const [rntDia, setRntDia] = useState(5);
  const [rntExceptuada, setRntExceptuada] = useState(false);

  // Consumidor Art. 110 state
  const [ingresosMicroSoles, setIngresosMicroSoles] = useState(825001);
  const [consGravedad, setConsGravedad] = useState<ConsumidorGravedad>("muyGrave");

  // Código Tributario Art. 43 state
  const [anioPrescripcion, setAnioPrescripcion] = useState(5);

  // MYPE vs DL 728 state
  const [ventasMypeSoles, setVentasMypeSoles] = useState(825001);
  const [aniosMype, setAniosMype] = useState(10);

  // Constitución Art. 134 state
  const [constAnio, setConstAnio] = useState(5);
  const [constSitio, setConstSitio] = useState(false);
  const [constCensuras, setConstCensuras] = useState(2);
  const [constVotos, setConstVotos] = useState(87);

  // Contrataciones 32069 state
  const [montoContratoSoles, setMontoContratoSoles] = useState(44000);

  // Datos Personales 29733 state
  const [lpdpIngresosSoles, setLpdpIngresosSoles] = useState(20000);
  const [lpdpGravedad, setLpdpGravedad] = useState<LpdpGravedad>("leve");

  // Código Civil Art. 2001 state
  const [ccAnioEvaluado, setCcAnioEvaluado] = useState(5);

  // Código Penal + Ley 31751 state
  const [cpPenaMaxAnios, setCpPenaMaxAnios] = useState(2);
  const [cpDuracionProcesoMeses, setCpDuracionProcesoMeses] = useState(60);

  // CTS & Gratificaciones state
  const [ctsRemuneracionSoles, setCtsRemuneracionSoles] = useState(3000);
  const [ctsMinutosDiarios, setCtsMinutosDiarios] = useState(239);
  const [gratiDiasMes, setGratiDiasMes] = useState(29);

  // IGV & Nuevo RUS state
  const [nrusVentasSoles, setNrusVentasSoles] = useState(8001);

  // Ley Electoral 26859 state
  const [loeNumListas, setLoeNumListas] = useState(21);

  // Ley 26702 FSD Art. 152 state
  const [sbsDepositante, setSbsDepositante] = useState<SbsDepositante>("pjConFinesLucro");
  const [sbsModalidad, setSbsModalidad] = useState<SbsModalidad>("plazoFijo");
  const [sbsMontoSoles, setSbsMontoSoles] = useState(100000);

  // Ley 26702 Solvencia Art. 199 vs Art. 204 state
  const [sbsExposicionPctTier1, setSbsExposicionPctTier1] = useState(15);
  const [sbsConGarantia, setSbsConGarantia] = useState(false);

  // Res. SBS 3274-2017 Art. 29 state
  const [sbs3274CuotaSoles, setSbs3274CuotaSoles] = useState(1000);
  const [sbs3274PagoSoles, setSbs3274PagoSoles] = useState(2000);
  const [sbs3274InstruccionExpresa, setSbs3274InstruccionExpresa] = useState(false);

  // Res. SBS 3274-2017 Art. 33 state
  const [sbs3274CausalPrudencial, setSbs3274CausalPrudencial] = useState(true);

  // New 6 laws states (0023-0028)
  const [transpProrrogaDias, setTranspProrrogaDias] = useState(90);
  const [sstTrabajadores, setSstTrabajadores] = useState(20);
  const [compIngresosMillones, setCompIngresosMillones] = useState(20);
  const [lgsPatrimonioSoles, setLgsPatrimonioSoles] = useState(99999);
  const [casRemuneracionSoles, setCasRemuneracionSoles] = useState(4000);
  const [oefaIngresosSoles, setOefaIngresosSoles] = useState(0);

  // New 6 foundational laws states (0029-0034)
  const [fiscDeudaPct, setFiscDeudaPct] = useState(30);
  const [fiscDeficitPct, setFiscDeficitPct] = useState(1);
  const [bcrpAnios, setBcrpAnios] = useState(5);
  const [essaludRemSoles, setEssaludRemSoles] = useState(500);
  const [sppEdad, setSppEdad] = useState(64);
  const [sppMesesAporte, setSppMesesAporte] = useState(240);
  const [lomMiembros, setLomMiembros] = useState(7);
  const [ncpcDiaHabil, setNcpcDiaHabil] = useState(31);
  const [crossVentasMesSoles, setCrossVentasMesSoles] = useState(8001);
  const [crossRemPartTimeSoles, setCrossRemPartTimeSoles] = useState(500);

  useEffect(() => {
    if (activeCveId === "LEGAL-CVE-2026-0001") {
      setRecurso225("apelacion");
      setEsContraDesestimacion(true);
      setOptoSilencioNegativo(true);
      setAfectaInteresPublico(true);
    } else if (activeCveId === "LEGAL-CVE-2026-0002") {
      setRecurso225("reconsideracion");
      setEsContraDesestimacion(true);
      setOptoSilencioNegativo(false);
      setAfectaInteresPublico(false);
    } else if (activeCveId === "LEGAL-CVE-2026-0003") {
      setRecursoPlazo("reconsideracion");
      setDiaHabil(16);
    } else if (activeCveId === "LEGAL-CVE-2026-0004") {
      setUitSoles(5500);
      setRentaBrutaSoles(100000);
      setGastosSoles(16500);
    } else if (activeCveId === "LEGAL-CVE-2026-0005") {
      setRemMesSoles(3000);
      setMesesServicio(48);
      setSuperoPrueba(true);
    } else if (activeCveId === "LEGAL-CVE-2026-0006") {
      setRntGravedad("muyGrave100");
      setRntDia(6);
      setRntExceptuada(false);
    } else if (activeCveId === "LEGAL-CVE-2026-0007") {
      setIngresosMicroSoles(825001);
      setConsGravedad("muyGrave");
    } else if (activeCveId === "LEGAL-CVE-2026-0008") {
      setAnioPrescripcion(5);
    } else if (activeCveId === "LEGAL-CVE-2026-0009") {
      setVentasMypeSoles(825001);
      setAniosMype(10);
    } else if (activeCveId === "LEGAL-CVE-2026-0010") {
      setConstAnio(5);
      setConstSitio(false);
      setConstCensuras(2);
      setConstVotos(87);
    } else if (activeCveId === "LEGAL-CVE-2026-0011") {
      setMontoContratoSoles(44000);
    } else if (activeCveId === "LEGAL-CVE-2026-0013") {
      setLpdpIngresosSoles(20000);
      setLpdpGravedad("leve");
    } else if (activeCveId === "LEGAL-CVE-2026-0014") {
      setCcAnioEvaluado(5);
    } else if (activeCveId === "LEGAL-CVE-2026-0015") {
      setCpPenaMaxAnios(2);
      setCpDuracionProcesoMeses(60);
    } else if (activeCveId === "LEGAL-CVE-2026-0016") {
      setCtsRemuneracionSoles(3000);
      setCtsMinutosDiarios(239);
      setGratiDiasMes(29);
    } else if (activeCveId === "LEGAL-CVE-2026-0017") {
      setNrusVentasSoles(8001);
    } else if (activeCveId === "LEGAL-CVE-2026-0018") {
      setLoeNumListas(21);
    } else if (activeCveId === "LEGAL-CVE-2026-0019") {
      setSbsDepositante("pjConFinesLucro");
      setSbsModalidad("plazoFijo");
      setSbsMontoSoles(100000);
    } else if (activeCveId === "LEGAL-CVE-2026-0020") {
      setSbsExposicionPctTier1(15);
      setSbsConGarantia(false);
    } else if (activeCveId === "LEGAL-CVE-2026-0021") {
      setSbs3274CuotaSoles(1000);
      setSbs3274PagoSoles(2000);
      setSbs3274InstruccionExpresa(false);
    } else if (activeCveId === "LEGAL-CVE-2026-0022") {
      setSbs3274CausalPrudencial(true);
    } else if (activeCveId === "LEGAL-CVE-2026-0023") {
      setTranspProrrogaDias(90);
    } else if (activeCveId === "LEGAL-CVE-2026-0024") {
      setSstTrabajadores(20);
    } else if (activeCveId === "LEGAL-CVE-2026-0025") {
      setCompIngresosMillones(20);
    } else if (activeCveId === "LEGAL-CVE-2026-0026") {
      setLgsPatrimonioSoles(99999);
    } else if (activeCveId === "LEGAL-CVE-2026-0027") {
      setCasRemuneracionSoles(4000);
    } else if (activeCveId === "LEGAL-CVE-2026-0028") {
      setOefaIngresosSoles(0);
    } else if (activeCveId === "LEGAL-CVE-2026-0029") {
      setFiscDeudaPct(30);
      setFiscDeficitPct(1);
    } else if (activeCveId === "LEGAL-CVE-2026-0030") {
      setBcrpAnios(5);
    } else if (activeCveId === "LEGAL-CVE-2026-0031") {
      setEssaludRemSoles(500);
    } else if (activeCveId === "LEGAL-CVE-2026-0032") {
      setSppEdad(64);
      setSppMesesAporte(240);
    } else if (activeCveId === "LEGAL-CVE-2026-0033") {
      setLomMiembros(7);
    } else if (activeCveId === "LEGAL-CVE-2026-0034") {
      setNcpcDiaHabil(31);
    } else if (activeCveId === "LEGAL-CVE-2026-0035") {
      setCrossVentasMesSoles(8001);
      setCrossRemPartTimeSoles(500);
    }
  }, [activeCveId]);

  if (activeCveId === "LEGAL-CVE-2026-0001" || activeCveId === "LEGAL-CVE-2026-0002") {
    const res = evaluateLpagArt225({
      recurso: recurso225,
      esContraDesestimacion,
      optoSilencioNegativoPrevio: optoSilencioNegativo,
      afectaInteresPublicoArt38_1: afectaInteresPublico,
    });

    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — LPAG Art. 225 (Matriz de Silencio en Recursos)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Replica exacta de <code className="font-mono">evaluarSilencioRecursoArt225</code>
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setRecurso225("apelacion");
                setEsContraDesestimacion(true);
                setOptoSilencioNegativo(true);
                setAfectaInteresPublico(true);
              }}
              className="rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
            >
              Preset CVE-0001
            </button>
            <button
              type="button"
              onClick={() => {
                setRecurso225("reconsideracion");
                setEsContraDesestimacion(true);
                setOptoSilencioNegativo(false);
                setAfectaInteresPublico(false);
              }}
              className="rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
            >
              Preset CVE-0002
            </button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex items-center justify-between rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span className="font-medium text-[#111827]">Tipo de recurso</span>
            <select
              value={recurso225}
              onChange={(e) => setRecurso225(e.target.value as TipoRecurso)}
              className="rounded border border-[#D1D5DB] bg-[#F8F7F4] px-2 py-1 font-mono text-xs"
            >
              <option value="apelacion">apelacion</option>
              <option value="reconsideracion">reconsideracion</option>
            </select>
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span className="font-medium text-[#111827]">
              ¿Impugna desestimación?
            </span>
            <input
              type="checkbox"
              checked={esContraDesestimacion}
              onChange={(e) => setEsContraDesestimacion(e.target.checked)}
              className="h-4 w-4 accent-[#0F172A]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span className="font-medium text-[#111827]">
              ¿Optó por silencio negativo previo? (Art. 35.1.2)
            </span>
            <input
              type="checkbox"
              checked={optoSilencioNegativo}
              onChange={(e) => setOptoSilencioNegativo(e.target.checked)}
              className="h-4 w-4 accent-[#0F172A]"
            />
          </label>

          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span className="font-medium text-[#111827]">
              ¿Afecta interés público / Art. 38.1? (Art. 38.2)
            </span>
            <input
              type="checkbox"
              checked={afectaInteresPublico}
              onChange={(e) => setAfectaInteresPublico(e.target.checked)}
              className="h-4 w-4 accent-[#0F172A]"
            />
          </label>
        </div>

        <div
          className={`rounded-lg border p-4 text-xs ${
            res.triggeredCve
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-[#065F46]/30 bg-emerald-50 text-emerald-950"
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {res.triggeredCve ? (
              <AlertTriangle className="h-4 w-4 text-[#991B1B]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 text-[#065F46]" />
            )}
            <span>
              Resultado:{" "}
              <code className="font-mono">
                {res.outcome}
                {res.triggeredCve ? ` → Dispara ${res.triggeredCve}` : ""}
              </code>
            </span>
          </div>
          <p className="mt-1.5 leading-relaxed">{res.message}</p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0003") {
    const timeline = evaluateLpagSilenceTimeline(recursoPlazo, diaHabil);

    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Ventana Asimétrica de Plazos (Ley 31603 + Art. 24.1)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Replica de <code className="font-mono">estadoSilencioEnDia</code>: plazo
              base vs +5 días hábiles de notificación.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setRecursoPlazo("reconsideracion");
              setDiaHabil(16);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Testigo Día 16
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <label className="block text-xs font-medium text-[#111827]">
              Recurso (Art. 218.2 mod. Ley 31603)
            </label>
            <select
              value={recursoPlazo}
              onChange={(e) => setRecursoPlazo(e.target.value as TipoRecurso)}
              className="mt-1.5 w-full rounded border border-[#D1D5DB] bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs"
            >
              <option value="reconsideracion">Reconsideración (15 días hábiles)</option>
              <option value="apelacion">Apelación (30 días hábiles)</option>
            </select>
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Día hábil transcurrido</span>
              <span className="font-mono font-bold text-[#0F172A]">Día {diaHabil}</span>
            </div>
            <input
              type="range"
              min={1}
              max={40}
              value={diaHabil}
              onChange={(e) => setDiaHabil(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
            <div className="mt-1 flex justify-between font-mono text-[10px] text-[#6B7280]">
              <span>Día 1</span>
              <span>Base: {timeline.umbralNegativo}</span>
              <span>Positivo: {timeline.umbralPositivo}</span>
              <span>Día 40</span>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">Silencio Negativo (Art. 199.3)</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">
              {timeline.estadoNegativo}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6B7280]">
              Habilitado desde día {timeline.umbralNegativo + 1}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">Silencio Positivo (Art. 199.1 + Art. 24.1)</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">
              {timeline.estadoPositivo}
            </p>
            <p className="mt-0.5 text-[11px] text-[#6B7280]">
              Aprobado desde día {timeline.umbralPositivo + 1}
            </p>
          </div>
        </div>

        {timeline.inAsymmetryWindow && (
          <div className="flex items-start gap-2 rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
            <span>
              <strong>Ventana Asimétrica Detectada ({timeline.triggeredCve}):</strong>{" "}
              Entre los días hábiles {timeline.umbralNegativo + 1} y{" "}
              {timeline.umbralPositivo}, el silencio negativo ya está habilitado pero el
              positivo sigue <code className="font-mono">pendiente</code>.
            </span>
          </div>
        )}
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0005") {
    const dl = evaluateDl728(remMesSoles, mesesServicio, superoPrueba);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div>
          <h3 className="text-sm font-bold text-[#111827]">
            Simulador Interactivo — TUO D.L. 728 (Indemnización Art. 38° y Caducidad Art. 36°)
          </h3>
          <p className="text-xs text-[#6B7280]">
            Replica de <code className="font-mono">indemnizacionDespidoArbitrario</code> y{" "}
            <code className="font-mono">diasHabilesEnPeriodo</code>.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <div className="flex justify-between">
              <span>Remuneración Mensual</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(remMesSoles)}</span>
            </div>
            <input
              type="range"
              min={1130}
              max={15000}
              step={100}
              value={remMesSoles}
              onChange={(e) => setRemMesSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <div className="flex justify-between">
              <span>Tiempo de Servicios</span>
              <span className="font-mono font-bold">
                {mesesServicio} meses ({(mesesServicio / 12).toFixed(1)} años)
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={144}
              value={mesesServicio}
              onChange={(e) => setMesesServicio(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span>¿Superó período de prueba?</span>
            <input
              type="checkbox"
              checked={superoPrueba}
              onChange={(e) => setSuperoPrueba(e.target.checked)}
              className="h-4 w-4 accent-[#0F172A]"
            />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3.5 text-xs">
            <p className="text-[#6B7280]">Indemnización Art. 38° (tope 12 rem.)</p>
            <p className="mt-1 font-mono text-lg font-bold text-[#065F46]">
              {PEN_FORMAT.format(dl.indemnizacionSoles)}
            </p>
            <p className="font-mono text-[11px] text-[#6B7280]">
              {dl.topeAplicado ? "Tope de 12 remuneraciones alcanzado (≥ 8 años)" : "Cálculo proporcional 1.5 rem/año"}
            </p>
          </div>
          <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3.5 text-xs text-red-950">
            <p className="font-medium text-[#991B1B]">Caducidad Art. 36° (LEGAL-CVE-2026-0005)</p>
            <p className="mt-1 font-mono text-lg font-bold">
              {dl.diasNaturalesArt36} días naturales = {dl.diasHabilesEquivalentes} días hábiles
            </p>
            <p className="text-[11px]">
              Recorte mínimo de {dl.brechaDiasHabiles} días hábiles frente a plazos administrativos/tributarios.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0006") {
    const rnt = evaluateRntArt336(5500, rntGravedad, rntDia, rntExceptuada);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — TUO RNT Art. 336° (Pronto Pago y Día 0)
            </h3>
            <p className="text-xs text-[#6B7280]">
              UIT 2026 = S/ 5,500.00 · Replica de{" "}
              <code className="font-mono">evaluarProntoPagoArt336</code>.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => { setRntDia(0); setRntExceptuada(false); }}
              className="rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
            >
              Día 0 (Vacío)
            </button>
            <button
              type="button"
              onClick={() => { setRntDia(6); setRntGravedad("muyGrave100"); setRntExceptuada(false); }}
              className="rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
            >
              Salto Día 5 → 6
            </button>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span className="block font-medium">Gravedad Art. 311°</span>
            <select
              value={rntGravedad}
              onChange={(e) => setRntGravedad(e.target.value as RntGravedad)}
              className="mt-1.5 w-full rounded border border-[#D1D5DB] bg-[#F8F7F4] px-2 py-1 font-mono text-xs"
            >
              <option value="muyGrave100">Muy Grave (100% UIT)</option>
              <option value="muyGrave50">Muy Grave (50% UIT)</option>
              <option value="muyGrave24">Muy Grave (24% UIT)</option>
              <option value="muyGrave12">Muy Grave (12% UIT)</option>
              <option value="grave">Grave (8% UIT)</option>
              <option value="leve">Leve (4% UIT)</option>
            </select>
          </label>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <div className="flex justify-between">
              <span>Día hábil desde notificación</span>
              <span className="font-mono font-bold">Día {rntDia}</span>
            </div>
            <input
              type="range"
              min={0}
              max={15}
              value={rntDia}
              onChange={(e) => setRntDia(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#0F172A]"
            />
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span>¿Infracción exceptuada?</span>
            <input
              type="checkbox"
              checked={rntExceptuada}
              onChange={(e) => setRntExceptuada(e.target.checked)}
              className="h-4 w-4 accent-[#0F172A]"
            />
          </label>
        </div>
        <div className={`rounded-lg border p-4 text-xs ${rnt.estadoDia === "vacio_dia_0" || rnt.estadoDia === "tramo_33" ? "border-[#991B1B]/40 bg-red-50 text-red-950" : "border-[#065F46]/30 bg-emerald-50 text-emerald-950"}`}>
          {rnt.estadoDia === "vacio_dia_0" ? (
            <p className="font-semibold">
              Vacío Legal (Día 0): el Art. 336° inc. 1.1 inicia en el día hábil siguiente (día 1). Multa base: {PEN_FORMAT.format(rnt.multaBaseSoles)}.
            </p>
          ) : (
            <p className="font-semibold">
              Multa base ({rnt.porcentajeBaseUIT}% UIT): {PEN_FORMAT.format(rnt.multaBaseSoles)} · A pagar ({rnt.porcentajeProntoPago}%):{" "}
              <span className="font-mono">{PEN_FORMAT.format(rnt.montoPagarSoles ?? 0)}</span> · Salto día 5 → día 6:{" "}
              <span className="font-mono">+{PEN_FORMAT.format(rnt.saltoDesdeDia5Soles)}</span>
            </p>
          )}
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0007") {
    const cons = evaluateConsumidorArt110(5500, ingresosMicroSoles, consGravedad, true);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Código del Consumidor Art. 110° (Acantilado 150 UIT)
            </h3>
            <p className="text-xs text-[#6B7280]">
              UIT 2026 = S/ 5,500.00 · Umbral microempresa = S/ 825,000.00 (150 UIT).
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => { setIngresosMicroSoles(825000); setConsGravedad("muyGrave"); }}
              className="rounded border border-[#065F46]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#065F46]"
            >
              S/ 825,000 (Micro)
            </button>
            <button
              type="button"
              onClick={() => { setIngresosMicroSoles(825001); setConsGravedad("muyGrave"); }}
              className="rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
            >
              S/ 825,001 (+S/ 1 → 30x)
            </button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <div className="flex justify-between">
              <span>Ingresos Brutos Anuales</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(ingresosMicroSoles)}</span>
            </div>
            <input
              type="range"
              min={100000}
              max={1500000}
              step={1}
              value={ingresosMicroSoles}
              onChange={(e) => setIngresosMicroSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <label className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <span className="block font-medium">Gravedad Infracción Art. 110°</span>
            <select
              value={consGravedad}
              onChange={(e) => setConsGravedad(e.target.value as ConsumidorGravedad)}
              className="mt-1.5 w-full rounded border border-[#D1D5DB] bg-[#F8F7F4] px-2 py-1 font-mono text-xs"
            >
              <option value="muyGrave">Muy Grave (hasta 450 UIT)</option>
              <option value="grave">Grave (hasta 150 UIT)</option>
              <option value="leve">Leve (hasta 50 UIT)</option>
            </select>
          </label>
        </div>
        <div className={`rounded-lg border p-4 text-xs ${!cons.esMicroempresa ? "border-[#991B1B]/40 bg-red-50 text-red-950" : "border-[#065F46]/30 bg-emerald-50 text-emerald-950"}`}>
          <p className="font-semibold">
            Clasificación: {cons.esMicroempresa ? "Microempresa (≤ 150 UIT, tope 10% ventas)" : "Supera 150 UIT (sin tope de ventas)"} ·
            Multa máxima legal: <span className="font-mono">{PEN_FORMAT.format(cons.multaMaximaSoles)}</span>
            {!cons.esMicroempresa ? ` (${cons.factorSaltoRespecto150UIT}x el tope en 150 UIT)` : ""}
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0008") {
    const ct = evaluateCodigoTributarioArt43(anioPrescripcion);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div>
          <h3 className="text-sm font-bold text-[#111827]">
            Simulador Interactivo — Código Tributario Art. 43° (Prescripción Asimétrica)
          </h3>
          <p className="text-xs text-[#6B7280]">
            Compara año a año la prescripción del contribuyente (4 años) frente a SUNAT (4, 6 y 10 años).
          </p>
        </div>
        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
          <div className="flex justify-between">
            <span>Años transcurridos desde el período tributario</span>
            <span className="font-mono font-bold">Año {anioPrescripcion}</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            value={anioPrescripcion}
            onChange={(e) => setAnioPrescripcion(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Devolución Contribuyente (4 años)</p>
            <p className={`mt-1 font-mono font-bold ${ct.prescritoContribuyente ? "text-[#991B1B]" : "text-[#065F46]"}`}>
              {ct.prescritoContribuyente ? "PRESCRITO" : "VIGENTE"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">SUNAT sin DDJJ (6 años)</p>
            <p className={`mt-1 font-mono font-bold ${ct.prescritoSunatSinDDJJ ? "text-[#065F46]" : "text-[#991B1B]"}`}>
              {ct.prescritoSunatSinDDJJ ? "PRESCRITO" : "VIGENTE"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">SUNAT Agente Retenedor (10 años)</p>
            <p className={`mt-1 font-mono font-bold ${ct.prescritoSunatAgente ? "text-[#065F46]" : "text-[#991B1B]"}`}>
              {ct.prescritoSunatAgente ? "PRESCRITO" : "VIGENTE"}
            </p>
          </div>
        </div>
        {ct.inAsymmetryWindow && (
          <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs font-medium text-red-950">
            Ventana Asimétrica (Año {ct.anio} — LEGAL-CVE-2026-0008): la solicitud de devolución del contribuyente ya prescribió, pero SUNAT aún conserva facultades vigentes.
          </div>
        )}
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0009") {
    const mype = evaluateMypeVsDl728(5500, ventasMypeSoles, aniosMype);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Cross-Law — TUO MYPE (D.S. 013-2013-PRODUCE) vs D.L. 728
            </h3>
            <p className="text-xs text-[#6B7280]">
              UIT 2026 = S/ 5,500.00 · Cortes en 150 UIT (S/ 825,000) y 1,700 UIT (S/ 9,350,000).
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setVentasMypeSoles(825000)}
              className="rounded border border-[#065F46]/30 bg-white px-2 py-1 text-xs font-medium text-[#065F46]"
            >
              150 UIT (Micro)
            </button>
            <button
              type="button"
              onClick={() => setVentasMypeSoles(825001)}
              className="rounded border border-[#991B1B]/30 bg-white px-2 py-1 text-xs font-medium text-[#991B1B]"
            >
              +S/ 1 → Pequeña (2x)
            </button>
            <button
              type="button"
              onClick={() => setVentasMypeSoles(9350001)}
              className="rounded border border-[#991B1B]/30 bg-white px-2 py-1 text-xs font-medium text-[#991B1B]"
            >
              &gt;1,700 UIT → D.L. 728 (3x tope)
            </button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <div className="flex justify-between">
              <span>Ventas Anuales</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(ventasMypeSoles)}</span>
            </div>
            <input
              type="range"
              min={500000}
              max={10500000}
              step={1}
              value={ventasMypeSoles}
              onChange={(e) => setVentasMypeSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <div className="flex justify-between">
              <span>Años completos de servicio</span>
              <span className="font-mono font-bold">{aniosMype} años</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              value={aniosMype}
              onChange={(e) => setAniosMype(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Régimen aplicable</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">{mype.regimen}</p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Tasa / Tope Legal</p>
            <p className="mt-1 font-mono font-bold text-[#991B1B]">
              {mype.tasaDiariaPorAnio} días/año · tope {mype.topeDias} días
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Indemnización resultante</p>
            <p className="mt-1 font-mono font-bold text-[#065F46]">
              {mype.indemnizacionDias} remuneraciones diarias
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0010") {
    const c = evaluateConstitucionEstado(constAnio, constSitio, constCensuras, constVotos);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Constitucional — Equilibrio de Poderes (Arts. 113°, 132°–134°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Máquina de estados formal sobre 130 congresistas.
            </p>
          </div>
          <button
            type="button"
            onClick={() => { setConstAnio(5); setConstSitio(false); setConstCensuras(2); setConstVotos(87); }}
            className="rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            Testigo Año 5 (CVE-0010)
          </button>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between">
              <span>Año Mandato</span>
              <span className="font-mono font-bold">Año {constAnio}</span>
            </div>
            <input type="range" min={1} max={5} value={constAnio} onChange={(e) => setConstAnio(Number(e.target.value))} className="mt-2 w-full accent-[#0F172A]" />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between">
              <span>Gabinetes censurados</span>
              <span className="font-mono font-bold">{constCensuras}</span>
            </div>
            <input type="range" min={0} max={4} value={constCensuras} onChange={(e) => setConstCensuras(Number(e.target.value))} className="mt-2 w-full accent-[#0F172A]" />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between">
              <span>Votos Congreso</span>
              <span className="font-mono font-bold">{constVotos}/130</span>
            </div>
            <input type="range" min={40} max={130} value={constVotos} onChange={(e) => setConstVotos(Number(e.target.value))} className="mt-2 w-full accent-[#0F172A]" />
          </div>
          <label className="flex cursor-pointer items-center justify-between rounded-lg border border-[#E5E2DA] bg-white p-3">
            <span>Estado de sitio</span>
            <input type="checkbox" checked={constSitio} onChange={(e) => setConstSitio(e.target.checked)} className="h-4 w-4 accent-[#0F172A]" />
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Disolver Congreso (Art. 134°)</p>
            <p className={`mt-1 font-mono font-bold ${c.puedeDisolverCongreso ? "text-[#065F46]" : "text-[#991B1B]"}`}>
              {c.puedeDisolverCongreso ? "HABILITADO" : "BLOQUEADO"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Censura Gabinete (≥ 66, Art. 132°)</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">
              {c.puedeCensurarGabinete ? "HABILITADO" : "NO ALCANZA"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Vacancia Presidencial (≥ 87, Art. 113°)</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">
              {c.puedeVacarPresidente ? "HABILITADO" : "NO ALCANZA"}
            </p>
          </div>
        </div>
        {c.asimetriaAnio5 && (
          <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs font-medium text-red-950">
            Asimetría Año 5 Detectada (LEGAL-CVE-2026-0010): el Ejecutivo no puede disolver aun con {constCensuras} censuras, mientras el Congreso conserva censura y vacancia.
          </div>
        )}
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0011") {
    const ct32069 = evaluateContrataciones32069(5500, montoContratoSoles);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador — Ley N.° 32069 (Umbral 8 UIT y Tope Penalidad 10%)
            </h3>
            <p className="text-xs text-[#6B7280]">
              UIT 2026 = S/ 5,500.00 · Umbral 8 UIT = S/ 44,000.00.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={() => setMontoContratoSoles(44000)} className="rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]">
              S/ 44,000 (Sin Apelación)
            </button>
            <button type="button" onClick={() => setMontoContratoSoles(44001)} className="rounded border border-[#065F46]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#065F46]">
              S/ 44,001 (+S/ 1 → Apelación)
            </button>
          </div>
        </div>
        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
          <div className="flex justify-between">
            <span>Monto del Contrato</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(montoContratoSoles)}</span>
          </div>
          <input type="range" min={10000} max={120000} step={1} value={montoContratoSoles} onChange={(e) => setMontoContratoSoles(Number(e.target.value))} className="mt-2 w-full accent-[#0F172A]" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Modalidad (Art. 34°)</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">
              {ct32069.esContratoMenor ? "Contrato Menor (≤ 8 UIT)" : "Selección Competitiva (> 8 UIT)"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Apelación Precontractual (Art. 72°)</p>
            <p className={`mt-1 font-mono font-bold ${ct32069.procedeApelacion ? "text-[#065F46]" : "text-[#991B1B]"}`}>
              {ct32069.procedeApelacion ? "PROCEDE" : "IMPROCEDENTE"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Tope Penalidad 10% (Art. 73°)</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">
              {PEN_FORMAT.format(ct32069.topePenalidad10PctSoles)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0012") {
    const items = [
      { label: "LPAG — Reconsideración / Interposición (Art. 218.2)", days: 15, unit: "días hábiles" },
      { label: "Consumo — Respuesta Reclamos (Ley 31435)", days: 15, unit: "días hábiles" },
      { label: "Código Tributario — Apelación TF (Art. 146°)", days: 15, unit: "días hábiles" },
      { label: "Código Tributario — Reclamación SUNAT (Art. 137°)", days: 20, unit: "días hábiles" },
      { label: "D.L. 728 — Caducidad Laboral (30 naturales equiv.)", days: 22, unit: "días hábiles equiv." },
      { label: "LPAG — Resolución Apelación (Art. 218.2)", days: 30, unit: "días hábiles" },
    ];
    return (
      <div className="space-y-3 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div>
          <h3 className="text-sm font-bold text-[#111827]">
            Comparador Cross-Law — Fragmentación de Plazos en el Ordenamiento Peruano
          </h3>
          <p className="text-xs text-[#6B7280]">
            Demostración de <code className="font-mono">cve_crosslaw_fragmentacion_plazos_impugnacion</code>.
          </p>
        </div>
        <div className="space-y-2">
          {items.map((row) => (
            <div key={row.label} className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
              <div className="flex justify-between font-medium text-[#111827]">
                <span>{row.label}</span>
                <span className="font-mono font-bold text-[#991B1B]">
                  {row.days} {row.unit}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#F3F1EB]">
                <div
                  className="h-full rounded-full bg-[#0F172A]"
                  style={{ width: `${Math.round((row.days / 30) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0013") {
    const res = evaluateDatosPersonalesArt39(uitSoles, lpdpIngresosSoles, lpdpGravedad);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Multas LPDP vs Tope 10% (Ley N.° 29733 Art. 39°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Detecta intervalos sancionadores vacíos entre el piso en UIT y el tope de ingresos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setLpdpIngresosSoles(20000);
              setLpdpGravedad("leve");
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Testigo S/ 20,000
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Ingresos brutos anuales</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(lpdpIngresosSoles)}</span>
            </div>
            <input
              type="range"
              min={5000}
              max={100000}
              step={1000}
              value={lpdpIngresosSoles}
              onChange={(e) => setLpdpIngresosSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <label className="block text-xs font-medium text-[#111827]">Gravedad</label>
            <select
              value={lpdpGravedad}
              onChange={(e) => setLpdpGravedad(e.target.value as LpdpGravedad)}
              className="mt-1.5 w-full rounded border border-[#D1D5DB] bg-[#F8F7F4] px-2.5 py-1.5 font-mono text-xs"
            >
              <option value="leve">Leve (0.5 – 5 UIT)</option>
              <option value="grave">Grave (5 – 50 UIT)</option>
              <option value="muyGrave">Muy Grave (50 – 100 UIT)</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">Piso mínimo Art. 39°</p>
            <p className="mt-1 font-mono text-base font-bold">
              {PEN_FORMAT.format(res.pisoEscalaSoles)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">Tope máximo 10% ingresos</p>
            <p className="mt-1 font-mono text-base font-bold">
              {PEN_FORMAT.format(res.tope10PctSoles)}
            </p>
          </div>
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            res.intervaloVacio
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
          }`}
        >
          {res.intervaloVacio ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <p className="leading-relaxed">
            {res.intervaloVacio
              ? `LEGAL-CVE-2026-0013 disparado: el intervalo [${PEN_FORMAT.format(res.pisoEscalaSoles)}; ${PEN_FORMAT.format(res.tope10PctSoles)}] es vacío (techo < piso).`
              : `Intervalo válido: [${PEN_FORMAT.format(res.pisoEscalaSoles)}; ${PEN_FORMAT.format(res.techoEscalaSoles)}].`}
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0014") {
    const res = evaluateCodigoCivilArt2001(ccAnioEvaluado);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Prescripción Contractual vs Extracontractual (Art. 2001° CC)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Asimetría de 5x (10 años vs 2 años) según calificación jurídica del daño.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCcAnioEvaluado(5)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Año 5
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Años desde el daño</span>
            <span className="font-mono font-bold">Año {ccAnioEvaluado}</span>
          </div>
          <input
            type="range"
            min={1}
            max={12}
            value={ccAnioEvaluado}
            onChange={(e) => setCcAnioEvaluado(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">Extracontractual (Art. 2001.4 — 2 años)</p>
            <p className="mt-1 font-mono font-bold text-[#991B1B]">
              {res.extracontractualPrescrito ? "PRESCRITA" : "VIGENTE"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">Contractual (Art. 2001.1 — 10 años)</p>
            <p className="mt-1 font-mono font-bold text-emerald-700">
              {res.contractualPrescrito ? "PRESCRITA" : "VIGENTE"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0015") {
    const res = evaluateCodigoPenalLey31751(cpPenaMaxAnios, cpDuracionProcesoMeses);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Prescripción Penal + Tope Ley N.° 31751 (Art. 84° CP)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Extraordinaria (1.5x) + tope único de 12 meses de suspensión.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCpPenaMaxAnios(2);
              setCpDuracionProcesoMeses(60);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Delito 2 años / 60m
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Pena máxima legal</span>
              <span className="font-mono font-bold">{cpPenaMaxAnios} años</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              value={cpPenaMaxAnios}
              onChange={(e) => setCpPenaMaxAnios(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Duración real del proceso</span>
              <span className="font-mono font-bold">{cpDuracionProcesoMeses} meses</span>
            </div>
            <input
              type="range"
              min={12}
              max={120}
              step={6}
              value={cpDuracionProcesoMeses}
              onChange={(e) => setCpDuracionProcesoMeses(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            res.extinguidoPorLey31751
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
          }`}
        >
          {res.extinguidoPorLey31751 ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <p className="leading-relaxed">
            Ordinaria: {res.ordinariaMeses}m | Extraordinaria: {res.extraordinariaMeses}m | Techo +
            Ley 31751 (12m): <strong>{res.techoTotalMeses} meses</strong>.{" "}
            {res.extinguidoPorLey31751
              ? `LEGAL-CVE-2026-0015: acción penal prescrita antes de los ${cpDuracionProcesoMeses} meses.`
              : "Acción penal vigente dentro del techo máximo."}
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0016") {
    const res = evaluateCtsGratificaciones(
      ctsRemuneracionSoles,
      ctsMinutosDiarios,
      gratiDiasMes,
    );
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Acantilado CTS (4h) y Gratificaciones (Mes Completo)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Un minuto bajo 240 min/día o un día bajo 30 días anula el beneficio completo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCtsRemuneracionSoles(3000);
              setCtsMinutosDiarios(239);
              setGratiDiasMes(29);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Testigo 239m / 29d
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Jornada diaria (mín. 240m)</span>
              <span className="font-mono font-bold">{ctsMinutosDiarios} min/día</span>
            </div>
            <input
              type="range"
              min={180}
              max={480}
              value={ctsMinutosDiarios}
              onChange={(e) => setCtsMinutosDiarios(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Días calendario en el mes</span>
              <span className="font-mono font-bold">{gratiDiasMes} días</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              value={gratiDiasMes}
              onChange={(e) => setGratiDiasMes(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">CTS semestral (base {PEN_FORMAT.format(ctsRemuneracionSoles)})</p>
            <p className="mt-1 font-mono text-base font-bold text-[#991B1B]">
              {PEN_FORMAT.format(res.ctsSemestralSoles)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs">
            <p className="text-[#6B7280]">Sexto de gratificación del mes</p>
            <p className="mt-1 font-mono text-base font-bold text-[#991B1B]">
              {PEN_FORMAT.format(res.gratificacionSextoSoles)}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0017") {
    const res = evaluateIgvNrus(nrusVentasSoles);
    const expelled = res.regimen === "Expulsado a IGV-IPM 18%";
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Acantilado Nuevo RUS vs IGV-IPM 18%
            </h3>
            <p className="text-xs text-[#6B7280]">
              Tope mensual de S/ 8,000 (cuota S/ 50) vs 18% bruto desde S/ 8,001.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNrusVentasSoles(8001)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Salto S/ 8,001
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Ventas mensuales</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(nrusVentasSoles)}</span>
          </div>
          <input
            type="range"
            min={3000}
            max={12000}
            step={1}
            value={nrusVentasSoles}
            onChange={(e) => setNrusVentasSoles(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            expelled
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
          }`}
        >
          {expelled ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <p className="leading-relaxed">
            Régimen: <strong>{res.regimen}</strong> — Obligación bruta:{" "}
            <strong className="font-mono">{PEN_FORMAT.format(res.obligacionMensualSoles)}</strong>{" "}
            ({res.factorSaltoVsCat2.toFixed(1)}x frente a Cat. 2).
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0018") {
    const res = evaluateLeyElectoral26859(loeNumListas);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Valla Electoral del 5% (Ley N.° 26859 Art. 20°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Fragmentación en listas simétricas que dejan 0 listas sobre el umbral porcentual.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLoeNumListas(21)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            21 Listas (4.76%)
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Listas simétricas en competencia</span>
            <span className="font-mono font-bold">{loeNumListas} listas</span>
          </div>
          <input
            type="range"
            min={5}
            max={35}
            value={loeNumListas}
            onChange={(e) => setLoeNumListas(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            res.vacioRepresentacionPorcentual
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
          }`}
        >
          {res.vacioRepresentacionPorcentual ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <p className="leading-relaxed">
            Cada lista obtiene <strong>{res.porcentajePorLista.toFixed(2)}%</strong> de votos válidos;
            listas que superan 5%: <strong>{res.listasQueSuperanValla}</strong>.
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0019") {
    const res = evaluateSbsFsdArt152(sbsDepositante, sbsModalidad, sbsMontoSoles, 120000);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Cobertura FSD (Ley N.° 26702 Art. 152°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Tope referencial FSD: S/ 120,000.00. Contrasta cuenta corriente vs plazo fijo en MYPE.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSbsDepositante("pjConFinesLucro");
              setSbsModalidad("plazoFijo");
              setSbsMontoSoles(100000);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            MYPE Plazo Fijo
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <label className="block text-xs font-medium text-[#111827]">Tipo de Depositante</label>
            <select
              value={sbsDepositante}
              onChange={(e) => setSbsDepositante(e.target.value as SbsDepositante)}
              className="mt-1.5 w-full rounded border border-[#D1D5DB] bg-[#F8F7F4] px-2 py-1.5 font-mono text-xs"
            >
              <option value="pjConFinesLucro">PJ con fines de lucro (MYPE)</option>
              <option value="personaNatural">Persona Natural</option>
              <option value="pjSinFinesLucro">PJ sin fines de lucro</option>
              <option value="empresaSistemaFinanciero">Empresa Sist. Financiero</option>
            </select>
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <label className="block text-xs font-medium text-[#111827]">Modalidad</label>
            <select
              value={sbsModalidad}
              onChange={(e) => setSbsModalidad(e.target.value as SbsModalidad)}
              className="mt-1.5 w-full rounded border border-[#D1D5DB] bg-[#F8F7F4] px-2 py-1.5 font-mono text-xs"
            >
              <option value="plazoFijo">Plazo Fijo</option>
              <option value="ahorro">Ahorros</option>
              <option value="vista">A la Vista (Cta. Cte.)</option>
              <option value="cts">CTS</option>
            </select>
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Depósito</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(sbsMontoSoles)}</span>
            </div>
            <input
              type="range"
              min={10000}
              max={150000}
              step={5000}
              value={sbsMontoSoles}
              onChange={(e) => setSbsMontoSoles(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            !res.respaldado
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
          }`}
        >
          {!res.respaldado ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <p className="leading-relaxed">
            Cobertura FSD efectiva:{" "}
            <strong className="font-mono">{PEN_FORMAT.format(res.coberturaSoles)}</strong>{" "}
            {!res.respaldado
              ? "(Excluido por Art. 152° Ley 26702: PJ lucrativas solo están cubiertas en cuentas a la vista)."
              : "(Respaldado hasta tope vigente del Art. 153°)."}
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0020") {
    const res = evaluateSbsSolvenciaExposicion(10000, sbsExposicionPctTier1, sbsConGarantia);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Basilea III vs Grandes Exposiciones (Arts. 199° y 204°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Entidad en mínimos legales (CET1 4.5%, Nivel 1 6%, Global 10%) ante default de 1 contraparte.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSbsExposicionPctTier1(15);
              setSbsConGarantia(false);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Testigo 15% Tier 1
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Exposición (% del Nivel 1)</span>
              <span className="font-mono font-bold">{sbsExposicionPctTier1}%</span>
            </div>
            <input
              type="range"
              min={1}
              max={25}
              value={sbsExposicionPctTier1}
              onChange={(e) => setSbsExposicionPctTier1(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs font-medium text-[#111827]">
            <input
              type="checkbox"
              checked={sbsConGarantia}
              onChange={(e) => setSbsConGarantia(e.target.checked)}
              className="accent-[#0F172A]"
            />
            Cuenta con garantía calificada SBS (límite Art. 204 sube de 15% a 25%)
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">CET1 post-default (mín 4.5%)</p>
            <p className="mt-1 font-mono text-base font-bold text-[#991B1B]">
              {res.cet1PostDefaultPct.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Nivel 1 post-default (mín 6.0%)</p>
            <p className="mt-1 font-mono text-base font-bold text-[#991B1B]">
              {res.tier1PostDefaultPct.toFixed(2)}%
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">PE Total post-default (mín 10.0%)</p>
            <p className="mt-1 font-mono text-base font-bold text-[#991B1B]">
              {res.peTotalPostDefaultPct.toFixed(2)}%
            </p>
          </div>
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            res.exposicionPermitidaArt204 && res.perforaTresUmbrales
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-amber-300 bg-amber-50 text-amber-950"
          }`}
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          <p className="leading-relaxed">
            {res.exposicionPermitidaArt204
              ? `Exposición dentro del tope legal Art. 204° (≤ ${res.limitePctArt204}% Nivel 1), pero su default perfora los 3 umbrales del Art. 199° simultáneamente.`
              : `Excede el tope Art. 204° sin garantía (${res.limitePctArt204}% Nivel 1).`}
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0021") {
    const res = evaluateSbs3274PagoAnticipado(
      sbs3274CuotaSoles,
      sbs3274PagoSoles,
      sbs3274InstruccionExpresa,
    );
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Pago Anticipado vs Adelanto de Cuotas (Res. SBS 3274-2017 Art. 29°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Umbral binario &gt; 2 cuotas cuando el cliente no expresa instrucción por escrito.
            </p>
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSbs3274CuotaSoles(1000);
                setSbs3274PagoSoles(2000);
                setSbs3274InstruccionExpresa(false);
              }}
              className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
            >
              <RotateCcw className="h-3 w-3" />
              2 Cuotas (S/ 2,000)
            </button>
            <button
              type="button"
              onClick={() => {
                setSbs3274CuotaSoles(1000);
                setSbs3274PagoSoles(2001);
                setSbs3274InstruccionExpresa(false);
              }}
              className="inline-flex items-center gap-1 rounded border border-[#065F46]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#065F46] hover:bg-emerald-50"
            >
              +S/ 1 (S/ 2,001)
            </button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#111827]">Monto abonado (cuota = S/ {sbs3274CuotaSoles})</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(sbs3274PagoSoles)}</span>
            </div>
            <input
              type="range"
              min={1000}
              max={4000}
              step={1}
              value={sbs3274PagoSoles}
              onChange={(e) => setSbs3274PagoSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <label className="flex items-center gap-2 rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs font-medium text-[#111827]">
            <input
              type="checkbox"
              checked={sbs3274InstruccionExpresa}
              onChange={(e) => setSbs3274InstruccionExpresa(e.target.checked)}
              className="accent-[#0F172A]"
            />
            Cliente expresó instrucción de Pago Anticipado
          </label>
        </div>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            !res.reduceInteresesFuturos
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
          }`}
        >
          {!res.reduceInteresesFuturos ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <p className="leading-relaxed">
            Equivalente: <strong>{res.cuotasPagadas.toFixed(3)} cuotas</strong> → Imputación:{" "}
            <strong className="font-mono">{res.clasificacion}</strong>{" "}
            {res.reduceInteresesFuturos
              ? "(Reduce capital e intereses futuros)."
              : "(Adelanto de cuotas por defecto: no reduce intereses por devengar)."}
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0022") {
    const res = evaluateSbs3274Preaviso(sbs3274CausalPrudencial);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Preaviso 45 días vs Excepción Prudencial (Arts. 33°–34°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Ventana contractual ordinaria (45 días) frente a causal prudencial sin preaviso.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSbs3274CausalPrudencial(true)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
          >
            <RotateCcw className="h-3 w-3" />
            Causal Prudencial
          </button>
        </div>

        <label className="flex items-center gap-2 rounded-lg border border-[#E5E2DA] bg-white p-3 text-xs font-medium text-[#111827]">
          <input
            type="checkbox"
            checked={sbs3274CausalPrudencial}
            onChange={(e) => setSbs3274CausalPrudencial(e.target.checked)}
            className="accent-[#0F172A]"
          />
          Invocar excepción prudencial por riesgo crediticio / sobreendeudamiento (Art. 85° CPDC)
        </label>

        <div
          className={`flex items-start gap-2 rounded-lg border p-3 text-xs ${
            !res.cumpleGarantia45Dias
              ? "border-[#991B1B]/40 bg-red-50 text-red-950"
              : "border-emerald-300 bg-emerald-50 text-emerald-950"
          }`}
        >
          {!res.cumpleGarantia45Dias ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#991B1B]" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          )}
          <p className="leading-relaxed">
            Preaviso efectivo exigible: <strong className="font-mono">{res.preavisoEfectivoDias} días</strong>{" "}
            {res.cumpleGarantia45Dias
              ? "(Cumple ventana mínima ordinaria de 45 días para evaluar cambios o resolver contrato)."
              : "(Ventana colapsada a 0 días; el cliente toma conocimiento tras la aplicación del cambio)."}
          </p>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0023") {
    const res = evaluateTransparenciaArt11(transpProrrogaDias);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Prórroga sin Techo en Transparencia (TUO Ley 27806 Art. 11°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Plazo ordinario 10 días hábiles + prórroga discrecional sin límite numérico uniforme.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setTranspProrrogaDias(90)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Prórroga 90d
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Días hábiles de prórroga invocada</span>
            <span className="font-mono font-bold">+{transpProrrogaDias} días hábiles</span>
          </div>
          <input
            type="range"
            min={0}
            max={120}
            value={transpProrrogaDias}
            onChange={(e) => setTranspProrrogaDias(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Plazo efectivo total: <strong className="font-mono">{res.plazoEfectivoHabiles} días hábiles</strong>{" "}
          {res.superaApelacion15d
            ? "(Supera el plazo ordinario de apelación TTAIP de 15 días)."
            : "(Dentro del rango inicial)."}
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0024") {
    const res = evaluateSstLey29783(sstTrabajadores);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Umbral SST de 20 Trabajadores (Ley N.° 29783 Arts. 29° y 34°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Salto de Supervisor SST (1 miembro) a Comité Paritario (4+ miembros) y RISST obligatorio.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSstTrabajadores(20)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Corte 19 vs 20
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Número de trabajadores</span>
            <span className="font-mono font-bold">{sstTrabajadores} trabajadores</span>
          </div>
          <input
            type="range"
            min={5}
            max={50}
            value={sstTrabajadores}
            onChange={(e) => setSstTrabajadores(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Órgano SST</p>
            <p className="mt-1 font-mono font-bold">
              {res.requiereComiteParitario ? "Comité Paritario" : "Supervisor SST"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Miembros mínimos</p>
            <p className="mt-1 font-mono font-bold">{res.minimoMiembros}</p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">RISST obligatorio</p>
            <p className="mt-1 font-mono font-bold">{res.requiereRisst ? "SÍ" : "NO"}</p>
          </div>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0025") {
    const res = evaluateLibreCompetenciaArt46(uitSoles, compIngresosMillones);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Multa Muy Grave INDECOPI vs Tope 12% (D.L. 1034 Art. 46°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Colisión entre piso de 1,000 UIT y tope máximo del 12% de ingresos anuales.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCompIngresosMillones(20)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            S/ 20M Ingresos
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Ingresos brutos anuales</span>
            <span className="font-mono font-bold">S/ {compIngresosMillones} Millones</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            value={compIngresosMillones}
            onChange={(e) => setCompIngresosMillones(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Piso 1,000 UIT: <strong>{PEN_FORMAT.format(res.pisoMuyGraveSoles)}</strong> vs Tope 12%:{" "}
          <strong>{PEN_FORMAT.format(res.tope12PctSoles)}</strong> —{" "}
          {res.intervaloVacio ? "Intervalo sancionador VACÍO." : "Intervalo válido."}
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0026") {
    const res = evaluateSociedadesLey26887(300000, lgsPatrimonioSoles);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Umbral de Disolución LGS (Capital = S/ 300,000, Art. 407°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Tercio del capital = {PEN_FORMAT.format(res.umbralTercioSoles)}. S/ 1 debajo activa disolución.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLgsPatrimonioSoles(99999)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Testigo S/ 99,999
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Patrimonio Neto actual</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(lgsPatrimonioSoles)}</span>
          </div>
          <input
            type="range"
            min={50000}
            max={200000}
            step={1}
            value={lgsPatrimonioSoles}
            onChange={(e) => setLgsPatrimonioSoles(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Reducción obligatoria Art. 220°:{" "}
          <strong>{res.reduccionObligatoriaArt220 ? "SÍ" : "NO"}</strong> | Causal disolución Art. 407°:{" "}
          <strong>{res.disolucionArt407 ? "DISOLUCIÓN ACTIVA" : "NO"}</strong>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0027") {
    const res = evaluateCasVsPrivado(casRemuneracionSoles);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Brecha CAS vs Régimen Privado (D.L. 1057 Art. 6°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Aguinaldos fijos referenciales (S/ 600/año) frente a 3 sueldos anuales (CTS + Grati).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCasRemuneracionSoles(4000)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Sueldo S/ 4,000
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Remuneración mensual equivalente</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(casRemuneracionSoles)}</span>
          </div>
          <input
            type="range"
            min={1130}
            max={12000}
            step={100}
            value={casRemuneracionSoles}
            onChange={(e) => setCasRemuneracionSoles(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Beneficios CAS: <strong>{PEN_FORMAT.format(res.beneficiosAnualesCasSoles)}</strong> vs
          Privado: <strong>{PEN_FORMAT.format(res.beneficiosAnualesPrivadoSoles)}</strong> (Brecha:{" "}
          <strong>{res.factorAsimetria.toFixed(1)}x</strong>)
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0028") {
    const res = evaluateAmbienteOefaArt136(uitSoles, oefaIngresosSoles);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Techo 30,000 UIT vs Tope 10% OEFA (Ley 28611 Art. 136°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Techo legal: {PEN_FORMAT.format(res.techo30000UitSoles)} frente a límite 10% ingresos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOefaIngresosSoles(0)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Ingresos S/ 0
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Ingresos brutos anuales del titular</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(oefaIngresosSoles)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={10000000}
            step={100000}
            value={oefaIngresosSoles}
            onChange={(e) => setOefaIngresosSoles(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Multa máxima exigible OEFA:{" "}
          <strong className="font-mono">{PEN_FORMAT.format(res.multaMaximaExigibleSoles)}</strong>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0029") {
    const res = evaluateResponsabilidadFiscalArt6(fiscDeudaPct, fiscDeficitPct);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Deriva Fiscal (D.L. 1276 Art. 6°: 30% Deuda vs 1% Déficit)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Cumplir déficit ≤ 1% desde el tope de 30% perfora el techo de deuda pública.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFiscDeudaPct(30);
              setFiscDeficitPct(1);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            30% + 1%
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between text-xs">
              <span>Deuda inicial (% PBI)</span>
              <span className="font-mono font-bold">{fiscDeudaPct}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={35}
              step={0.5}
              value={fiscDeudaPct}
              onChange={(e) => setFiscDeudaPct(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between text-xs">
              <span>Déficit anual (% PBI)</span>
              <span className="font-mono font-bold">{fiscDeficitPct}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={0.5}
              value={fiscDeficitPct}
              onChange={(e) => setFiscDeficitPct(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Deuda cierre: <strong className="font-mono">{res.deudaFinalPctPbi.toFixed(1)}% PBI</strong>{" "}
          — {res.deudaFinalViolaTecho ? "VIOLA el techo del 30%." : "Dentro del límite."}
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0030") {
    const res = evaluateBcrpArt61(10000, 5, bcrpAnios);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Acumulación Plurianual BCRP (D.L. 26123 Art. 61°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Tope anual de flujo de 5% sin límite consolidado de stock plurianual.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setBcrpAnios(5)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            5 Años (25%)
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex justify-between text-xs">
            <span>Años consecutivos comprando 5%/año</span>
            <span className="font-mono font-bold">{bcrpAnios} años</span>
          </div>
          <input
            type="range"
            min={1}
            max={10}
            value={bcrpAnios}
            onChange={(e) => setBcrpAnios(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Stock acumulado de bonos del Tesoro:{" "}
          <strong className="font-mono">{res.stockAcumuladoPctBase}%</strong> de la base monetaria inicial.
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0031") {
    const res = evaluateEsSaludArt6(essaludRemSoles, 1130);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Tasa Efectiva EsSalud Part-Time (Ley 26790 Art. 6°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Base mínima obligatoria = RMV (S/ 1,130.00) aunque el sueldo real sea menor.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEssaludRemSoles(500)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Sueldo S/ 500
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex justify-between text-xs">
            <span>Remuneración mensual part-time</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(essaludRemSoles)}</span>
          </div>
          <input
            type="range"
            min={300}
            max={2000}
            step={50}
            value={essaludRemSoles}
            onChange={(e) => setEssaludRemSoles(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Aporte obligatorio: <strong className="font-mono">{PEN_FORMAT.format(res.aporteSoles)}</strong>{" "}
          — Tasa efectiva: <strong className="font-mono">{res.tasaEfectivaPct.toFixed(2)}%</strong> (vs 9% nominal).
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0032") {
    const res = evaluatePensionesSppArt41(sppEdad, 1130, sppMesesAporte);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Edad 65 y Tasa de Reemplazo SPP (D.S. 054-97-EF)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Aporte 10% sobre RMV (S/ 1,130.00) sin rentabilidad neta real a 20 años de retiro.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setSppEdad(64);
              setSppMesesAporte(240);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            64 años / 240m
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between text-xs">
              <span>Edad del afiliado</span>
              <span className="font-mono font-bold">{sppEdad} años</span>
            </div>
            <input
              type="range"
              min={55}
              max={70}
              value={sppEdad}
              onChange={(e) => setSppEdad(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between text-xs">
              <span>Meses aportados</span>
              <span className="font-mono font-bold">{sppMesesAporte} meses</span>
            </div>
            <input
              type="range"
              min={60}
              max={420}
              step={12}
              value={sppMesesAporte}
              onChange={(e) => setSppMesesAporte(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Jubilación ordinaria: <strong>{res.calificaEdad65 ? "SÍ" : "NO"}</strong> | Pensión lineal:{" "}
          <strong className="font-mono">{PEN_FORMAT.format(res.pensionLineal240mSoles)}</strong>{" "}
          (Tasa de reemplazo: <strong>{res.tasaReemplazoPct.toFixed(1)}%</strong>).
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0033") {
    const res = evaluateMunicipalidadVacanciaArt23(lomMiembros);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Redondeo 2/3 Vacancia Municipal (Ley 27972 Art. 23°)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Compara la fracción efectiva de votos requeridos según tamaño del concejo.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLomMiembros(7)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            7 Miembros (71%)
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex justify-between text-xs">
            <span>Número legal de miembros del concejo</span>
            <span className="font-mono font-bold">{lomMiembros} miembros</span>
          </div>
          <input
            type="range"
            min={5}
            max={15}
            value={lomMiembros}
            onChange={(e) => setLomMiembros(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="rounded-lg border border-[#991B1B]/40 bg-red-50 p-3 text-xs text-red-950">
          Votos mínimos exigidos: <strong className="font-mono">{res.votosMinimos} / {lomMiembros}</strong>{" "}
          (<strong>{res.porcentajeEfectivo}%</strong> efectivo).
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0034") {
    const res = evaluateAmparoArt45(ncpcDiaHabil);
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Plazos de Amparo (Ley 31307 Art. 45°: 60 vs 30 días hábiles)
            </h3>
            <p className="text-xs text-[#6B7280]">
              En el día hábil 31 el amparo judicial ya prescribió mientras el ordinario sigue abierto.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNcpcDiaHabil(31)}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Día Hábil 31
          </button>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex justify-between text-xs">
            <span>Día hábil desde la notificación</span>
            <span className="font-mono font-bold">Día {ncpcDiaHabil}</span>
          </div>
          <input
            type="range"
            min={1}
            max={70}
            value={ncpcDiaHabil}
            onChange={(e) => setNcpcDiaHabil(Number(e.target.value))}
            className="mt-2 w-full accent-[#0F172A]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Amparo Judicial / Arbitral (30 días)</p>
            <p className="mt-1 font-mono font-bold text-[#991B1B]">
              {res.amparoJudicialVigente ? "VIGENTE" : "PRESCRITO"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Amparo General (60 días)</p>
            <p className="mt-1 font-mono font-bold text-emerald-700">
              {res.amparoGeneralVigente ? "VIGENTE" : "PRESCRITO"}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeCveId === "LEGAL-CVE-2026-0035") {
    const res = evaluateCrossLawTrampaFormalizacion(
      crossVentasMesSoles,
      crossRemPartTimeSoles,
    );
    return (
      <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#111827]">
              Simulador Interactivo — Cross-Law: Trampa de Formalización MYPE (NRUS + EsSalud + MYPE)
            </h3>
            <p className="text-xs text-[#6B7280]">
              Muestra la colisión simultánea entre el acantilado Nuevo RUS/IGV (S/ 8,001), el piso EsSalud (S/ 1,130) y la duplicación de indemnización MYPE.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCrossVentasMesSoles(8001);
              setCrossRemPartTimeSoles(500);
            }}
            className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B]"
          >
            <RotateCcw className="h-3 w-3" />
            Contraejemplo S/ 8,001 + S/ 500
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between text-xs">
              <span>Ventas mensuales de MYPE</span>
              <span className="font-mono font-bold">
                S/ {crossVentasMesSoles.toLocaleString("es-PE")}
              </span>
            </div>
            <input
              type="range"
              min={1000}
              max={100000}
              step={100}
              value={crossVentasMesSoles}
              onChange={(e) => setCrossVentasMesSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <div className="flex justify-between text-xs">
              <span>Remuneración part-time mensual</span>
              <span className="font-mono font-bold">
                S/ {crossRemPartTimeSoles.toLocaleString("es-PE")}
              </span>
            </div>
            <input
              type="range"
              min={300}
              max={2500}
              step={25}
              value={crossRemPartTimeSoles}
              onChange={(e) => setCrossRemPartTimeSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Tributo Mensual (NRUS vs IGV 18%)</p>
            <p className="mt-1 font-mono font-bold text-[#991B1B]">
              S/ {res.obligacionTributariaMensualSoles.toFixed(2)} ({res.factorSaltoNrusVsCat2.toFixed(1)}x vs Cat. 2)
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">EsSalud Part-Time (Piso RMV S/ 1,130)</p>
            <p className="mt-1 font-mono font-bold text-[#991B1B]">
              S/ {res.aporteEssaludSoles.toFixed(2)} ({res.tasaEfectivaEssaludPct.toFixed(2)}% efectivo)
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
            <p className="text-[#6B7280]">Indemnización Despido MYPE</p>
            <p className="mt-1 font-mono font-bold text-[#111827]">
              {res.tasaIndemnizacionMypeDiasAnio} días / año
            </p>
          </div>
        </div>
      </div>
    );
  }

  // LIR 5ta Categoría Simulator (LEGAL-CVE-2026-0004)
  const lir = calculateLirQuinta(uitSoles, rentaBrutaSoles, gastosSoles);
  const maxGastos = 3 * uitSoles;

  return (
    <div className="space-y-4 rounded-xl border border-[#E5E2DA] bg-[#F8F7F4] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-[#111827]">
            Simulador Interactivo — TUO LIR 5ta Categoría (Art. 75° vs Art. 46° + 53°)
          </h3>
          <p className="text-xs text-[#6B7280]">
            Aritmética exacta en céntimos replicando{" "}
            <code className="font-mono">QuintaCategoria.lean</code>.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setUitSoles(5500);
            setRentaBrutaSoles(100000);
            setGastosSoles(16500);
          }}
          className="inline-flex items-center gap-1 rounded border border-[#991B1B]/30 bg-white px-2.5 py-1 text-xs font-medium text-[#991B1B] hover:bg-[#991B1B]/5"
        >
          <RotateCcw className="h-3 w-3" />
          Contraejemplo 2026 (S/ 2,310)
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">UIT Referencia</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(uitSoles)}</span>
          </div>
          <div className="mt-2 flex gap-1.5">
            {[
              [5350, "2025 (S/ 5,350)"],
              [5500, "2026 (S/ 5,500)"],
            ].map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => {
                  const nextUit = Number(val);
                  setUitSoles(nextUit);
                  setGastosSoles((prev) => Math.min(prev, 3 * nextUit));
                }}
                className={`flex-1 rounded border px-2 py-1 font-mono text-[11px] ${
                  uitSoles === val
                    ? "border-[#0F172A] bg-[#0F172A] text-white"
                    : "border-[#E5E2DA] bg-[#F8F7F4] text-[#374151]"
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Renta Bruta Anual</span>
            <span className="font-mono font-bold">
              {PEN_FORMAT.format(rentaBrutaSoles)}
            </span>
          </div>
          <input
            type="range"
            min={20000}
            max={400000}
            step={1000}
            value={rentaBrutaSoles}
            onChange={(e) => setRentaBrutaSoles(Number(e.target.value))}
            className="mt-2.5 w-full accent-[#0F172A]"
          />
          <p className="mt-1 font-mono text-[10px] text-[#6B7280]">
            {(rentaBrutaSoles / uitSoles).toFixed(2)} UIT (límite inafecto: 7 UIT ={" "}
            {PEN_FORMAT.format(7 * uitSoles)})
          </p>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#111827]">Gastos Art. 46° (≤ 3 UIT)</span>
            <span className="font-mono font-bold">{PEN_FORMAT.format(gastosSoles)}</span>
          </div>
          <input
            type="range"
            min={0}
            max={maxGastos}
            step={500}
            value={Math.min(gastosSoles, maxGastos)}
            onChange={(e) => setGastosSoles(Number(e.target.value))}
            className="mt-2.5 w-full accent-[#0F172A]"
          />
          <p className="mt-1 font-mono text-[10px] text-[#6B7280]">
            Tope 3 UIT: {PEN_FORMAT.format(maxGastos)}
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3.5">
          <p className="text-xs text-[#6B7280]">Retención Planilla (Art. 75° — 7 UIT)</p>
          <p className="mt-1 font-mono text-lg font-bold text-[#111827]">
            {PEN_FORMAT.format(lir.retencionArt75Soles)}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-[#6B7280]">
            Base neta: {PEN_FORMAT.format(lir.rentaNetaPlanillaSoles)}
          </p>
        </div>

        <div className="rounded-lg border border-[#E5E2DA] bg-white p-3.5">
          <p className="text-xs text-[#6B7280]">
            Impuesto Real Anual (Art. 46° + 53°)
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-[#065F46]">
            {PEN_FORMAT.format(lir.impuestoRealSoles)}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-[#6B7280]">
            Base neta: {PEN_FORMAT.format(lir.rentaNetaAnualSoles)}
          </p>
        </div>

        <div
          className={`rounded-lg border p-3.5 ${
            lir.excesoRetenidoSoles > 0
              ? "border-[#991B1B]/40 bg-red-50"
              : "border-[#E5E2DA] bg-white"
          }`}
        >
          <p className="text-xs font-medium text-[#991B1B]">
            Exceso Retenido (Descalce Art. 75° vs 46°)
          </p>
          <p className="mt-1 font-mono text-lg font-bold text-[#991B1B]">
            {PEN_FORMAT.format(lir.excesoRetenidoSoles)}
          </p>
          <p className="mt-0.5 font-mono text-[11px] text-[#7F1D1D]">
            {lir.triggeredCve
              ? `Dispara ${lir.triggeredCve}`
              : "Sin exceso (renta ≤ 7 UIT o gastos = S/ 0)"}
          </p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[#E5E2DA] bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E5E2DA] bg-[#F8F7F4] text-[#6B7280]">
            <tr>
              <th className="px-3 py-2">Tramo Art. 53°</th>
              <th className="px-3 py-2 text-right">Tasa</th>
              <th className="px-3 py-2 text-right">Base Imponible</th>
              <th className="px-3 py-2 text-right">Impuesto Real</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EDE6] font-mono">
            {lir.bracketsReal.map((b) => (
              <tr key={b.label}>
                <td className="px-3 py-1.5 font-sans text-[#111827]">{b.label}</td>
                <td className="px-3 py-1.5 text-right">{b.ratePct}%</td>
                <td className="px-3 py-1.5 text-right">
                  {PEN_FORMAT.format(b.baseSoles)}
                </td>
                <td className="px-3 py-1.5 text-right font-semibold">
                  {PEN_FORMAT.format(b.taxSoles)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
