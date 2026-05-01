import { useState, useRef, useEffect } from "react";
import katex from "katex";

/* ── KaTeX Math Component ── */
export function M({ t, block }: { t: string; block?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (ref.current) {
      // Clear the element before rendering to prevent duplication in Strict Mode
      ref.current.innerHTML = "";
      katex.render(t, ref.current, {
        throwOnError: false,
        displayMode: !!block,
      });
    }
  }, [t, block]);
  return <span ref={ref} className={block ? "math-block" : "math-inline"} />;
}

export function MathBlock({ t, label }: { t: string; label?: string }) {
  return (
    <div className="math-block">
      {label && (
        <div className="font-orbitron text-[0.6rem] text-yellow-700 tracking-[0.15em] mb-1 uppercase">
          {label}
        </div>
      )}
      <M t={t} />
    </div>
  );
}

/* ── Glossary ── */
export const glossary: Record<string, { def: string; formula?: string }> = {
  "Lorentz force": {
    def: "The combined electric and magnetic force on a charged particle or current-carrying conductor. The fundamental force mechanism in all electromagnetic accelerators.",
    formula: "\\mathbf{F} = q(\\mathbf{E} + \\mathbf{v} \\times \\mathbf{B})",
  },
  ferromagnetic: {
    def: "Materials (iron, nickel, cobalt, and their alloys) that can become permanently magnetized. They have high magnetic susceptibility and are strongly attracted to magnets.",
  },
  "magnetic susceptibility": {
    def: "A dimensionless quantity χ measuring how strongly a material becomes magnetized in response to an external magnetic field.",
    formula: "\\chi = M / H",
  },
  inductance: {
    def: "The property of an electrical conductor or coil quantifying how much magnetic flux it generates per unit of current. Higher inductance means more energy stored in the magnetic field.",
    formula: "L = N\\Phi / I",
  },
  capacitance: {
    def: "The ability of a component to store electric charge per unit voltage. Capacitors are the primary energy storage element in coilguns and railguns.",
    formula: "C = Q / V",
  },
  "electromagnetic induction": {
    def: "The process by which a changing magnetic field induces an electromotive force (EMF) in a conductor — the operating principle behind coilguns.",
    formula: "\\mathcal{E} = -\\frac{d\\Phi_B}{dt}",
  },
  solenoid: {
    def: "A cylindrical coil of wire that produces a nearly uniform magnetic field inside when current flows. The fundamental building block of a coilgun barrel.",
  },
  "Ampère's law": {
    def: "Relates the integrated magnetic field around a closed loop to the electric current passing through the loop.",
    formula: "\\oint \\mathbf{B} \\cdot d\\mathbf{l} = \\mu_0 I_{\\text{enc}}",
  },
  "Biot-Savart law": {
    def: "Calculates the magnetic field produced at any point by a steady current element. Essential for computing the field geometry in railgun design.",
    formula: "d\\mathbf{B} = \\frac{\\mu_0}{4\\pi} \\frac{I \\, d\\mathbf{l} \\times \\hat{\\mathbf{r}}}{r^2}",
  },
  "magnetic saturation": {
    def: "The maximum magnetization a ferromagnetic material can achieve. Beyond this point, increasing the external field produces no further magnetization. For iron, B_sat ≈ 2.1 T.",
  },
  "ohmic heating": {
    def: "Resistive heating (Joule heating) produced when current flows through a conductor: P = I²R. A major source of energy loss in all electromagnetic accelerators.",
  },
  "eddy currents": {
    def: "Circulating currents induced in a conducting material by a changing magnetic field. By Lenz's law they oppose the field change and dissipate energy as heat.",
  },
  "magnetic hysteresis": {
    def: "The lag between changes in applied magnetizing force and the resulting magnetization. The area of the hysteresis loop represents energy lost per magnetization cycle.",
  },
  "suck-back": {
    def: "In a coilgun, the deceleration that occurs when a coil remains energized after the projectile passes its center point. The reversed force pulls the projectile backward, reducing efficiency.",
  },
  armature: {
    def: "The moving conductive element in a railgun that bridges the two rails, completing the circuit. Can be a solid metal block, a plasma arc, or a hybrid of both.",
  },
  "magnetic flux": {
    def: "A measure of the total magnetic field passing through a given surface area.",
    formula: "\\Phi_B = \\int \\mathbf{B} \\cdot d\\mathbf{A}",
  },
  "kinetic energy": {
    def: "The energy an object possesses by virtue of its motion.",
    formula: "KE = \\tfrac{1}{2}mv^2",
  },
  momentum: {
    def: "The product of mass and velocity. In any closed system, total momentum is conserved.",
    formula: "\\mathbf{p} = m\\mathbf{v}",
  },
  "elastic collision": {
    def: "A collision in which both total momentum and total kinetic energy are conserved. Hard steel ball collisions are approximately elastic.",
  },
  "drag coefficient": {
    def: "A dimensionless number quantifying aerodynamic drag. For a sphere, C_d ≈ 0.47; for a streamlined body, C_d can be below 0.05.",
  },
  "permeability of free space": {
    def: "The fundamental constant μ₀ relating magnetic field strength to current in vacuum.",
    formula: "\\mu_0 = 4\\pi \\times 10^{-7}\\;\\text{T·m/A}",
  },
  "flux density": {
    def: "The magnetic field B measured in Tesla. Represents the density of magnetic field lines per unit area.",
  },
  "RLC circuit": {
    def: "An electrical circuit with a resistor (R), inductor (L), and capacitor (C). Capacitor discharge through a coilgun coil follows RLC transient behavior, producing a damped sinusoidal current.",
  },
  MOSFET: {
    def: "Metal-Oxide-Semiconductor Field-Effect Transistor. A voltage-controlled switching device used for fast switching of coilgun coils.",
  },
  SCR: {
    def: "Silicon-Controlled Rectifier (thyristor). Can switch very large currents. Once triggered, it stays conducting until current drops to zero — making it unsuitable for coil timing but ideal for railgun switching.",
  },
  "flyback diode": {
    def: "A diode placed across an inductive load to provide a path for inductive current when the switch opens, preventing damaging voltage spikes from L·dI/dt.",
  },
  "inductance gradient": {
    def: "The rate of change of circuit inductance with armature position in a railgun (L′ = dL/dx). Determines how much force is produced per ampere squared.",
    formula: "L' = dL/dx",
  },
  "Faraday cage": {
    def: "An enclosure of conductive material that blocks external electric fields by redistributing charge on its surface. Used to shield sensitive electronics from railgun EMI.",
  },
  "electromagnetic interference": {
    def: "Electrical disturbance from external sources that degrades circuit performance. Railguns produce extreme EMI due to dI/dt values exceeding 10¹⁰ A/s.",
  },
  photointerrupter: {
    def: "An optical sensor that detects when an object breaks a light beam between an IR LED and a phototransistor. Used for projectile position detection in coilguns.",
  },
  "magnetic potential energy": {
    def: "Energy stored in the interaction between a magnetic dipole and an external magnetic field.",
    formula: "U = -\\boldsymbol{\\mu} \\cdot \\mathbf{B}",
  },
  "neodymium magnet": {
    def: "The strongest permanent magnet commercially available, made from Nd₂Fe₁₄B. N52 grade has a maximum energy product of 52 MGOe and surface fields up to ~1.4 T.",
  },
  "Newton's cradle": {
    def: "A device demonstrating conservation of momentum and energy through colliding spheres. The Gauss gun's cascade operates on the same principle of sequential momentum transfer.",
  },
  "magnetic dipole moment": {
    def: "A vector quantity that characterizes the overall magnetic strength and orientation of a current loop or magnetized object.",
    formula: "\\boldsymbol{\\mu} = NIA\\hat{n}",
  },
  "cross product": {
    def: "A vector operation that produces a vector perpendicular to both input vectors, with magnitude equal to the product of their magnitudes times the sine of the angle between them.",
  },
  "pulse power": {
    def: "The technology of slowly storing energy and then releasing it in a very short, high-power burst. Essential for delivering the enormous current pulses needed by railguns.",
  },
  "compulsator": {
    def: "A compensated pulsed alternator — a specialized rotating machine that stores kinetic energy and delivers extremely high-current pulses on demand, used in military railgun systems.",
  },
};

/* ── Term Tooltip Component ── */
export function Term({
  children,
  term: termKey,
}: {
  children?: React.ReactNode;
  term: string;
}) {
  const [show, setShow] = useState(false);
  const info = glossary[termKey];

  if (!info) return <span>{children || termKey}</span>;

  return (
    <span
      className="term-hl"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onClick={(e) => {
        e.stopPropagation();
        setShow((s) => !s);
      }}
    >
      {children || termKey}
      {show && (
        <span className="term-tip">
          <span className="term-tip-title">{termKey}</span>
          <span className="term-tip-def">{info.def}</span>
          {info.formula && (
            <span className="term-tip-formula">
              <M t={info.formula} />
            </span>
          )}
        </span>
      )}
    </span>
  );
}

/* ── Easing helpers (for visualizers) ── */
export const ease = {
  in: (t: number) => t * t,
  out: (t: number) => 1 - (1 - t) * (1 - t),
  inOut: (t: number) =>
    t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  linear: (t: number) => t,
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
