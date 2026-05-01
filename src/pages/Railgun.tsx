import { useEffect, useRef, useState, useCallback } from "react";
import { Term, M, MathBlock, lerp } from "../lib/glossary";

/* ══════════════════════════════════════════════
   RAILGUN — STEP-THROUGH VISUALIZER
   ══════════════════════════════════════════════ */

const RAIL_T = 48, RAIL_B = 112, RAIL_L = 50, RAIL_R = 650;
const ARM_START = 80;

const PHASES: { dur: number; eq: { t: string; l: string } | null }[] = [
  { dur: 1500, eq: null },                                                                                // 0: ready
  { dur: 2000, eq: { t: "I \\to 20{,}000\\;\\text{A}", l: "PULSE — CURRENT RAMP-UP" } },               // 1
  { dur: 2200, eq: { t: "B = \\frac{\\mu_0\\, I}{2\\pi\\, d}", l: "B-FIELD ESTABLISHED" } },            // 2
  { dur: 3000, eq: { t: "F = \\tfrac{1}{2}\\, L'\\, I^{\\,2}", l: "LORENTZ FORCE — ACCELERATING" } },   // 3
  { dur: 2200, eq: { t: "v = \\sqrt{\\frac{L'\\, I^2\\, x}{m}}", l: "VELOCITY BUILD-UP" } },            // 4
  { dur: 1800, eq: null },                                                                                // 5: exit
  { dur: 3000, eq: { t: "v_{\\text{final}} \\approx 90\\;\\text{m/s}\\quad KE \\approx 40\\;\\text{J}", l: "RESULT" } },
];
const TOTAL_DUR = PHASES.reduce((s, p) => s + p.dur, 0);

