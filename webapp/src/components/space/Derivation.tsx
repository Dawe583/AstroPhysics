import { MathFormula } from "@/components/ui/MathFormula";
import { Link } from "react-router-dom";
const t = String.raw;
const steps = [
  [t`E^2=p^2c^2+m^2c^4`, t`p=0\Rightarrow E^2=m^2c^4`, t`E_0=mc^2`],
  [t`g_{tt}=-(1-2GM/(rc^2))`, t`g_{tt}(r_s)=0`, t`r_s=2GM/c^2`],
  [
    t`T^2=4\pi^2a^3/[G(M+m)]`,
    t`M=M_\odot,\quad m\ll M`,
    t`T/\mathrm{yr}\simeq(a/\mathrm{AU})^{3/2}`,
  ],
  [t`c^2d\tau^2=c^2dt^2-dx^2`, t`(d\tau/dt)^2=1-v^2/c^2`, t`\gamma=dt/d\tau`],
  [
    t`\partial_\lambda B_\lambda(T)=0`,
    t`x=hc/(\lambda k_BT)`,
    t`5(1-e^{-x})=x,\quad x\simeq4.965`,
    t`\lambda_{\max}T=hc/(k_Bx)`,
  ],
];
export function Derivation({ i, en }: { i: number; en: boolean }) {
  return (
    <details className="derivation">
      <summary>{en ? "Show steps" : "Ukázat postup"}</summary>
      {steps[i].map((tex, n) => (
        <MathFormula key={tex} display label={String(n + 1)} tex={tex} />
      ))}
      <Link
        to={
          "/materials?group=1&topic=" +
          encodeURIComponent(
            [
              "Speciální relativita",
              "Obecná relativita",
              "Nebeská mechanika",
              "Speciální relativita",
              "Spektrum",
            ][i],
          )
        }
      >
        {en ? "Related equations" : "Související vztahy"} →
      </Link>
    </details>
  );
}
