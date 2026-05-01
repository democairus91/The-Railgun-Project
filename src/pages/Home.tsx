import { useState } from "react";
import { Term, M } from "../lib/glossary";

interface ColumnData {
  id: string;
  hash: string;
  title: string;
  rank: number;
  rankColor: string;
  rankBg: string;
  summary: string;
  pros: string[];
  cons: string[];
}

const columns: ColumnData[] = [
  {
    id: "gauss",
    hash: "#gauss",
    title: "Gauss Gun",
    rank: 1,
    rankColor: "text-yellow-900",
    rankBg: "bg-yellow-500",
    summary:
      "A Gauss gun (magnetic linear accelerator) uses a chain of permanent magnets and ferromagnetic spheres. A gently-nudged starter ball triggers a cascade of magnetic collisions, each transferring and amplifying kinetic energy through successive stages. Beautifully simple — it requires no external power during operation.",
    pros: [
      "No external power supply — runs on stored magnetic potential energy",
      "Extremely simple to construct: neodymium magnets, steel balls, and a non-magnetic track",
      "Inherently safe — no high voltages, capacitors, or electrical shock risk",
      "Excellent pedagogical tool for energy conservation and momentum transfer",
      "Virtually silent operation with no electromagnetic interference",
    ],
    cons: [
      "Lowest muzzle velocity — severely limited by permanent magnet strength",
      "Not scalable to high-energy regimes; diminishing returns with more stages",
      "Projectile must be ferromagnetic, limiting material choices",
      "Difficult to precisely control or modulate launch velocity",
    ],
  },
  {
    id: "coilgun",
    hash: "#coilgun",
    title: "Coilgun",
    rank: 2,
    rankColor: "text-gray-200",
    rankBg: "bg-gray-500",
    summary:
      "A coilgun employs a series of electromagnetic coils wound along a barrel, each energized in precise sequence as a ferromagnetic projectile passes through. By switching coils on and off at calculated timings, the projectile is pulled forward with increasing force — a balance between complexity and capability.",
    pros: [
      "Adjustable launch velocity through coil timing and capacitor charge control",
      "Multi-stage scalable design — more coils yield higher velocities",
      "Moderate component cost: enamel wire, capacitors, and switching electronics",
      "Barrel contains projectile throughout — inherently safer than open-rail designs",
      "Teaches electromagnetic induction, circuit design, and microcontroller programming",
    ],
    cons: [
      "Requires precision timing circuitry — poorly timed coils decelerate the projectile",
      "Ferromagnetic saturation limits velocity at high field strengths",
      "Energy efficiency typically 1–5% due to resistive and magnetic losses",
      "Demands oscilloscope and measurement tools for proper tuning",
    ],
  },
  {
    id: "railgun",
    hash: "#railgun",
    title: "Railgun",
    rank: 3,
    rankColor: "text-yellow-800",
    rankBg: "bg-yellow-800",
    summary:
      "A railgun propels a conductive armature along two parallel conducting rails by passing massive current — tens of thousands of amps — through the circuit. The Lorentz force from the current interacting with its self-generated magnetic field produces extreme accelerations — the same principle being developed for military applications.",
    pros: [
      "Highest theoretical and practical muzzle velocity of the three designs",
      "No ferromagnetic requirement — any conductive material works as the armature",
      "Direct electromagnetic force — no intermediate magnetic coupling losses",
      "Scalable to extreme energy regimes with sufficient power supply",
      "Demonstrates Lorentz force physics in its purest form",
    ],
    cons: [
      "Extremely dangerous — lethal energy levels and currents exceeding 10 kA",
      "Severe rail erosion from arcing, friction, and resistive heating",
      "Demands specialized high-current switching (triggered spark gaps, SCRs)",
      "Significant electromagnetic interference requiring shielding",
      "Highest cost and greatest technical complexity by a wide margin",
    ],
  },
];