function armPos(ph: number, pr: number): number {
  const ei = (t: number) => t * t;
  const eo = (t: number) => 1 - (1 - t) * (1 - t);
  switch (ph) {
    case 0: case 1: case 2: return ARM_START;
    case 3: return lerp(ARM_START, 300, ei(pr));
    case 4: return lerp(300, 560, ei(pr));
    case 5: return lerp(560, 740, eo(pr));
    case 6: return 740;
    default: return ARM_START;
  }
}
function armVel(ph: number, pr: number): number {
  switch (ph) {
    case 0: case 1: case 2: return 0;
    case 3: return lerp(0, 50, pr);
    case 4: return lerp(50, 90, pr);
    case 5: case 6: return 90;
    default: return 0;
  }
}
function currentKA(ph: number, pr: number): number {
  switch (ph) {
    case 0: return 0;
    case 1: return lerp(0, 20, pr);
    case 2: return 20;
    case 3: return lerp(20, 18, pr * 0.1);
    case 4: return lerp(18, 15, pr * 0.3);
    case 5: return lerp(15, 10, pr);
    case 6: return 10;
    default: return 0;
  }
}

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, ph: number, pr: number) {
  ctx.fillStyle = "#0d0d0d";
  ctx.fillRect(0, 0, W, H);

  const midY = (RAIL_T + RAIL_B) / 2;
  const I = currentKA(ph, pr);
  const ax = armPos(ph, pr);
  const intensity = Math.min(I / 20, 1);

  // Rails
  const rg1 = ctx.createLinearGradient(RAIL_L, RAIL_T - 4, RAIL_L, RAIL_T + 4);
  rg1.addColorStop(0, `rgba(180,140,60,${0.4 + intensity * 0.6})`);
  rg1.addColorStop(1, `rgba(140,100,30,${0.3 + intensity * 0.5})`);
  ctx.fillStyle = rg1;
  ctx.fillRect(RAIL_L, RAIL_T - 4, RAIL_R - RAIL_L, 8);

  const rg2 = ctx.createLinearGradient(RAIL_L, RAIL_B - 4, RAIL_L, RAIL_B + 4);
  rg2.addColorStop(0, `rgba(140,100,30,${0.3 + intensity * 0.5})`);
  rg2.addColorStop(1, `rgba(180,140,60,${0.4 + intensity * 0.6})`);
  ctx.fillStyle = rg2;
  ctx.fillRect(RAIL_L, RAIL_B - 4, RAIL_R - RAIL_L, 8);

  // Rail labels
  ctx.fillStyle = "#555";
  ctx.font = "8px 'Share Tech Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText("RAIL (+)", RAIL_L, RAIL_T - 10);
  ctx.fillText("RAIL (−)", RAIL_L, RAIL_B + 18);

  // Current flow arrows on rails
  if (intensity > 0.1) {
    ctx.strokeStyle = `rgba(253,216,53,${intensity * 0.6})`;
    ctx.lineWidth = 1.5;
    const maxArrowX = Math.min(ax - 8, RAIL_R - 20);
    for (let x = RAIL_L + 30; x < maxArrowX; x += 50) {
      // Top rail → right
      ctx.beginPath(); ctx.moveTo(x, RAIL_T); ctx.lineTo(x + 18, RAIL_T); ctx.stroke();
      ctx.fillStyle = `rgba(253,216,53,${intensity * 0.6})`;
      ctx.beginPath(); ctx.moveTo(x + 18, RAIL_T - 3); ctx.lineTo(x + 23, RAIL_T); ctx.lineTo(x + 18, RAIL_T + 3); ctx.fill();
      // Bottom rail ← left
      ctx.beginPath(); ctx.moveTo(x + 18, RAIL_B); ctx.lineTo(x, RAIL_B); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x, RAIL_B - 3); ctx.lineTo(x - 5, RAIL_B); ctx.lineTo(x, RAIL_B + 3); ctx.fill();
    }
  }

  // B-field symbols between rails (× for into page)
  if (intensity > 0.15) {
    const bAlpha = intensity * 0.35;
    ctx.strokeStyle = `rgba(100,150,255,${bAlpha})`;
    ctx.lineWidth = 0.8;
    for (let bx = RAIL_L + 40; bx < ax - 15; bx += 45) {
      for (let by = midY - 12; by <= midY + 12; by += 24) {
        ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx - 3, by - 3); ctx.lineTo(bx + 3, by + 3); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx + 3, by - 3); ctx.lineTo(bx - 3, by + 3); ctx.stroke();
      }
    }
  }

  // Armature
  if (ax < W + 20) {
    const ag = ctx.createLinearGradient(ax - 5, RAIL_T + 5, ax + 5, RAIL_B - 5);
    if (intensity > 0.3) {
      ag.addColorStop(0, `rgba(255,200,50,${0.6 + intensity * 0.4})`);
      ag.addColorStop(0.5, `rgba(255,255,100,${0.7 + intensity * 0.3})`);
      ag.addColorStop(1, `rgba(255,200,50,${0.6 + intensity * 0.4})`);
    } else {
      ag.addColorStop(0, "#666"); ag.addColorStop(1, "#555");
    }
    ctx.fillStyle = ag;
    ctx.fillRect(ax - 5, RAIL_T + 5, 10, RAIL_B - RAIL_T - 10);

    // Plasma at contacts
    if (intensity > 0.4) {
      const pa = (intensity - 0.4) * 1.6;
      ctx.fillStyle = `rgba(255,255,200,${pa * 0.4})`;
      ctx.beginPath(); ctx.arc(ax - 5, RAIL_T + 5, 3 + Math.random() * 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ax - 5, RAIL_B - 5, 3 + Math.random() * 3, 0, Math.PI * 2); ctx.fill();
    }

    // Lorentz force arrow
    const vel = armVel(ph, pr);
    if (vel > 2) {
      const fLen = Math.min(vel * 0.7, 55);
      ctx.strokeStyle = "#ff4444"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ax + 10, midY); ctx.lineTo(ax + 10 + fLen, midY); ctx.stroke();
      ctx.fillStyle = "#ff4444";
      ctx.beginPath();
      ctx.moveTo(ax + 10 + fLen, midY - 5);
      ctx.lineTo(ax + 10 + fLen + 10, midY);
      ctx.lineTo(ax + 10 + fLen, midY + 5);
      ctx.fill();
    }
  }

  // HUD
  ctx.fillStyle = "#888";
  ctx.font = "10px 'Share Tech Mono', monospace";
  ctx.textAlign = "right";
  ctx.fillText(`I = ${I.toFixed(1)} kA`, W - 15, 18);
  const vel = armVel(ph, pr);
  ctx.fillText(`v = ${vel.toFixed(1)} m/s`, W - 15, 32);
  const ke = 0.5 * 0.01 * vel * vel;
  ctx.fillText(`KE = ${ke.toFixed(2)} J`, W - 15, 46);
  ctx.textAlign = "left";
  ctx.fillStyle = "#555";
  ctx.fillText("m = 10 g  copper", 15, 18);
  ctx.fillText("L' = 0.5 μH/m", 15, 32);
}

