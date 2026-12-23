import { useState } from "react";
import { Calculator, Clock, Landmark, Users } from "lucide-react";
import {
  calculateDhondtSeats,
  calculateLirQuinta,
  evaluateAmparoArt45,
  evaluateCodigoCivilArt2001,
  evaluateCodigoPenalLey31751,
  evaluateCodigoTributarioArt43,
  evaluateCrossLawTrampaFormalizacion,
  evaluateCtsGratificaciones,
} from "../lib/legalSimulators";

const PEN_FORMAT = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

export function CitizenCalculatorsView() {
  // 1. MYPE / Costo Laboral y Tributario
  const [ventasMesSoles, setVentasMesSoles] = useState(8001);
  const [sueldoTrabSoles, setSueldoTrabSoles] = useState(1130);
  const [sueldoPartTimeSoles, setSueldoPartTimeSoles] = useState(500);
  const [minDiariosCts, setMinDiariosCts] = useState(240);

  // 2. Prescripción y Plazos Multi-Régimen
  const [anioTranscurrido, setAnioTranscurrido] = useState(5);
  const [diaHabilAmparo, setDiaHabilAmparo] = useState(31);
  const [penaMaxAnios, setPenaMaxAnios] = useState(2);

  // 3. Electoral D'Hondt + Valla 5%
  const [totalEscanos, setTotalEscanos] = useState(24);
  const [votosA, setVotosA] = useState(500);
  const [votosB, setVotosB] = useState(250);
  const [votosC, setVotosC] = useState(205);
  const [votosD, setVotosD] = useState(45);

  const cross = evaluateCrossLawTrampaFormalizacion(ventasMesSoles, sueldoPartTimeSoles);
  const cts = evaluateCtsGratificaciones(sueldoTrabSoles, minDiariosCts, 30);
  const lir = calculateLirQuinta(5500, sueldoTrabSoles * 14, 0);

  const cc = evaluateCodigoCivilArt2001(anioTranscurrido);
  const ct = evaluateCodigoTributarioArt43(anioTranscurrido);
  const cp = evaluateCodigoPenalLey31751(penaMaxAnios, anioTranscurrido * 12);
  const amp = evaluateAmparoArt45(diaHabilAmparo);

  const partyInputs = [
    { name: "Lista A (Mayoría)", votes: votosA },
    { name: "Lista B", votes: votosB },
    { name: "Lista C", votes: votosC },
    { name: "Lista D (Minoría)", votes: votosD },
  ];
  const allocWithValla = calculateDhondtSeats(partyInputs, totalEscanos, 5);
  const allocNoValla = calculateDhondtSeats(partyInputs, totalEscanos, 0);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E2DA] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-wider text-[#991B1B]">
          <Calculator className="h-4 w-4" />
          Calculadoras Ciudadanas Verificadas (Respaldadas en Lean 4)
        </div>
        <h1 className="mt-1 text-xl font-bold text-[#111827]">
          Impacto práctico de normas tributarias, laborales, procesales y electorales
        </h1>
        <p className="mt-1 text-xs text-[#6B7280]">
          Cada cálculo replica exactamente las fórmulas formalizadas y probadas con{" "}
          <code className="font-mono">0 sorry</code> en Lean 4.
        </p>
      </div>

      {/* 1. Formalización y Costo Laboral MYPE */}
      <section className="rounded-xl border border-[#E5E2DA] bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-[#0F172A]" />
          <h2 className="text-base font-bold text-[#111827]">
            1. Formalización MYPE, EsSalud Part-Time, CTS e IR 5ta Categoría
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-4 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
            <div className="flex justify-between font-medium">
              <span>Ventas mensuales</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(ventasMesSoles)}</span>
            </div>
            <input
              type="range"
              min={3000}
              max={100000}
              step={500}
              value={ventasMesSoles}
              onChange={(e) => setVentasMesSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
            <div className="flex justify-between font-medium">
              <span>Sueldo titular</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(sueldoTrabSoles)}</span>
            </div>
            <input
              type="range"
              min={1130}
              max={15000}
              step={100}
              value={sueldoTrabSoles}
              onChange={(e) => setSueldoTrabSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
            <div className="flex justify-between font-medium">
              <span>Sueldo part-time</span>
              <span className="font-mono font-bold">{PEN_FORMAT.format(sueldoPartTimeSoles)}</span>
            </div>
            <input
              type="range"
              min={300}
              max={1500}
              step={50}
              value={sueldoPartTimeSoles}
              onChange={(e) => setSueldoPartTimeSoles(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>

          <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
            <div className="flex justify-between font-medium">
              <span>Jornada CTS (min/día)</span>
              <span className="font-mono font-bold">{minDiariosCts} min</span>
            </div>
            <input
              type="range"
              min={180}
              max={480}
              step={1}
              value={minDiariosCts}
              onChange={(e) => setMinDiariosCts(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">IGV / Nuevo RUS mensual</p>
            <p className="mt-1 font-mono text-base font-bold text-[#111827]">
              {PEN_FORMAT.format(cross.obligacionTributariaMensualSoles)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">Tasa efectiva EsSalud part-time</p>
            <p className="mt-1 font-mono text-base font-bold text-[#991B1B]">
              {cross.tasaEfectivaEssaludPct.toFixed(2)}% ({PEN_FORMAT.format(cross.aporteEssaludSoles)})
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">CTS semestral + Grati/mes</p>
            <p className="mt-1 font-mono text-base font-bold text-[#111827]">
              {PEN_FORMAT.format(cts.ctsSemestralSoles)} / {PEN_FORMAT.format(cts.gratificacionSextoSoles)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">IR 5ta anual (planilla)</p>
            <p className="mt-1 font-mono text-base font-bold text-[#065F46]">
              {PEN_FORMAT.format(lir.impuestoRealSoles)}
            </p>
          </div>
        </div>
      </section>

      {/* 2. Prescripción y Plazos Multi-Régimen */}
      <section className="rounded-xl border border-[#E5E2DA] bg-white p-5 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#0F172A]" />
          <h2 className="text-base font-bold text-[#111827]">
            2. Prescripción Comparada (Civil, Tributario, Penal Ley 31751 y Amparo)
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-3 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
            <div className="flex justify-between font-medium">
              <span>Años transcurridos</span>
              <span className="font-mono font-bold">Año {anioTranscurrido}</span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              value={anioTranscurrido}
              onChange={(e) => setAnioTranscurrido(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
            <div className="flex justify-between font-medium">
              <span>Pena máx. delito (años)</span>
              <span className="font-mono font-bold">{penaMaxAnios} años</span>
            </div>
            <input
              type="range"
              min={1}
              max={15}
              value={penaMaxAnios}
              onChange={(e) => setPenaMaxAnios(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
          <div className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
            <div className="flex justify-between font-medium">
              <span>Día hábil amparo</span>
              <span className="font-mono font-bold">Día {diaHabilAmparo}</span>
            </div>
            <input
              type="range"
              min={1}
              max={70}
              value={diaHabilAmparo}
              onChange={(e) => setDiaHabilAmparo(Number(e.target.value))}
              className="mt-2 w-full accent-[#0F172A]"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4 text-xs">
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">Civil Extra vs Contractual</p>
            <p className="mt-1 font-mono font-bold">
              {cc.extracontractualPrescrito ? "PRESCRITO" : "VIGENTE"} /{" "}
              {cc.contractualPrescrito ? "PRESCRITO" : "VIGENTE"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">Devolución Contrib. vs SUNAT</p>
            <p className="mt-1 font-mono font-bold">
              {ct.prescritoContribuyente ? "PRESCRITO" : "VIGENTE"} /{" "}
              {ct.prescritoSunatAgente ? "PRESCRITO" : "VIGENTE"}
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">Penal (+1 año Ley 31751)</p>
            <p className="mt-1 font-mono font-bold">
              Techo {cp.techoTotalMeses}m ({cp.extinguidoPorLey31751 ? "EXTINGUIDO" : "VIGENTE"})
            </p>
          </div>
          <div className="rounded-lg border border-[#E5E2DA] p-3">
            <p className="text-[#6B7280]">Amparo Jud. vs General</p>
            <p className="mt-1 font-mono font-bold">
              {amp.amparoJudicialVigente ? "VIGENTE" : "PRESCRITO"} /{" "}
              {amp.amparoGeneralVigente ? "VIGENTE" : "PRESCRITO"}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Cifra Repartidora D'Hondt + Valla 5% */}
      <section className="rounded-xl border border-[#E5E2DA] bg-white p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Landmark className="h-4 w-4 text-[#0F172A]" />
            <h2 className="text-base font-bold text-[#111827]">
              3. Cifra Repartidora D'Hondt + Valla Electoral 5% (Ley N.° 26859 Arts. 20° y 30°)
            </h2>
          </div>
          <span className="font-mono text-xs text-[#6B7280]">Escaños totales: {totalEscanos}</span>
        </div>

        <div className="grid gap-3 md:grid-cols-5 text-xs">
          {[
            ["Escaños", totalEscanos, setTotalEscanos, 5, 36],
            ["Lista A", votosA, setVotosA, 50, 800],
            ["Lista B", votosB, setVotosB, 20, 500],
            ["Lista C", votosC, setVotosC, 20, 500],
            ["Lista D", votosD, setVotosD, 0, 200],
          ].map(([lbl, val, setter, min, max]) => (
            <div key={String(lbl)} className="rounded-lg border border-[#E5E2DA] bg-[#F8F7F4] p-3">
              <div className="flex justify-between font-medium">
                <span>{String(lbl)}</span>
                <span className="font-mono font-bold">{Number(val)}</span>
              </div>
              <input
                type="range"
                min={Number(min)}
                max={Number(max)}
                value={Number(val)}
                onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                className="mt-2 w-full accent-[#0F172A]"
              />
            </div>
          ))}
        </div>

        <div className="overflow-x-auto rounded-lg border border-[#E5E2DA]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#E5E2DA] bg-[#F8F7F4] text-[#6B7280]">
              <tr>
                <th className="px-3 py-2">Lista</th>
                <th className="px-3 py-2 text-right">Votos</th>
                <th className="px-3 py-2 text-right">% Válidos</th>
                <th className="px-3 py-2 text-right">Escaños sin Valla</th>
                <th className="px-3 py-2 text-right">Escaños con Valla 5%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F0EDE6] font-mono">
              {allocWithValla.map((row, idx) => (
                <tr key={row.name}>
                  <td className="px-3 py-2 font-sans font-medium text-[#111827]">{row.name}</td>
                  <td className="px-3 py-2 text-right">{row.votes}</td>
                  <td className="px-3 py-2 text-right">
                    {row.voteSharePct.toFixed(1)}% {row.passedThreshold ? "✓" : "(<5%)"}
                  </td>
                  <td className="px-3 py-2 text-right">{allocNoValla[idx]?.seats ?? 0}</td>
                  <td className="px-3 py-2 text-right font-bold text-[#991B1B]">{row.seats}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
