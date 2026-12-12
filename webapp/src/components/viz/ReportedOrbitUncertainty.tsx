import { RecordPicker } from "@/components/catalogue/RecordPicker";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";

type ReportedError = number | [number, number] | null;

interface OrbitalMeasurement {
  msini?: boolean;
  radiusStatus: "measured" | "inferred";
  id: string;
  P: number;
  Pe: ReportedError;
  T0: number;
  T0e: ReportedError;
  source: string;
}

export function orbitDecimal(value: number): string {
  const raw = String(value);
  if (!raw.includes("e")) return raw;
  const [coefficient = "", exponentText = "0"] = raw.split("e");
  const exponent = Number(exponentText);
  const negative = coefficient.startsWith("-");
  const unsigned = negative ? coefficient.slice(1) : coefficient;
  const point = unsigned.indexOf(".");
  const decimalIndex = (point < 0 ? unsigned.length : point) + exponent;
  const digits = unsigned.replace(".", "");
  const decimal = decimalIndex <= 0
    ? `0.${"0".repeat(-decimalIndex)}${digits}`
    : decimalIndex >= digits.length
      ? `${digits}${"0".repeat(decimalIndex - digits.length)}`
      : `${digits.slice(0, decimalIndex)}.${digits.slice(decimalIndex)}`;
  return `${negative ? "-" : ""}${decimal}`;
}

function measurementTex(
  symbol: string,
  value: number,
  error: ReportedError,
  valueUnit: string,
  errorUnit: string,
): string {
  const central = `${symbol} = ${orbitDecimal(value)}\\,\\mathrm{${valueUnit}}`;
  if (error === null) return central;
  if (Array.isArray(error)) {
    const [upper, lower] = error;
    const upperOffset = upper > 0 ? `+${orbitDecimal(upper)}` : orbitDecimal(upper);
    const lowerOffset = lower < 0 ? orbitDecimal(lower) : `-${orbitDecimal(lower)}`;
    return `\\begin{gathered}${central}\\\\ \\Delta ${symbol}^{+}=${upperOffset}\\,\\mathrm{${errorUnit}}\\\\ \\Delta ${symbol}^{-}=${lowerOffset}\\,\\mathrm{${errorUnit}}\\end{gathered}`;
  }
  return `\\begin{gathered}${central}\\\\ \\Delta ${symbol}=\\pm ${orbitDecimal(error)}\\,\\mathrm{${errorUnit}}\\end{gathered}`;
}

interface OrbitReaderProps {
  rows: OrbitalMeasurement[];
  selected: OrbitalMeasurement;
  onSelect: (id: string) => void;
}

export function ReportedOrbitUncertainty({ rows, selected, onSelect }: OrbitReaderProps) {
  const { language, t } = useI18n();
  const en = language === "en";
  const transit = selected.radiusStatus === "measured";
  const epochHeading = transit ? t("Epocha tranzitu") : en ? "Reference epoch" : "Referenční epocha";
  const epochLabel = transit ? t("Epocha tranzitu a její publikovaná nejistota")
    : en ? "Reference epoch and reported uncertainty" : "Referenční epocha a její publikovaná nejistota";

  return (
    <section id="orbit-record" tabIndex={-1} aria-labelledby="reported-uncertainty-title" className="orbit-record">
      <h2 id="reported-uncertainty-title" className="obs-h2">{t("Prozkoumat publikovanou nejistotu")}</h2>
      <RecordPicker kind="planet" rows={rows} value={selected.id} onSelect={onSelect} />
      <div className="record-values" aria-live="polite">
        <p className="record-interpretation">
          {transit
            ? (en ? "Radius measured by transit." : "Poloměr změřený z tranzitu.")
            : (en ? "Radius inferred from mass. The epoch is a reference time, not an observed transit."
              : "Poloměr odhadnutý z hmotnosti. Uvedená epocha je referenční čas, nejde o pozorovaný tranzit.")}
          {selected.msini && <> <MathFormula tex="m\sin i" />{en ? " is a minimum mass." : " je dolní mez hmotnosti."}</>}
        </p>
        <div>
          <h3>{t("Oběžná perioda")}</h3>
          <MathFormula tex={measurementTex("P", selected.P, selected.Pe, "d", "d")} display label={t("Perioda a její publikovaná nejistota")} />
          {selected.Pe === null && <p>{t("Chyba periody v tomto lokálním záznamu není uvedena.")}</p>}
        </div>
        <div>
          <h3>{epochHeading}</h3>
          <MathFormula tex={measurementTex("T_0", selected.T0, selected.T0e, "BJD", "d")} display label={epochLabel} />
          {selected.T0e === null && <p>{t("Chyba epochy v tomto lokálním záznamu není uvedena.")}</p>}
          {Array.isArray(selected.T0e) && <p>{t("Asymetrická chyba: horní a dolní odchylka mají různé hodnoty.")}</p>}
        </div>
      </div>
      <div className="record-citation">
        <strong>{t("Zdrojové řádky v lokálním archivu")}</strong>
        <code>{selected.source}</code>
      </div>
    </section>
  );
}
