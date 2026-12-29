import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Body, Illumination, MoonPhase } from "astronomy-engine";
import { PhaseDisc } from "./PhaseDisc";

function current() {
  const date = new Date();
  return {
    fraction: Illumination(Body.Moon, date).phase_fraction,
    waning: MoonPhase(date) > 180,
  };
}
export default function LunarLink({ en }: { en: boolean }) {
  const [disc, setDisc] = useState(current);
  useEffect(() => {
    const refresh = window.setInterval(() => setDisc(current()), 60000);
    return () => clearInterval(refresh);
  }, []);
  const percent = Math.round(disc.fraction * 100) + " %";
  return (
    <Link
      to="/moon"
      className="lunar-link"
      aria-label={
        (en ? "Moon observatory · " : "Měsíční observatoř · ") + percent
      }
    >
      <PhaseDisc {...disc} />
      <span>
        {en ? "Moon" : "Měsíc"}
        <ArrowUpRight size={13} />
      </span>
    </Link>
  );
}
