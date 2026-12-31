import { laws } from "./laws";
import { useState } from "react";
import { series } from "@/lib/experiments";
import type { Experiment } from "@/lib/experiments/types";
import { MathFormula } from "@/components/ui/MathFormula";
import { QUIZ_CARDS } from "@/lib/learn/quizbank";
const models = series.flat().concat(laws);
const cards = QUIZ_CARDS.filter((c) => c.equation && c.kind !== "concept");
const fold = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
const fmt = (x: number) => Number(x.toPrecision(8)).toString();

// Find separate crossings, including non-monotone laws such as beats.
function roots(m: Experiment, y: number) {
  const [lo, , hi] = m.range;
  if (m.id === "beat")
    return y < 0
      ? []
      : [...new Set([440 - y, 440 + y])].filter((x) => x >= lo && x <= hi);
  const result: number[] = [];
  const f = (x: number) => m.evaluate(x) - y;
  let prev = lo;
  for (let i = 1; i <= 256; i++) {
    let a = prev,
      b = (prev = lo + ((hi - lo) * i) / 256);
    if (f(a) * f(b) > 0) continue;
    for (let j = 0; j < 52; j++) {
      const mid = (a + b) / 2;
      if (f(a) * f(mid) <= 0) b = mid;
      else a = mid;
    }
    const x = (a + b) / 2;
    if (
      Math.abs(f(x)) <= 1e-8 * Math.max(Math.abs(y), 1e-20) &&
      !result.some((v) => Math.abs(v - x) < (hi - lo) * 1e-10)
    )
      result.push(x);
  }
  return result;
}
export function Equation({
  en,
  append,
}: {
  en: boolean;
  append: (s: string) => void;
}) {
  const lang = en ? 1 : 0;
  const [id, choose] = useState("year"),
    [input, set] = useState("4"),
    [inverse, reverse] = useState(false);
  const [query, search] = useState("");
  const model = models.find((m) => m.id === id) ?? models[0];
  const [lo, start, hi] = model.range;
  const x = Number(input.trim().replace(",", "."));
  const valid = input.trim() !== "" && Number.isFinite(x);
  const values = !valid
    ? []
    : inverse
      ? roots(model, x)
      : x >= lo && x <= hi
        ? [model.evaluate(x)].filter(Number.isFinite)
        : [];
  const unit = inverse ? model.inputUnit : model.unit;
  const output = values.map((n) => fmt(n) + " " + unit).join(" / ");
  const question = inverse
    ? model.unit
    : model.input[lang] + " · " + model.inputUnit;
  const change = (next: Experiment, inv: boolean) => {
    choose(next.id);
    reverse(inv);
    set(String(inv ? next.evaluate(next.range[1]) : next.range[1]));
  };
  const q = fold(query);
  const matches = cards.filter((c) =>
    fold(c.front + " " + c.topic + " " + c.equation).includes(q),
  );
  return (
    <div className="work-tool">
      <select
        aria-label={en ? "Equation" : "Rovnice"}
        value={id}
        onChange={(e) =>
          change(
            models.find((m) => m.id === e.target.value)!,
            false,
          )
        }
      >
        {models.map((m) => (
          <option key={m.id} value={m.id}>
            {m.title[lang]}
          </option>
        ))}
      </select>
      <div className="work-result">
        <code>{model.formula}</code>
        <output aria-live="polite">
          {output ||
            (en ? "No solution found in range" : "V rozsahu nenalezeno řešení")}
        </output>
      </div>
      <div className="work-actions">
        <button aria-pressed={!inverse} onClick={() => change(model, false)}>
          {en ? "Evaluate" : "Dosadit"}
        </button>
        <button aria-pressed={inverse} onClick={() => change(model, true)}>
          {en ? "Find input" : "Najít vstup"}
        </button>
      </div>
      <label>
        {question}
        <input
          type="text"
          inputMode="decimal"
          value={input}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {!inverse && (
        <input
          type="range"
          min={lo}
          max={hi}
          step="any"
          value={valid ? x : start}
          aria-label={question}
          onChange={(e) => set(e.target.value)}
        />
      )}
      <small>
        {model.input[lang]} · {lo} – {hi} {model.inputUnit}
        {inverse && (en ? " · numerical estimate" : " · numerický odhad")}
      </small>
      <p>{model.note[lang]}</p>
      <button
        disabled={!output}
        onClick={() =>
          append(
            [
              model.title[lang],
              model.formula,
              question + " = " + x + " → " + output,
              model.note[lang],
            ].join("\n"),
          )
        }
      >
        {en ? "Insert calculation" : "Vložit výpočet do poznámky"} ↘
      </button>
      <details>
        <summary>
          {en ? "Formula library" : "Knihovna vzorců"} · {matches.length}
        </summary>
        <input
          type="search"
          placeholder={en ? "Name, symbol, topic" : "Název, symbol, téma"}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        {matches.slice(0, 10).map((c) => (
          <article key={c.id}>
            <p>{c.front}</p>
            <MathFormula tex={c.equation!} display />
            <button
              onClick={() =>
                append(c.front + "\n$" + c.equation + "$\n" + c.back)
              }
            >
              {en ? "Insert" : "Vložit"} +
            </button>
          </article>
        ))}
      </details>
    </div>
  );
}
