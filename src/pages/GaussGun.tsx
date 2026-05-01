import { useEffect, useRef, useState, useCallback } from "react";
import { Term, M, MathBlock, lerp } from "../lib/glossary";

/* ══════════════════════════════════════════════
   GAUSS GUN — STEP-THROUGH VISUALIZER
   ══════════════════════════════════════════════ */

const PHASES = [
  { dur: 1500, eq: null },          // 0: ready
  { dur: 2500, eq: null },          // 1: approach mag 1
  { dur: 2800, eq: { t: "v_1 = \\sqrt{v_0^{\\,2} + \\dfrac{2\\,\\Delta U_{\\text{mag}}}{m}}", l: "COLLISION · STAGE 1" } },
  { dur: 2000, eq: null },          // 3: approach mag 2
  { dur: 2800, eq: { t: "v_2 = \\sqrt{v_1^{\\,2} + \\dfrac{2\\,\\Delta U_{\\text{mag}}}{m}}", l: "COLLISION · STAGE 2" } },
  { dur: 1500, eq: null },          // 5: approach mag 3
  { dur: 2800, eq: { t: "v_3 = \\sqrt{v_2^{\\,2} + \\dfrac{2\\,\\Delta U_{\\text{mag}}}{m}}", l: "COLLISION · STAGE 3" } },
  { dur: 2000, eq: null },          // 7: exit
  { dur: 3000, eq: { t: "v_{\\text{final}} = 6.5\\;\\text{m/s}\\quad KE = 0.21\\;\\text{J}", l: "RESULT" } },
];
const TOTAL_DUR = PHASES.reduce((s, p) => s + p.dur, 0);

const MAG_X = [180, 340, 500];
const MAG_W = 22, MAG_H = 30, BALL_R = 10, TRACK_Y = 95;

function projPos(ph: number, pr: number): number | null {
  const ei = (t: number) => t * t;
  const eo = (t: number) => 1 - (1 - t) * (1 - t);
  switch (ph) {
    case 0: return 50;
    case 1: return lerp(50, 159, ei(pr));
    case 2: return 159;
    case 3: return lerp(225, 319, ei(pr));
    case 4: return 319;
    case 5: return lerp(385, 479, ei(pr));
    case 6: return 479;
    case 7: return lerp(545, 720, eo(pr));
    case 8: return 720;
    default: return null;
  }
}

function projVel(ph: number, pr: number): number {
  switch (ph) {
    case 0: return 0.5;
    case 1: return lerp(0.5, 2.0, pr);
    case 2: return 2.8;
    case 3: return lerp(2.8, 4.2, pr);
    case 4: return 4.8;
    case 5: return lerp(4.8, 5.8, pr);
    case 6: return 6.5;
    case 7: case 8: return 6.5;
    default: return 0;
  }
}

