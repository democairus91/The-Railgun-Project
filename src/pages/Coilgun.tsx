import { useEffect, useRef, useState, useCallback } from "react";
import { Term, M, MathBlock, lerp } from "../lib/glossary";

/* ══════════════════════════════════════════════
   COILGUN — STEP-THROUGH VISUALIZER
   ══════════════════════════════════════════════ */

const COIL_X = [140, 300, 460];
const COIL_W = 32, COIL_H = 44, BALL_R = 8;
const TRACK_Y = 80;

const PHASES: { dur: number; eq: { t: string; l: string } | null }[] = [
  { dur: 1500, eq: null },                                                                 // 0: ready
  { dur: 1200, eq: { t: "B = \\mu_0\\, n\\, I", l: "COIL 1 — FIELD ESTABLISHED" } },    // 1: coil 1 on
  { dur: 2800, eq: { t: "F = \\tfrac{1}{2}\\,\\frac{dL}{dx}\\, I^{\\,2}", l: "COIL 1 — PULLING PROJECTILE" } },
  { dur: 1500, eq: { t: "\\text{Deactivate before center!}", l: "COIL 1 — TIMING CUT-OFF" } }, // 3: coil 1 off
  { dur: 1000, eq: { t: "B = \\mu_0\\, n\\, I", l: "COIL 2 — FIELD ESTABLISHED" } },     // 4: coil 2 on
  { dur: 2200, eq: { t: "F = \\tfrac{1}{2}\\,\\frac{dL}{dx}\\, I^{\\,2}", l: "COIL 2 — PULLING PROJECTILE" } },
  { dur: 1000, eq: null },                                                                 // 6: coil 2 off
  { dur: 800,  eq: { t: "B = \\mu_0\\, n\\, I", l: "COIL 3 — FIELD ESTABLISHED" } },     // 7: coil 3 on
  { dur: 1800, eq: { t: "F = \\tfrac{1}{2}\\,\\frac{dL}{dx}\\, I^{\\,2}", l: "COIL 3 — PULLING PROJECTILE" } },
  { dur: 1500, eq: null },                                                                 // 9: exit
  { dur: 3000, eq: { t: "v_{\\text{final}} = 18\\;\\text{m/s}\\quad KE = 0.81\\;\\text{J}", l: "RESULT" } },
];
const TOTAL_DUR = PHASES.reduce((s, p) => s + p.dur, 0);

function projPos(ph: number, pr: number): number {
  const ei = (t: number) => t * t;
  const eo = (t: number) => 1 - (1 - t) * (1 - t);
  switch (ph) {
    case 0: return 40;
    case 1: return 40;
    case 2: return lerp(40, 135, ei(pr));
    case 3: return lerp(135, 175, pr);
    case 4: return 175;
    case 5: return lerp(175, 295, ei(pr));
    case 6: return lerp(295, 335, pr);
    case 7: return 335;
    case 8: return lerp(335, 455, ei(pr));
    case 9: return lerp(455, 720, eo(pr));
    case 10: return 720;
    default: return 40;
  }
}

function projVel(ph: number, pr: number): number {
  switch (ph) {
    case 0: case 1: return 0;
    case 2: return lerp(0, 8, pr);
    case 3: return 8;
    case 4: return 8;
    case 5: return lerp(8, 14, pr);
    case 6: return 14;
    case 7: return 14;
    case 8: return lerp(14, 18, pr);
    case 9: case 10: return 18;
    default: return 0;
  }
}