function RailgunVisualizer() {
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
          {playing ? "⟳ RESTART" : "▶ FIRE RAILGUN"}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MINI SVG VISUALIZATIONS
   ══════════════════════════════════════════════ */

function ForceVectorViz() {
  return (
    <div className="mini-viz">
      <svg viewBox="0 0 260 120" className="w-full max-w-[260px]">
        {/* Armature */}
        <rect x="110" y="25" width="12" height="70" rx="2" fill="#888" stroke="#aaa" strokeWidth="1" />
        {/* Rails */}
        <rect x="40" y="22" width="180" height="5" fill="#7a6530" rx="1" />
        <rect x="40" y="93" width="180" height="5" fill="#7a6530" rx="1" />
        {/* Current arrow (down through armature) */}
        <line x1="116" y1="35" x2="116" y2="85" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 2">
          <animate attributeName="stroke-dashoffset" from="6" to="0" dur="1s" repeatCount="indefinite" />
        </line>
        <polygon points="112,82 116,92 120,82" fill="#fbbf24" />
        <text x="96" y="65" fill="#fbbf24" fontSize="9" fontFamily="Share Tech Mono" textAnchor="end">I</text>
        {/* B-field (into page) */}
        <circle cx="90" cy="60" r="8" fill="none" stroke="rgba(100,150,255,0.5)" strokeWidth="1" />
        <line x1="86" y1="56" x2="94" y2="64" stroke="rgba(100,150,255,0.5)" strokeWidth="1" />
        <line x1="94" y1="56" x2="86" y2="64" stroke="rgba(100,150,255,0.5)" strokeWidth="1" />
        <text x="90" y="78" fill="#6496ff" fontSize="8" fontFamily="Share Tech Mono" textAnchor="middle">B</text>
        {/* Force arrow (right) */}
        <line x1="126" y1="60" x2="190" y2="60" stroke="#ff4444" strokeWidth="3" />
        <polygon points="188,55 200,60 188,65" fill="#ff4444" />
        <text x="165" y="52" fill="#ff6666" fontSize="9" fontFamily="Share Tech Mono">F = IL × B</text>
        {/* Labels */}
        <text x="130" y="110" fill="#888" fontSize="7" fontFamily="Share Tech Mono">Lorentz force ⊥ to both I and B</text>
      </svg>
      <span className="mini-viz-label">Lorentz force direction — perpendicular to current and B-field</span>
    </div>
  );
}

function VelocityProfileViz() {
  return (
    <div className="mini-viz">
      <svg viewBox="0 0 260 110" className="w-full max-w-[260px]">
        {/* Axes */}
        <line x1="30" y1="10" x2="30" y2="100" stroke="#555" strokeWidth="1" />
        <line x1="25" y1="95" x2="250" y2="95" stroke="#555" strokeWidth="1" />
        <text x="252" y="98" fill="#666" fontSize="8" fontFamily="Share Tech Mono">x</text>
        <text x="18" y="12" fill="#666" fontSize="8" fontFamily="Share Tech Mono">v</text>
        {/* Velocity curve (square root shape) */}
        <path d="M30,95 Q60,93 90,80 Q120,65 150,50 Q180,38 210,30 Q230,25 245,22" fill="none" stroke="#fbbf24" strokeWidth="2" />
        {/* Grid lines */}
        <line x1="30" y1="60" x2="245" y2="60" stroke="#333" strokeWidth="0.5" strokeDasharray="2 3" />
        <line x1="140" y1="10" x2="140" y2="95" stroke="#333" strokeWidth="0.5" strokeDasharray="2 3" />
        {/* Labels */}
        <text x="245" y="18" fill="#fbbf24" fontSize="8" fontFamily="Share Tech Mono">90 m/s</text>
        <text x="140" y="105" fill="#666" fontSize="7" fontFamily="Share Tech Mono" textAnchor="middle">barrel midpoint</text>
        <text x="32" y="57" fill="#666" fontSize="7" fontFamily="Share Tech Mono">45</text>
      </svg>
      <span className="mini-viz-label">Velocity profile along barrel — v ∝ √x due to constant acceleration</span>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE
   ══════════════════════════════════════════════ */

export default function Railgun() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-red-900/10 via-transparent to-transparent" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <span className="font-mono text-xs text-yellow-600 tracking-widest mb-2 block">MODULE 03 — RECOMMENDED RANK #3</span>
          <h1 className="font-orbitron text-3xl sm:text-4xl md:text-5xl font-black text-yellow-500 text-glow-yellow tracking-wider mb-4">THE RAILGUN</h1>
          <p className="font-rajdhani text-lg text-gray-400 max-w-2xl mx-auto">Lorentz-Force Electromagnetic Accelerator — Direct-Current Rail Drive</p>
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
            Watch current discharge through parallel rails. Current flows down one rail, across the conductive{" "}
            <Term term="armature">armature</Term>, and back along the second rail. The interaction between this current
            and its self-generated magnetic field produces a{" "}
            <Term term="Lorentz force">Lorentz force</Term> that accelerates the armature. The simulation
            pauses at each physics stage to show the governing equation.
          </p>
          <RailgunVisualizer />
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
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">THE LORENTZ FORCE</h4>
              <ForceVectorViz />
              <p className="mt-4">
                The railgun is the most direct application of the{" "}
                <Term term="Lorentz force">Lorentz force</Term>. When a
                current-carrying conductor sits in a magnetic field, it
                experiences a force:
              </p>
              <MathBlock t="\mathbf{F} = I\,\mathbf{L} \times \mathbf{B}" label="LORENTZ FORCE ON A CONDUCTOR" />
              <p>
                The circuit consists of two parallel conducting rails connected
                by a sliding conductive <Term term="armature">armature</Term>.
                Current <M t="I" /> flows from the power supply, down one rail,
                across the armature, and returns along the second rail. This
                current loop generates its own magnetic field <M t="\mathbf{B}" />{" "}
                between the rails. The current in the armature, flowing
                perpendicular to this field, experiences a{" "}
                <Term term="cross product">cross product</Term> force that pushes
                the armature along the rails.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">SELF-GENERATED MAGNETIC FIELD</h4>
              <p>
                The magnetic field between the rails is calculated using the{" "}
                <Term term="Biot-Savart law">Biot-Savart law</Term>. For two
                parallel conductors separated by distance{" "}
                <M t="d" />, each carrying current{" "}
                <M t="I" />, the field at a point between them is:
              </p>
              <MathBlock t="B(r) = \frac{\mu_0\, I}{2\pi}\left(\frac{1}{r} + \frac{1}{d-r}\right)" label="MAGNETIC FIELD BETWEEN RAILS" />
              <p>
                A more practical formulation uses the{" "}
                <Term term="inductance gradient">inductance gradient</Term>{" "}
                <M t="L'" /> (inductance per unit length of the rail pair):
              </p>
              <MathBlock t="F = \tfrac{1}{2}\,L'\,I^{\,2} \qquad L' \approx 0.3\text{–}0.6\;\mu\text{H/m}" label="FORCE FROM INDUCTANCE GRADIENT" />
              <p>
                Force scales with <M t="I^2" /> — doubling current quadruples
                the force. This makes enormous currents the primary design goal.
                Typical values: <M t="L' \approx 0.5\;\mu" />H/m.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">VELOCITY &amp; ENERGY</h4>
              <VelocityProfileViz />
              <p className="mt-4">
                Assuming constant current <M t="I" /> and rail length{" "}
                <M t="L_r" />:
              </p>
              <MathBlock t="v = \sqrt{\frac{L'\, I^{\,2}\, L_r}{m_{\text{arm}}}}" label="EXIT VELOCITY" />
              <p>
                Example: <M t="L'=0.5\;\mu" />H/m,{" "}
                <M t="I=50" /> kA, <M t="L_r=1" /> m,{" "}
                <M t="m=10" /> g:
              </p>
              <MathBlock t="v = \sqrt{\frac{0.5 \times 10^{-6} \times (50{,}000)^2 \times 1}{0.01}} = \sqrt{125{,}000} \approx 354\;\text{m/s}" label="WORKED EXAMPLE" />
              <p>
                Military railguns operate at 1–5 MA over 5–10 m barrels, achieving
                2,000–3,500 m/s (Mach 6–10) and muzzle energies of 10–32 MJ.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">PULSE POWER SYSTEMS</h4>
              <p>
                Enormous current pulses are delivered by{" "}
                <Term term="pulse power">pulse power</Term> systems:
              </p>
              <ul className="list-none space-y-1 mt-3 ml-2 text-sm">
                <li className="flex items-start gap-2"><span className="text-yellow-600 mt-0.5">▸</span> <strong>Energy storage:</strong> Capacitor banks (200–2000 J hobby; MJ military) or <Term term="compulsator">compulsators</Term></li>
                <li className="flex items-start gap-2"><span className="text-yellow-600 mt-0.5">▸</span> <strong>Switching:</strong> Triggered spark gaps, ignitrons, or high-power <Term term="SCR">SCRs</Term></li>
                <li className="flex items-start gap-2"><span className="text-yellow-600 mt-0.5">▸</span> <strong>Pulse shaping:</strong> Inductors and pulse-forming networks for current waveform control</li>
              </ul>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">ARMATURE PHYSICS &amp; RAIL EROSION</h4>
              <p>Three armature types exist:</p>
              <ul className="list-none space-y-2 mt-3 ml-2 text-sm">
                <li className="flex items-start gap-2"><span className="text-yellow-600 mt-0.5">▸</span> <strong>Solid:</strong> Metal block (copper/aluminum). Simple but suffers friction and ohmic heating. Transitions to arcing at high velocity.</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600 mt-0.5">▸</span> <strong>Plasma:</strong> Ionized gas arc. No physical contact — eliminates friction, but causes severe rail erosion.</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600 mt-0.5">▸</span> <strong>Hybrid:</strong> Starts solid, transitions to plasma. Most practical at high performance.</li>
              </ul>
              <p className="mt-3">
                The magnetic pressure on the rails is{" "}
                <M t="P_{\text{mag}} = B^2/(2\mu_0)" />. For{" "}
                <M t="B = 50" /> T,{" "}
                <M t="P \approx 10^9" /> Pa — comparable to the pressure at
                Earth's center. Even at hobby scale, ohmic heating, arc erosion,
                and mechanical stress limit rail lifetime to dozens of shots.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">EMI &amp; SHIELDING</h4>
              <p>
                Rapid current transients produce intense{" "}
                <Term term="electromagnetic interference">electromagnetic
                interference</Term>. The{" "}
                <M t="dI/dt" /> can exceed{" "}
                <M t="10^{10}" /> A/s, producing enormous radiated fields.
                Shielding strategies include{" "}
                <Term term="Faraday cage">Faraday cages</Term> around
                sensitive equipment, coaxial cabling, and physical distance
                (field drops as <M t="1/r^2" />). At hobby scale, keep
                electronics ≥3–5 m from the device.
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

          <div className="bg-red-950/30 rounded-lg p-5 border border-red-800/40 mb-6">
            <h5 className="font-orbitron text-sm text-red-400 tracking-wider mb-3">⚠ CRITICAL SAFETY WARNING</h5>
            <p className="text-sm text-red-200/80 leading-relaxed">
              A railgun, even at hobby scale, involves energy levels and currents
              that are <strong>immediately lethal</strong> if mishandled. A
              capacitor bank storing 500 J at 400 V can deliver fatal cardiac
              arrhythmia. EM forces, noise (&gt;140 dB), and flying fragments
              present additional hazards.{" "}
              <strong>Only undertake under direct supervision of a qualified
              physics instructor or electrical engineer</strong>, with proper
              PPE, safety interlocks, and emergency procedures.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-dark-700/50 rounded-lg p-5 border border-yellow-800/15">
              <h5 className="font-orbitron text-sm text-yellow-500 tracking-wider mb-3">REQUIRED MATERIALS</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Rails:</strong> OFHC copper bar, 6–12 mm thick, 30–100 cm long (×2)</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Housing:</strong> G10 fiberglass or polycarbonate rail support</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Armatures:</strong> Aluminum/copper blocks, ~0.5 mm clearance</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Capacitor bank:</strong> Pulse-rated, 1000–10000 μF at 200–600 V</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Switch:</strong> Triggered spark gap or high-power <Term term="SCR">SCR</Term></li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Wiring:</strong> Heavy-gauge copper busbar (AWG 2–6)</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Charging:</strong> Variable DC supply or ZVS + HV transformer</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <strong>Measurement:</strong> Oscilloscope (100 MHz+), HV probe, Rogowski coil</li>
              </ul>
            </div>
            <div className="bg-dark-700/50 rounded-lg p-5 border border-yellow-800/15">
              <h5 className="font-orbitron text-sm text-yellow-500 tracking-wider mb-3">SAFETY PROTOCOL</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2"><span className="text-red-400">1.</span> <strong>Clear the area.</strong> All personnel ≥3 m from device.</li>
                <li className="flex items-start gap-2"><span className="text-red-400">2.</span> <strong>PPE:</strong> Safety glasses/face shield, hearing protection (≥25 dB NRR), non-conductive gloves.</li>
                <li className="flex items-start gap-2"><span className="text-red-400">3.</span> <strong>Charge slowly.</strong> Monitor voltage. Never exceed ratings.</li>
                <li className="flex items-start gap-2"><span className="text-red-400">4.</span> <strong>Announce.</strong> "FIRING" before each shot.</li>
                <li className="flex items-start gap-2"><span className="text-red-400">5.</span> <strong>Misfire:</strong> Do NOT approach. Use remote dump to discharge.</li>
                <li className="flex items-start gap-2"><span className="text-red-400">6.</span> <strong>Bleed verification:</strong> Confirm 0 V on all capacitors after every session.</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▸</span> Keep a CO₂ or dry-chemical fire extinguisher within reach.</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▸</span> Document every shot: voltage, estimated current, armature type, results.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
      <div className="h-8" />
    </div>
  );
}