function drawScene(ctx: CanvasRenderingContext2D, W: number, H: number, ph: number, pr: number) {
  ctx.fillStyle = "#0d0d0d";
  ctx.fillRect(0, 0, W, H);

  // Track
  ctx.strokeStyle = "#333";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(15, TRACK_Y + BALL_R + 3);
  ctx.lineTo(W - 15, TRACK_Y + BALL_R + 3);
  ctx.stroke();

  // Magnets + stationary balls
  MAG_X.forEach((mx, i) => {
    const triggered = ph >= 2 + i * 2;
    const colliding = ph === 2 + i * 2;

    // Magnet body
    const g = ctx.createLinearGradient(mx - MAG_W / 2, TRACK_Y - MAG_H / 2, mx + MAG_W / 2, TRACK_Y + MAG_H / 2);
    if (triggered) { g.addColorStop(0, "#f9a825"); g.addColorStop(1, "#f57f17"); }
    else { g.addColorStop(0, "#444"); g.addColorStop(1, "#3a3a3a"); }
    ctx.fillStyle = g;
    ctx.fillRect(mx - MAG_W / 2, TRACK_Y - MAG_H / 2, MAG_W, MAG_H);

    // Flash
    if (colliding) {
      const fi = Math.sin(pr * Math.PI);
      const fg = ctx.createRadialGradient(mx, TRACK_Y, 4, mx, TRACK_Y, 45);
      fg.addColorStop(0, `rgba(255,255,200,${fi * 0.7})`);
      fg.addColorStop(1, "transparent");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(mx, TRACK_Y, 45, 0, Math.PI * 2);
      ctx.fill();
    }

    // N / S
    ctx.fillStyle = triggered ? "#000" : "#888";
    ctx.font = "bold 8px monospace";
    ctx.textAlign = "center";
    ctx.fillText("N", mx - 3, TRACK_Y + 3);
    ctx.fillText("S", mx + 5, TRACK_Y + 3);

    // Balls after magnet (2 per magnet)
    for (let b = 0; b < 2; b++) {
      const bx = mx + MAG_W / 2 + BALL_R + 3 + b * (BALL_R * 2 + 3);
      const launched = b === 1 && ph > 2 + i * 2;
      if (!launched) {
        const bg = ctx.createRadialGradient(bx - 2, TRACK_Y - 2, 1, bx, TRACK_Y, BALL_R);
        bg.addColorStop(0, "#aaa"); bg.addColorStop(1, "#555");
        ctx.fillStyle = bg;
        ctx.beginPath(); ctx.arc(bx, TRACK_Y, BALL_R, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#666"; ctx.lineWidth = 1; ctx.stroke();
      }
    }

    // Stage label
    ctx.fillStyle = triggered ? "#fdd835" : "#444";
    ctx.font = "9px 'Share Tech Mono', monospace";
    ctx.textAlign = "center";
    ctx.fillText(`STAGE ${i + 1}`, mx, TRACK_Y - MAG_H / 2 - 8);
  });

  // Projectile
  const px = projPos(ph, pr);
  const pv = projVel(ph, pr);
  if (px !== null && px < W + 20) {
    const pg = ctx.createRadialGradient(px - 2, TRACK_Y - 2, 1, px, TRACK_Y, BALL_R);
    pg.addColorStop(0, "#ffee58"); pg.addColorStop(1, "#f9a825");
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.arc(px, TRACK_Y, BALL_R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fdd835"; ctx.lineWidth = 1.5; ctx.stroke();

    if (pv > 1) {
      const aLen = Math.min(pv * 8, 80);
      ctx.strokeStyle = "#fdd835"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(px + BALL_R + 4, TRACK_Y); ctx.lineTo(px + BALL_R + 4 + aLen, TRACK_Y); ctx.stroke();
      ctx.fillStyle = "#fdd835";
      ctx.beginPath();
      ctx.moveTo(px + BALL_R + 4 + aLen, TRACK_Y - 4);
      ctx.lineTo(px + BALL_R + 4 + aLen + 8, TRACK_Y);
      ctx.lineTo(px + BALL_R + 4 + aLen, TRACK_Y + 4);
      ctx.fill();
    }
  }

  // HUD
  ctx.fillStyle = "#888";
  ctx.font = "10px 'Share Tech Mono', monospace";
  ctx.textAlign = "right";
  ctx.fillText(`v = ${pv.toFixed(1)} m/s`, W - 15, 20);
  const ke = 0.5 * 0.01 * pv * pv;
  ctx.fillText(`KE = ${ke.toFixed(4)} J`, W - 15, 34);
  ctx.textAlign = "left";
  ctx.fillStyle = "#555";
  ctx.fillText("m = 10 g", 15, 20);
  ctx.fillText("Ball: steel", 15, 34);
}

function GaussVisualizer() {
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
          {playing ? "⟳ RESTART" : "▶ PLAY SIMULATION"}
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════
   MINI SVG VISUALIZATIONS
   ══════════════════════════════════════════════ */

function PotentialWellViz() {
  return (
    <div className="mini-viz">
      <svg viewBox="0 0 280 120" className="w-full max-w-[280px]">
        {/* Axes */}
        <line x1="30" y1="10" x2="30" y2="110" stroke="#555" strokeWidth="1" />
        <line x1="15" y1="90" x2="265" y2="90" stroke="#555" strokeWidth="1" />
        <text x="268" y="93" fill="#666" fontSize="8" fontFamily="Share Tech Mono">x</text>
        <text x="18" y="12" fill="#666" fontSize="8" fontFamily="Share Tech Mono">U</text>
        {/* Potential well curve */}
        <path d="M40,60 Q70,60 90,85 Q110,108 140,108 Q170,108 190,85 Q210,60 240,60" fill="none" stroke="#fbbf24" strokeWidth="2" opacity="0.7" />
        <path d="M40,60 Q70,60 90,85 Q110,108 140,108 Q170,108 190,85 Q210,60 240,60" fill="none" stroke="#fbbf24" strokeWidth="6" opacity="0.1" />
        {/* Ball in well */}
        <circle cx="100" cy="96" r="8" fill="#f9a825" stroke="#fdd835" strokeWidth="1">
          <animate attributeName="cx" values="80;140;80" dur="3s" repeatCount="indefinite" />
          <animate attributeName="cy" values="78;100;78" dur="3s" repeatCount="indefinite" />
        </circle>
        {/* Arrow */}
        <line x1="100" y1="65" x2="130" y2="80" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="3 2" opacity="0.6">
          <animate attributeName="x1" values="80;140;80" dur="3s" repeatCount="indefinite" />
          <animate attributeName="y1" values="68;60;68" dur="3s" repeatCount="indefinite" />
        </line>
        <text x="140" y="40" fill="#fbbf24" fontSize="9" fontFamily="Share Tech Mono" opacity="0.6">U = −μ · B</text>
        <text x="140" y="52" fill="#888" fontSize="7" fontFamily="Share Tech Mono">potential energy well</text>
      </svg>
      <span className="mini-viz-label">Magnetic potential energy well — ball rolls into minimum</span>
    </div>
  );
}

function CollisionChainViz() {
  return (
    <div className="mini-viz">
      <svg viewBox="0 0 300 90" className="w-full max-w-[300px]">
        <text x="150" y="14" textAnchor="middle" fill="#888" fontSize="8" fontFamily="Share Tech Mono">Newton's Cradle — Momentum Transfer</text>
        {/* Incoming ball */}
        <circle r="10" fill="#f9a825" stroke="#fdd835" strokeWidth="1.5">
          <animate attributeName="cx" values="30;120" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="cy" values="50;50" dur="1.5s" repeatCount="indefinite" />
        </circle>
        {/* Velocity arrow on incoming */}
        <line x1="42" y1="38" x2="70" y2="38" stroke="#fdd835" strokeWidth="1.5" opacity="0.8">
          <animate attributeName="x1" values="42;132" dur="1.5s" repeatCount="indefinite" />
          <animate attributeName="x2" values="70;160" dur="1.5s" repeatCount="indefinite" />
        </line>
        {/* Stationary chain */}
        <rect x="120" y="35" width="20" height="30" rx="2" fill="#666" stroke="#888" strokeWidth="1" />
        <text x="130" y="54" textAnchor="middle" fill="#aaa" fontSize="7" fontWeight="bold">N</text>
        <circle cx="148" cy="50" r="10" fill="#888" stroke="#aaa" strokeWidth="1" />
        <circle cx="170" cy="50" r="10" fill="#888" stroke="#aaa" strokeWidth="1" />
        {/* Ejected ball */}
        <circle r="10" fill="#f9a825" stroke="#fdd835" strokeWidth="1.5" opacity="0">
          <animate attributeName="cx" values="170;270" dur="1.5s" begin="0.75s" repeatCount="indefinite" />
          <animate attributeName="cy" values="50;50" dur="1.5s" begin="0.75s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1" dur="0.01s" begin="0.75s" repeatCount="indefinite" />
        </circle>
        {/* Labels */}
        <text x="55" y="78" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="Share Tech Mono">v₀</text>
        <text x="240" y="78" textAnchor="middle" fill="#fbbf24" fontSize="8" fontFamily="Share Tech Mono">v₁ &gt; v₀</text>
      </svg>
      <span className="mini-viz-label">Elastic collision chain — momentum transfers through magnet</span>
    </div>
  );
}

/* ══════════════════════════════════════════════
   PAGE
   ══════════════════════════════════════════════ */

export default function GaussGun() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden py-16 sm:py-20">
        <div className="absolute inset-0 bg-gradient-to-b from-green-900/10 via-transparent to-transparent" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <span className="font-mono text-xs text-yellow-600 tracking-widest mb-2 block">MODULE 01 — RECOMMENDED RANK #1</span>
          <h1 className="font-orbitron text-3xl sm:text-4xl md:text-5xl font-black text-yellow-500 text-glow-yellow tracking-wider mb-4">THE GAUSS GUN</h1>
          <p className="font-rajdhani text-lg text-gray-400 max-w-2xl mx-auto">Magnetic Linear Accelerator — Permanent Magnet Cascade</p>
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
            Watch a steel ball cascade through three magnetic stages. The simulation slows at each collision to show the energy transfer equation. Velocity and kinetic energy are displayed in real time.
          </p>
          <GaussVisualizer />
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
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">MECHANISM OVERVIEW</h4>
              <p>
                A Gauss gun exploits the{" "}
                <Term term="magnetic potential energy">magnetic potential energy</Term>{" "}
                stored in the fields of{" "}
                <Term term="neodymium magnet">permanent magnets</Term>. A single{" "}
                <Term term="ferromagnetic">ferromagnetic</Term> sphere, given a slight nudge
                toward the first magnet, is attracted with increasing force. Upon impact,{" "}
                <Term term="Newton's cradle">Newton's cradle</Term>-like{" "}
                <Term term="momentum">momentum</Term> transfer propels the rearmost sphere on
                the far side forward — but with significantly more{" "}
                <Term term="kinetic energy">kinetic energy</Term> than the original ball
                carried, because it also gained energy from the magnetic potential field as it
                "fell" into the magnet's attractive well.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">MAGNETIC POTENTIAL ENERGY</h4>
              <PotentialWellViz />
              <p className="mt-4">
                The energy stored in the interaction between a permanent magnet and a{" "}
                <Term term="ferromagnetic">ferromagnetic</Term> body is:
              </p>
              <MathBlock t="U = -\boldsymbol{\mu} \cdot \mathbf{B} = -\mu B \cos\theta" label="MAGNETIC POTENTIAL ENERGY" />
              <p>
                where <M t="\boldsymbol{\mu}" /> is the{" "}
                <Term term="magnetic dipole moment">magnetic dipole moment</Term> of the
                induced magnetization in the steel ball, <M t="\mathbf{B}" /> is the field
                strength at the ball's location, and <M t="\theta" /> is the angle between the
                two vectors. As the ball approaches the magnet,{" "}
                <M t="\theta \to 0" /> and <M t="B" /> increases, so{" "}
                <M t="U" /> becomes increasingly negative — the ball "falls" into a potential
                energy well, converting that potential into kinetic energy.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">MOMENTUM &amp; ENERGY TRANSFER</h4>
              <CollisionChainViz />
              <p className="mt-4">
                When the approaching ball strikes the magnet, the collision is approximately{" "}
                <Term term="elastic collision">elastic</Term>. Through the chain of touching
                spheres behind the magnet, momentum is transferred via compression waves in the
                steel. The last ball is ejected with approximately the same velocity as the
                incoming ball — but it begins already deep within the potential energy well of
                the <em>next</em> magnet stage, gaining additional kinetic energy:
              </p>
              <MathBlock t="\tfrac{1}{2}m v_{\text{out}}^2 = \tfrac{1}{2}m v_{\text{in}}^2 + \Delta U_{\text{mag}}" label="ENERGY AT EACH STAGE" />
              <p>
                Each stage theoretically multiplies the velocity by a factor related to the
                ratio of magnetic potential energy to current kinetic energy. In practice,
                velocity gains of roughly <M t="\sqrt{2}" /> per stage are typical for
                well-tuned designs using N52 neodymium magnets.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">SCALING LIMITATIONS</h4>
              <p>
                The Gauss gun is fundamentally limited by the maximum field strength of
                permanent magnets. NdFeB magnets achieve surface fields of approximately
                0.5–1.4 T. The force on a <Term term="ferromagnetic">ferromagnetic</Term> sphere scales as:
              </p>
              <MathBlock t="F \propto \nabla(B^2) \cdot V_{\text{sphere}} \cdot \chi" label="FORCE ON FERROMAGNETIC SPHERE" />
              <p>
                where <M t="\chi" /> is the{" "}
                <Term term="magnetic susceptibility">magnetic susceptibility</Term> and{" "}
                <M t="V_{\text{sphere}}" /> is the ball volume. Since{" "}
                <M t="B" /> is capped by permanent magnet technology, there is a hard ceiling
                on achievable muzzle velocity regardless of the number of stages. Practical
                Gauss guns typically achieve 1–5 m/s.
              </p>
            </div>

            <div>
              <h4 className="font-orbitron text-sm text-yellow-600 tracking-wider mb-3">BALLISTIC TRAJECTORY</h4>
              <p>
                Once launched, the projectile follows standard Newtonian ballistics. For the
                low velocities typical of Gauss guns, drag is negligible over short ranges and
                the trajectory is well-approximated by simple parabolic motion:
              </p>
              <MathBlock t="m\frac{dv_x}{dt} = -\tfrac{1}{2}\rho\, C_d\, A\, v_x |v| \qquad m\frac{dv_y}{dt} = -mg - \tfrac{1}{2}\rho\, C_d\, A\, v_y |v|" label="EQUATIONS OF MOTION WITH DRAG" />
              <p>
                where <M t="\rho" /> is air density (~1.225 kg/m³),{" "}
                <M t="C_d" /> is the{" "}
                <Term term="drag coefficient">drag coefficient</Term> (~0.47 for a sphere),
                and <M t="g" /> is gravitational acceleration.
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
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> <Term term="neodymium magnet">Neodymium magnets</Term>, N52 grade, cylindrical (10 mm dia × 10 mm)</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> Chrome steel ball bearings, matching diameter (×6–9)</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> Non-magnetic track: aluminum channel or 3D-printed rail</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">▪</span> Adhesive tape or clamps for magnet positioning</li>
              </ul>
            </div>
            <div className="bg-dark-700/50 rounded-lg p-5 border border-yellow-800/15">
              <h5 className="font-orbitron text-sm text-yellow-500 tracking-wider mb-3">ASSEMBLY STEPS</h5>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2"><span className="text-yellow-600">1.</span> Secure track on a flat, level surface</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">2.</span> Fix first magnet, N/S poles aligned with track axis</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">3.</span> Place 2 steel balls touching the magnet's forward face</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">4.</span> Repeat for each stage, spacing 10–15 cm apart</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">5.</span> Place 1 starter ball 5 cm before the first magnet</li>
                <li className="flex items-start gap-2"><span className="text-yellow-600">6.</span> Gently nudge the starter ball forward</li>
              </ul>
            </div>
          </div>
          <div className="bg-dark-700/50 rounded-lg p-5 border border-yellow-800/15 mt-6">
            <h5 className="font-orbitron text-sm text-yellow-500 tracking-wider mb-3">SAFETY &amp; PRACTICAL NOTES</h5>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2"><span className="text-yellow-600">⚠</span> <strong>Neodymium magnets are extremely powerful.</strong> Fingers can be pinched — keep clear of the gap between magnets and approaching balls.</li>
              <li className="flex items-start gap-2"><span className="text-yellow-600">⚠</span> Keep magnets ≥30 cm from electronics, credit cards, and pacemakers.</li>
              <li className="flex items-start gap-2"><span className="text-yellow-600">⚠</span> Neodymium magnets are brittle. If they slam together they can shatter — wear eye protection.</li>
              <li className="flex items-start gap-2"><span className="text-yellow-600">▸</span> Use a foam block or sand container as a backstop to catch the projectile.</li>
            </ul>
          </div>
        </div>
      </section>
      <div className="h-8" />
    </div>
  );
}
