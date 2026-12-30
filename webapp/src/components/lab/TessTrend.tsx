import { Link } from "react-router-dom";
import data from "@/data/l98-59-s2.json";
import { Trend } from "./Trend";
export default function TessTrend({
  index,
  en,
}: {
  index: number;
  en: boolean;
}) {
  const fold = data.folds[index];
  const initial = fold.biny.body
    .map(([x, y]) => [x * 24, y].join(","))
    .join("\n");
  return (
    <>
      <div className="md:col-span-2">
        <Link
          className="atlas-action"
          to={"/signals?planet=" + encodeURIComponent(fold.pl_name)}
        >
          ← TESS · {fold.pl_name}
        </Link>
        <p>
          {en
            ? "Folded samples. x is hours from mid-transit, y is normalized flux. A linear trend does not measure transit depth. The spectrum of this short window cannot recover the orbital period."
            : "Fázově složená data. x jsou hodiny od středu tranzitu a y je normalizovaný tok. Lineární trend neměří hloubku tranzitu. Ze spektra tohoto krátkého úseku nelze určit oběžnou dobu."}
        </p>
      </div>
      <Trend key={index} en={en} initial={initial} />
    </>
  );
}