function isCoilActive(coilIdx: number, ph: number): boolean {
  if (coilIdx === 0) return ph === 1 || ph === 2;
  if (coilIdx === 1) return ph === 4 || ph === 5;
  if (coilIdx === 2) return ph === 7 || ph === 8;
  return false;
}

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, ph: number, pr: number) {
  ctx.fillStyle = "#0d0d0d";
  ctx.fillRect(0, 0, W, H);

  // Barrel
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(20, TRACK_Y - 7); ctx.lineTo(W - 20, TRACK_Y - 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, TRACK_Y + 7); ctx.lineTo(W - 20, TRACK_Y + 7); ctx.stroke();

  // Coils
  COIL_X.forEach((cx, ci) => {
    const active = isCoilActive(ci, ph);
    const intensity = active ? 0.5 + 0.5 * Math.sin(pr * Math.PI) : 0;

    // Coil body
    const cg = ctx.createLinearGradient(cx - COIL_W / 2, 0, cx + COIL_W / 2, 0);
    if (active) {
      cg.addColorStop(0, `rgba(253,216,53,${0.25 + intensity * 0.5})`);
      cg.addColorStop(0.5, `rgba(255,238,88,${0.35 + intensity * 0.55})`);
      cg.addColorStop(1, `rgba(253,216,53,${0.25 + intensity * 0.5})`);
    } else {
      cg.addColorStop(0, "#282828");
      cg.addColorStop(0.5, "#303030");
      cg.addColorStop(1, "#282828");
    }
    ctx.fillStyle = cg;
    ctx.fillRect(cx - COIL_W / 2, TRACK_Y - COIL_H / 2, COIL_W, COIL_H);

    // Wire wraps
    ctx.strokeStyle = active ? `rgba(253,216,53,${0.5 + intensity * 0.5})` : "#444";
    ctx.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const y = TRACK_Y - COIL_H / 2 + 3 + i * (COIL_H - 6) / 8;
      ctx.beginPath(); ctx.moveTo(cx - COIL_W / 2, y); ctx.lineTo(cx + COIL_W / 2, y); ctx.stroke();
    }

    // Glow
    if (active) {
      const gg = ctx.createRadialGradient(cx, TRACK_Y, 5, cx, TRACK_Y, 55);
      gg.addColorStop(0, `rgba(253,216,53,${intensity * 0.12})`);
      gg.addColorStop(1, "transparent");
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(cx, TRACK_Y, 55, 0, Math.PI * 2); ctx.fill();

      // Field lines
      ctx.strokeStyle = `rgba(125,211,252,${intensity * 0.25})`;
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 3]);
      for (let f = 0; f < 3; f++) {
        ctx.beginPath();
        ctx.ellipse(cx, TRACK_Y, COIL_W / 2 + 6 + f * 11, COIL_H / 2 + 3 + f * 8, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Label
    ctx.fillStyle = active ? "#fdd835" : "#444";
    ctx.font = "9px 'Share Tech Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`COIL ${ci + 1}`, cx, TRACK_Y + COIL_H / 2 + 14);
  });

  // Projectile
  const px = projPos(ph, pr);
  const pv = projVel(ph, pr);
  if (px < W + 20) {
    const pg = ctx.createRadialGradient(px - 2, TRACK_Y - 1, 1, px, TRACK_Y, BALL_R);
    pg.addColorStop(0, "#bbb"); pg.addColorStop(1, "#666");
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(px, TRACK_Y, BALL_R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#999"; ctx.lineWidth = 1; ctx.stroke();

    if (pv > 1) {
      const aLen = Math.min(pv * 3, 60);
      ctx.strokeStyle = "#fdd835"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + BALL_R + 3, TRACK_Y); ctx.lineTo(px + BALL_R + 3 + aLen, TRACK_Y); ctx.stroke();
      ctx.fillStyle = "#fdd835";
      ctx.beginPath();
      ctx.moveTo(px + BALL_R + 3 + aLen, TRACK_Y - 3);
      ctx.lineTo(px + BALL_R + 3 + aLen + 6, TRACK_Y);
      ctx.lineTo(px + BALL_R + 3 + aLen, TRACK_Y + 3);
      ctx.fill();
    }
  }

  // HUD
  ctx.fillStyle = "#888";
  ctx.font = "10px 'Share Tech Mono', monospace";
  ctx.textAlign = "right";
  ctx.fillText(`v = ${pv.toFixed(1)} m/s`, W - 15, 18);
  const ke = 0.5 * 0.005 * pv * pv;
  ctx.fillText(`KE = ${ke.toFixed(4)} J`, W - 15, 32);
  ctx.textAlign = "left";
  ctx.fillStyle = "#555";
  ctx.fillText("m = 5 g", 15, 18);
  ctx.fillText("Ferromagnetic slug", 15, 32);
}

function CoilgunVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const startRef = useRef(0);
  const rafRef = useRef(0);
  const eqLabelRef = useRef<string | null>(null);
  const [eqState, setEqState] = useState<{ t: string; l: string } | null>(null);
  const [playing, setPlaying] = useState(false);

  const draw = useCallback((now: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    if (!startRef.current) startRef.current = now;
    let elapsed = now - startRef.current;
    if (elapsed >= TOTAL_DUR) { startRef.current = now; elapsed = 0; }

    let acc = 0, pIdx = 0, prog = 0;
    for (let i = 0; i < PHASES.length; i++) {
      if (elapsed < acc + PHASES[i].dur) { pIdx = i; prog = (elapsed - acc) / PHASES[i].dur; break; }
      acc += PHASES[i].dur;
    }
    prog = Math.max(0, Math.min(1, prog));

    const eq = PHASES[pIdx].eq;
    const lbl = eq?.l ?? null;
    if (lbl !== eqLabelRef.current) { eqLabelRef.current = lbl; setEqState(eq); }

    drawScene(ctx, canvas.width, canvas.height, pIdx, prog);
    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    if (!playing) {
      cancelAnimationFrame(rafRef.current);
      const c = canvasRef.current;
      if (c) drawScene(c.getContext("2d")!, c.width, c.height, 0, 0);
      return;
    }
    startRef.current = 0;
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, draw]);

  return (
    <div className="relative">
      <canvas ref={canvasRef} width={700} height={160} className="w-full max-w-[700px] rounded-lg border border-yellow-800/30 mx-auto block" />
      {eqState && (
        <div className="eq-overlay">
          <div className="eq-overlay-label">{eqState.l}</div>
          <M t={eqState.t} />
        </div>
      )}
      <div className="flex justify-center mt-3">
        <button onClick={() => setPlaying(p => !p)} className="font-orbitron text-xs tracking-wider px-5 py-2 border border-yellow-600/50 text-yellow-500 hover:bg-yellow-600/10 transition-all rounded">
          {playing ? "⟳ RESTART" : "▶ FIRE COILGUN"}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MINI SVG VISUALIZATIONS
   ══════════════════════════════════════════════ */

function SolenoidFieldViz() {
  return (
    <div className="mini-viz">
      <svg viewBox="0 0 280 100" className="w-full max-w-[280px]">
        {/* Coil loops */}
        {[40, 70, 100, 130, 160, 190, 220].map((x, i) => (
          <ellipse key={i} cx={x} cy={50} rx="12" ry="30" fill="none" stroke="#666" strokeWidth="1.5" />
        ))}
        {/* Internal B-field arrows */}
        <line x1="40" y1="50" x2="220" y2="50" stroke="#fbbf24" strokeWidth="2" strokeDasharray="6 3" opacity="0.6">
          <animate attributeName="stroke-dashoffset" from="9" to="0" dur="1s" repeatCount="indefinite" />
        </line>
        <polygon points="220,45 230,50 220,55" fill="#fbbf24" opacity="0.6" />
        {/* External field lines (curved) */}
        <path d="M40,20 Q130,-10 220,20" fill="none" stroke="rgba(125,211,252,0.3)" strokeWidth="1" strokeDasharray="3 2">
          <animate attributeName="stroke-dashoffset" from="5" to="0" dur="1.5s" repeatCount="indefinite" />
        </path>
        <path d="M40,80 Q130,110 220,80" fill="none" stroke="rgba(125,211,252,0.3)" strokeWidth="1" strokeDasharray="3 2">
          <animate attributeName="stroke-dashoffset" from="5" to="0" dur="1.5s" repeatCount="indefinite" />
        </path>
        <text x="130" y="75" textAnchor="middle" fill="#fbbf24" fontSize="9" fontFamily="Share Tech Mono" opacity="0.7">B = μ₀nI</text>
      </svg>
      <span className="mini-viz-label">Solenoid magnetic field — uniform interior, return path exterior</span>
    </div>
  );
}

function RLCWaveformViz() {
  return (
    <div className="mini-viz">
      <svg viewBox="0 0 260 110" className="w-full max-w-[260px]">
        {/* Axes */}
        <line x1="30" y1="10" x2="30" y2="100" stroke="#555" strokeWidth="1" />
        <line x1="20" y1="55" x2="250" y2="55" stroke="#555" strokeWidth="1" />
        <text x="252" y="58" fill="#666" fontSize="8" fontFamily="Share Tech Mono">t</text>
        <text x="14" y="14" fill="#666" fontSize="8" fontFamily="Share Tech Mono">I</text>
        {/* Damped sinusoidal waveform */}
        <path d="M30,55 Q50,55 60,15 Q70,55 80,75 Q90,55 100,45 Q110,55 120,50 Q130,55 140,52 Q150,55 160,53 Q170,55 180,54 Q190,55 220,55" fill="none" stroke="#fbbf24" strokeWidth="2" />
        {/* Damping envelope */}
        <path d="M30,55 Q60,55 70,15 Q130,55 220,55" fill="none" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 2" opacity="0.3" />
        <path d="M30,55 Q60,55 80,75 Q130,55 220,55" fill="none" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 2" opacity="0.3" />
        {/* Labels */}
        <text x="70" y="8" fill="#fbbf24" fontSize="8" fontFamily="Share Tech Mono">I_peak</text>
        <line x1="60" y1="15" x2="68" y2="11" stroke="#fbbf24" strokeWidth="0.5" />
        <text x="200" y="50" fill="#888" fontSize="7" fontFamily="Share Tech Mono">ω = 1/√LC</text>
        <text x="130" y="95" textAnchor="middle" fill="#888" fontSize="7" fontFamily="Share Tech Mono">RLC damped oscillation</text>
      </svg>
      <span className="mini-viz-label">Capacitor discharge through coil — damped RLC oscillation</span>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE
   ══════════════════════════════════════════════ */

export default function Coilgun() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-900/10 via-transparent to-transparent" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <span className="font-mono text-xs text-yellow-600 tracking-widest mb-2 block">MODULE 02 — RECOMMENDED RANK #2</span>
          <h1 className="font-orbitron text-3xl sm:text-4xl md:text-5xl font-black text-yellow-500 text-glow-yellow tracking-wider mb-4">THE COILGUN</h1>
          <p className="font-rajdhani text-lg text-gray-400 max-w-2xl mx-auto">Switched Electromagnetic Coil Accelerator — Multi-Stage Induction Drive</p>
        </div>
      </section>
      <div className="section-divider max-w-4xl mx-auto" />

      {/* Visualizer */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-1 h-8 bg-yellow-600" />
            <h3 className="font-orbitron text-lg text-yellow-500 tracking-wide">STEP-THROUGH SIMULATION</h3>
          </div>
          <p className="text-gray-400 text-sm mb-6 font-rajdhani">
            Watch a ferromagnetic projectile accelerate through three sequentially-fired coils. Each coil activates as the projectile approaches and <em>must</em> deactivate before the projectile passes the center — otherwise the reversed force decelerates it (suck-back). The simulation pauses at each key moment to show the relevant equation.
          </p>
          <CoilgunVisualizer />
        </div>
      </section>
      <div className="section-divider max-w-4xl mx-auto" />

      {/* Theory */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1 h-8 bg-yellow-600" />
            <h3 className="font-orbitron text-lg text-yellow-500 tracking-wide">THEORY &amp; PHYSICS</h3>
          </div>
          <div className="space-y-8 text-gray-300 leading-relaxed">

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">ELECTROMAGNETIC INDUCTION FUNDAMENTALS</h4>
              <SolenoidFieldViz />
              <p className="mt-4">
                A coilgun operates on{" "}
                <Term term="electromagnetic induction">electromagnetic induction</Term>:
                current through a{" "}
                <Term term="solenoid">solenoid</Term> generates a magnetic field.
                By <Term term="Ampère's law">Ampère's law</Term>, a solenoid
                with <M t="n" /> turns per unit length carrying current{" "}
                <M t="I" /> produces:
              </p>
              <MathBlock t="B = \mu_0 \, n \, I" label="SOLENOID INTERIOR FIELD" />
              <p>
                where <M t="\mu_0 = 4\pi \times 10^{-7}" />{" "}
                T·m/A is the{" "}
                <Term term="permeability of free space">permeability of free space</Term>.
                This field attracts any nearby{" "}
                <Term term="ferromagnetic">ferromagnetic</Term> material toward
                the coil center.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">FORCE ON THE PROJECTILE</h4>
              <p>
                The force on the projectile is derived from the energy method. The
                magnetic energy stored in the coil-projectile system is{" "}
                <M t="U = \tfrac{1}{2}L(x)\, I^2" />, where{" "}
                <Term term="inductance">inductance</Term>{" "}
                <M t="L(x)" /> depends on projectile position{" "}
                <M t="x" />. The force is:
              </p>
              <MathBlock t="F = \tfrac{1}{2}\,\frac{dL}{dx}\, I^{\,2}" label="FORCE ON FERROMAGNETIC PROJECTILE" />
              <p>
                This reveals two critical insights: force scales with{" "}
                <M t="I^2" /> (doubling current quadruples force), and it depends
                on <M t="dL/dx" />, which is maximized when the projectile is near
                the coil entrance.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">CAPACITOR ENERGY STORAGE &amp; DISCHARGE</h4>
              <RLCWaveformViz />
              <p className="mt-4">
                Coilguns store energy in capacitor banks. The energy stored in a
                capacitor with <Term term="capacitance">capacitance</Term>{" "}
                <M t="C" /> at voltage <M t="V" /> is:
              </p>
              <MathBlock t="E = \tfrac{1}{2}\,C\,V^2" label="CAPACITOR ENERGY" />
              <p>
                For example, a 4700 μF capacitor charged to 400 V stores{" "}
                <M t="E = \tfrac{1}{2}(0.0047)(160000) = 376" /> J. The
                discharge through the coil follows an{" "}
                <Term term="RLC circuit">RLC circuit</Term> transient, producing
                a damped sinusoidal current with peak:
              </p>
              <MathBlock t="I_{\text{peak}} \approx \frac{V_0}{\sqrt{L/C}} \qquad \omega = \frac{1}{\sqrt{LC}}" label="PEAK CURRENT & RESONANT FREQUENCY" />
              <p>
                The critically important design challenge is{" "}
                <strong>timing</strong>: the coil must be{" "}
                <em>de-energized before the projectile passes the center point</em>.
                If the coil remains active past center, the attractive force reverses
                and decelerates the projectile. This is called{" "}
                <Term term="suck-back">suck-back</Term> and is the primary source of
                inefficiency in poorly designed coilguns.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">MULTI-STAGE ACCELERATION</h4>
              <p>
                A single coil provides limited velocity gain. Multi-stage designs use
                several coils along the barrel, each timed to fire in sequence. Each
                successive stage must be timed more precisely because the projectile
                moves faster and spends less time in the coil's active region. This
                typically requires optical{" "}
                <Term term="photointerrupter">photointerrupters</Term> or
                predictive timing on a microcontroller.
              </p>
              <MathBlock t="KE_{\text{total}} = \sum_i \int F_i(x)\,dx \approx \sum_i \tfrac{1}{2}\left(\frac{dL}{dx}\right)_i I_i^{\,2}\,\Delta x_i" label="TOTAL ENERGY FROM ALL STAGES" />
              <p>
                Typical hobby coilguns achieve 10–30 m/s with 3–5 stages. Optimized
                designs have reached 50–100 m/s.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">EFFICIENCY &amp; MAGNETIC SATURATION</h4>
              <p>
                Coilgun efficiency is typically 1–5%. Losses include{" "}
                <Term term="ohmic heating">ohmic heating</Term>{" "}
                (<M t="I^2 R" />),{" "}
                <Term term="magnetic hysteresis">hysteresis</Term>,{" "}
                <Term term="eddy currents">eddy currents</Term>,
                and <Term term="suck-back">suck-back</Term> from imperfect timing.
                Additionally, <Term term="magnetic saturation">magnetic
                saturation</Term> of the projectile at{" "}
                <M t="B_{\text{sat}} \approx 2.1" /> T for iron means increasing
                current beyond this point yields diminishing returns.
              </p>
            </div>
          </div>
        </div>
      </section>
      <div className="section-divider max-w-4xl mx-auto" />

      {/* Design & Construction */}
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1 h-8 bg-yellow-600" />
            <h3 className="font-orbitron text-lg text-yellow-500 tracking-wide">DESIGN &amp; CONSTRUCTION</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-dark-700/50 rounded-lg p-5 border border-yellow-800/15">
              <h5 className="font-orbitron text-sm text-yellow-500 tracking-wider mb-3">REQUIRED MATERIALS</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Coil wire:</strong> Enameled copper, AWG 14–18 (~1–1.6 mm dia.), ~50 m per coil</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Barrel:</strong> PVC or polycarbonate tube, ID slightly larger than projectile</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Projectile:</strong> Mild steel or ferrite rod, 20–40 mm long</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Capacitors:</strong> Electrolytic, e.g. 4700 μF 400 V (×3–6)</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Switching:</strong> Power <Term term="MOSFET">MOSFETs</Term> (IRFP460) or IGBTs</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Protection:</strong> <Term term="flyback diode">Flyback diodes</Term> across each coil</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Control:</strong> Arduino Nano/Uno for coil timing</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Sensors:</strong> IR <Term term="photointerrupter">photointerrupters</Term></li>
              </ul>
            </div>
            <div className="bg-dark-700/50 rounded-lg p-5 border border-yellow-800/15">
              <h5 className="font-orbitron text-sm text-yellow-500 tracking-wider mb-3">CIRCUIT ARCHITECTURE</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2"><span className="text-yellow-600">1.</span> <strong>Charge:</strong> HV DC supply charges capacitor bank to target voltage</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">2.</span> <strong>Dump:</strong> Each coil has a dedicated MOSFET connecting it to a capacitor section</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">3.</span> <strong>Sense:</strong> Photointerrupters detect projectile position</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">4.</span> <strong>Time:</strong> Arduino triggers MOSFET gates, cuts power before center</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">5.</span> <strong>Protect:</strong> Flyback diodes absorb inductive voltage spikes</li>
              </ul>
            </div>
          </div>
          <div className="bg-dark-700/50 rounded-lg p-5 border border-yellow-800/15 mt-6">
            <h5 className="font-orbitron text-sm text-yellow-500 tracking-wider mb-3">SAFETY &amp; MEASUREMENT</h5>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2"><span className="text-red-500">⚠</span> <strong>High voltage.</strong> 400 V capacitor banks are lethal. Always use bleed-down resistors and verify zero voltage before touching circuits.</li>
              <li className="flex items-start gap-2"><span className="text-red-500">⚠</span> Never charge or discharge without a confirmed clear barrel and projectile trap.</li>
              <li className="flex items-start gap-2"><span className="text-yellow-600">▸</span> Use an oscilloscope with HV differential probe to monitor current waveforms.</li>
              <li className="flex items-start gap-2"><span className="text-yellow-600">▸</span> Measure velocity with a ballistic chronograph to validate timing.</li>
            </ul>
          </div>
        </div>
      </section>
      <div className="h-8" />
    </div>
  );
}
