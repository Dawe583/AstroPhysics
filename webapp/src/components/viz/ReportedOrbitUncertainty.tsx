import { useState } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";

type ReportedError = number | [number, number] | null;

interface OrbitalMeasurement {
  id: string;
  P: number;
  Pe: ReportedError;
  T0: number;
  T0e: ReportedError;
  source: string;
}

function fmt(value: number): string {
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
  const central = `${symbol} = ${fmt(value)}\\,\\mathrm{${valueUnit}}`;
  if (error === null) return central;
  if (Array.isArray(error)) {
    const [upper, lower] = error;
    const upperOffset = upper > 0 ? `+${fmt(upper)}` : fmt(upper);
    const lowerOffset = lower < 0 ? fmt(lower) : `-${fmt(lower)}`;
    return `${central}\\,,\\quad\\Delta ${symbol}^{+}=${upperOffset}\\,\\mathrm{${errorUnit}},\\quad\\Delta ${symbol}^{-}=${lowerOffset}\\,\\mathrm{${errorUnit}}`;
  }
  return `${central}\\,,\\quad\\Delta ${symbol}=\\pm ${fmt(error)}\\,\\mathrm{${errorUnit}}`;
}

export function ReportedOrbitUncertainty({ rows }: { rows: OrbitalMeasurement[] }) {
  const { t } = useI18n();
  const [selectedId, setSelectedId] = useState(rows[0]?.id ?? "");
  const selected = rows.find((row) => row.id === selectedId) ?? rows[0];
  if (!selected) return null;

  const periodError = measurementTex("P", selected.P, selected.Pe, "d", "d");
  const epochError = measurementTex("T_0", selected.T0, selected.T0e, "BJD", "d");

  return (
    <section className="obs-panel mt-4 space-y-4 p-4 sm:p-5" aria-labelledby="reported-uncertainty-title">
      <div>
        <h2 id="reported-uncertainty-title" className="obs-h2">{t("Prozkoumat publikovanou nejistotu")}</h2>
        <p className="obs-caption mt-1">
          {t("Vyberte záznam a přečtěte periodu a epochu včetně původně uvedené chyby. Chybějící chyba zůstává neuvedená; není doplněna odhadem.")}
        </p>
      </div>

      <label className="flex flex-wrap items-center gap-3 text-sm">
        <span className="font-semibold">{t("Planeta k interpretaci")}</span>
        <select
          className="nm-btn min-h-11 min-w-0 max-w-full px-3 py-2"
          value={selected.id}
          onChange={(event) => setSelectedId(event.target.value)}
        >
          {rows.map((row) => <option key={row.id} value={row.id}>{row.id}</option>)}
        </select>
      </label>

      <div className="grid gap-3 sm:grid-cols-2" aria-live="polite">
        <div className="nm-inset min-w-0 rounded-xl p-3">
          <h3 className="mb-2 text-sm font-semibold">{t("Oběžná perioda")}</h3>
          <MathFormula tex={periodError} display label={t("Perioda a její publikovaná nejistota")} className="text-sm" />
          {selected.Pe === null && <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Chyba periody v tomto lokálním záznamu není uvedena.")}</p>}
        </div>
        <div className="nm-inset min-w-0 rounded-xl p-3">
          <h3 className="mb-2 text-sm font-semibold">{t("Epocha tranzitu")}</h3>
          <MathFormula tex={epochError} display label={t("Epocha tranzitu a její publikovaná nejistota")} className="text-sm" />
          {selected.T0e === null && <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Chyba epochy v tomto lokálním záznamu není uvedena.")}</p>}
          {Array.isArray(selected.T0e) && <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Asymetrická chyba: horní a dolní odchylka mají různé hodnoty.")}</p>}
        </div>
      </div>

      <p className="text-xs text-[var(--nm-muted)]">
        <span className="font-semibold">{t("Zdrojové řádky v lokálním archivu")}: </span>
        <code className="break-all">{selected.source}</code>
      </p>
    </section>
  );
}