export default function Home() {
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div className="absolute inset-0 bg-gradient-to-b from-yellow-900/10 via-transparent to-transparent" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px flex-1 max-w-24 bg-gradient-to-r from-transparent to-yellow-600/50" />
            <div className="w-2 h-2 rotate-45 border border-yellow-500/60" />
            <div className="h-px flex-1 max-w-24 bg-gradient-to-l from-transparent to-yellow-600/50" />
          </div>
          <h1 className="font-orbitron text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-yellow-500 text-glow-yellow-strong tracking-wider mb-4">
            THE RAILGUN
          </h1>
          <h2 className="font-orbitron text-2xl sm:text-3xl md:text-4xl font-bold text-white/90 tracking-[0.3em] mb-6">
            PROJECT
          </h2>
          <div className="flex items-center justify-center gap-4 mb-10">
            <div className="h-px flex-1 max-w-32 bg-gradient-to-r from-transparent to-yellow-600/50" />
            <div className="w-1.5 h-1.5 rotate-45 bg-yellow-500/60" />
            <div className="h-px flex-1 max-w-32 bg-gradient-to-l from-transparent to-yellow-600/50" />
          </div>
          <p className="font-rajdhani text-lg sm:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            A collaborative exploration into{" "}
            <span className="text-yellow-400 font-semibold">
              electromagnetic kinetic acceleration
            </span>{" "}
            — the science of using electromagnetic forces to propel projectiles
            to extreme velocities. We investigate three fundamental approaches
            to building an electromagnetic cannon.
          </p>
        </div>
      </section>

      <div className="section-divider max-w-4xl mx-auto" />

      {/* General Principles */}
      <section className="py-16 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-1 h-8 bg-yellow-600" />
            <h3 className="font-orbitron text-xl sm:text-2xl text-yellow-500 tracking-wide">
              GENERAL PRINCIPLES
            </h3>
          </div>
          <div className="space-y-5 text-gray-300 text-base sm:text-lg leading-relaxed">
            <p>
              At its core, every electromagnetic accelerator converts{" "}
              <span className="text-yellow-400">
                electromagnetic energy into kinetic energy
              </span>
              . The unifying principle is the{" "}
              <Term term="Lorentz force">Lorentz force law</Term>: a charged
              particle or current-carrying conductor in a magnetic field
              experiences a force:{" "}
              <M t="\mathbf{F} = q(\mathbf{E} + \mathbf{v} \times \mathbf{B})" />
              . Whether through permanent magnets pulling{" "}
              <Term term="ferromagnetic">ferromagnetic</Term> projectiles, timed coils
              inducing magnetic attraction, or direct current-driven rail
              systems, all three designs harness this fundamental interaction
              between electricity and magnetism.
            </p>
            <p>
              The key distinction lies in{" "}
              <span className="text-yellow-400">
                how the electromagnetic field is generated and applied
              </span>
              . Gauss guns rely on the static fields of{" "}
              <Term term="neodymium magnet">neodymium magnets</Term> — no
              external power needed, but limited by material properties.
              Coilguns generate fields dynamically through{" "}
              <Term term="electromagnetic induction">electromagnetic induction</Term>{" "}
              in wound coils, requiring timing circuitry but offering
              controllability. Railguns force massive currents directly through
              the <Term term="armature">armature</Term> and along conducting
              rails, producing the strongest forces but at extreme engineering
              cost.
            </p>
            <p>
              In all cases, the projectile's final{" "}
              <Term term="kinetic energy">kinetic energy</Term>{" "}
              <M t="KE = \tfrac{1}{2}mv^2" /> is bounded by the
              electromagnetic energy the system can deliver. This makes energy
              density, switching speed, and magnetic coupling efficiency the
              critical design parameters for any electromagnetic accelerator.
            </p>
          </div>
        </div>
      </section>

      <div className="section-divider max-w-4xl mx-auto" />

      {/* Three Columns */}
      <section className="py-16 sm:py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h3 className="font-orbitron text-xl sm:text-2xl text-yellow-500 tracking-wide mb-3">
              THREE APPROACHES
            </h3>
            <p className="font-rajdhani text-gray-400 text-base max-w-2xl mx-auto">
              Ranked by suitability for a limited-scale experimental laboratory.
              Hover to compare.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {columns.map((col) => {
              const isHovered = hoveredCard === col.id;
              return (
                <a
                  key={col.id}
                  href={col.hash}
                  className="block"
                  onMouseEnter={() => setHoveredCard(col.id)}
                  onMouseLeave={() => setHoveredCard(null)}
                >
                  <div
                    className={`card-em rounded-lg bg-dark-800/80 backdrop-blur-sm p-6 relative overflow-hidden cursor-pointer h-full transition-all duration-500 ${
                      isHovered ? "glow-yellow" : ""
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <span className={`rank-badge ${col.rankBg} ${col.rankColor}`}>
                        #{col.rank}
                      </span>
                      <span className="font-mono text-xs text-gray-500">REC. RANK</span>
                    </div>
                    <h4 className="font-orbitron text-lg font-bold text-yellow-500 mb-3 tracking-wide">
                      {col.title.toUpperCase()}
                    </h4>
                    <p className="font-rajdhani text-gray-400 text-sm leading-relaxed mb-4">
                      {col.summary}
                    </p>
                    <div
                      className={`transition-all duration-400 overflow-hidden ${
                        isHovered ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="border-t border-yellow-800/30 pt-4 mt-2">
                        <h5 className="font-rajdhani font-bold text-yellow-400 text-sm tracking-wider mb-2 flex items-center gap-2">
                          <span className="text-green-400">▲</span> ADVANTAGES
                        </h5>
                        <ul className="space-y-1 mb-4">
                          {col.pros.map((pro, i) => (
                            <li key={i} className="font-rajdhani text-xs text-gray-300 flex items-start gap-2">
                              <span className="text-yellow-600 mt-0.5">›</span>
                              {pro}
                            </li>
                          ))}
                        </ul>
                        <h5 className="font-rajdhani font-bold text-yellow-400 text-sm tracking-wider mb-2 flex items-center gap-2">
                          <span className="text-red-400">▼</span> LIMITATIONS
                        </h5>
                        <ul className="space-y-1 mb-4">
                          {col.cons.map((con, i) => (
                            <li key={i} className="font-rajdhani text-xs text-gray-300 flex items-start gap-2">
                              <span className="text-red-500/60 mt-0.5">›</span>
                              {con}
                            </li>
                          ))}
                        </ul>
                        <div className="text-center pt-2">
                          <span className="font-orbitron text-xs text-yellow-500 tracking-widest animate-pulse">
                            CLICK TO LEARN MORE →
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="absolute top-0 right-0 w-16 h-16">
                      <div className="absolute top-0 right-0 w-px h-8 bg-yellow-600/30" />
                      <div className="absolute top-0 right-0 h-px w-8 bg-yellow-600/30" />
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </section>
      <div className="h-8" />
    </div>
  );
}
