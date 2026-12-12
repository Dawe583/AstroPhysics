import { useId } from "react";
import { useI18n } from "@/lib/i18n/store";

interface Props {
  label: string;
  valueText: string;
  index: number;
  last: number;
  onSelect: (index: number) => void;
}

/** One native, keyboard-operable ruler over the entire plot. The samples are equally spaced. */
export function SampleCursor({ label, valueText, index, last, onSelect }: Props) {
  const hint = useId();
  const en = useI18n(s => s.language === "en");
  return (
    <>
      <input aria-label={label} aria-valuetext={valueText} aria-describedby={hint}
        type="range" min={0} max={last} step={1} value={index}
        onChange={event => onSelect(event.currentTarget.valueAsNumber)}
        onPointerMove={event => {
          if (event.pointerType !== "mouse" || event.buttons || event.currentTarget.matches(":focus-visible")) return;
          const rect = event.currentTarget.getBoundingClientRect();
          const t = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
          onSelect(Math.round(t * last));
        }} />
      <p className="sr-only" id={hint}>
        {en ? "Choose a point on the plot or use the arrow keys. Home and End go to the first and last samples."
          : "Vyber bod v grafu nebo použij šipky. Klávesy Home a End přejdou na první a poslední vzorek."}
      </p>
    </>
  );
}
