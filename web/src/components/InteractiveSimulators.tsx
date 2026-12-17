import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, RotateCcw } from "lucide-react";
import {
  calculateLirQuinta,
  evaluateCodigoTributarioArt43,
  evaluateConsumidorArt110,
  evaluateDl728,
  evaluateLpagArt225,
  evaluateLpagSilenceTimeline,
  evaluateRntArt336,
  type ConsumidorGravedad,
  type RntGravedad,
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
