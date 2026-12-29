import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Radio,
  StepBack,
  StepForward,
} from "lucide-react";
import {
  day,
  earliest,
  latest,
  phaseNames,
  validTime,
} from "@/lib/astro/lunar";
import { PhaseDisc } from "./PhaseDisc";

import { contacts, formatUTC, type Interval } from "./lunarData";
const iso = (ms: number) => new Date(ms).toISOString().slice(0, 16);

export function LunarClock({
  ms,
  en,
  period,
  playing,
  live,
  rate,
  play,
  speed,
  seek,
  now,
  move,
}: {
  ms: number;
  en: boolean;
  period: Interval;
  playing: boolean;
  live: boolean;
  rate: number;
  play: () => void;
  speed: (n: number) => void;
  seek: (n: number) => void;
  now: () => void;
  move: (step: number) => void;
}) {
  const { events, eclipse } = period;
  const start = Math.max(earliest, events[0]),
    end = Math.min(latest, events.at(-1)!);
  const fraction = (ms - start) / (end - start);
  const step = eclipse ? 600000 : day;
  const label = eclipse ? "10 min" : en ? "1 day" : "1 den";
  const title = playing
    ? en
      ? "Pause"
      : "Pozastavit"
    : en
      ? "Play"
      : "Spustit";
  const locale = en ? "en-GB" : "cs-CZ";
  const active = eclipse
    ? events.findLastIndex((t) => ms >= t)
    : events.findIndex((t) => Math.abs(ms - t) < day / 2);
  return (
    <section
      className="lunar-clock"
      aria-label={en ? "Time controls" : "Ovládání času"}
    >
      <div className="lunar-transport">
        <div>
          <button
            aria-label={"− " + label}
            title={"− " + label}
            onClick={() => seek(Math.max(start, ms - step))}
            disabled={ms <= start}
          >
            <StepBack />
          </button>
          <button
            className="lunar-play"
            aria-label={title}
            title={title}
            onClick={play}
          >
            {playing ? <Pause /> : <Play />}
          </button>
          <button
            aria-label={"+ " + label}
            title={"+ " + label}
            onClick={() => seek(Math.min(end, ms + step))}
            disabled={ms >= end}
          >
            <StepForward />
          </button>
          <select
            aria-label={en ? "Playback speed" : "Rychlost přehrávání"}
            value={rate}
            onChange={(e) => speed(Number(e.target.value))}
          >
            {[0.25, 1, 4].map((v) => (
              <option key={v} value={v}>
                {eclipse ? v * 10 : v * 24} {eclipse ? "min" : "h"}/s
              </option>
            ))}
          </select>
        </div>
        <label className="lunar-date">
          <span aria-hidden="true">{formatUTC(ms, en)} UTC</span>
          <input
            type="datetime-local"
            lang={locale}
            value={iso(ms)}
            aria-label={en ? "Date and time in UTC" : "Datum a čas v UTC"}
            min={iso(earliest)}
            max={iso(latest)}
            onChange={(e) => {
              const t = e.target.valueAsNumber;
              if (validTime(t)) seek(t);
            }}
          />
        </label>
        <button className="lunar-now" aria-pressed={live} onClick={now}>
          <Radio />
          {en ? "Now" : "Teď"}
        </button>
      </div>
      <div className="lunar-track">
        <button
          disabled={start <= earliest}
          aria-label={en ? "Previous lunation" : "Předchozí lunace"}
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
        <div>
          <div className="lunar-ticks">
            <div style={{ width: 100 * fraction + "%" }} />
            {events.filter(validTime).map((t) => (
              <i
                key={t}
                style={{ left: ((t - start) / (end - start)) * 100 + "%" }}
              />
            ))}
          </div>
          <input
            type="range"
            min={start}
            max={end}
            step="any"
            value={Math.round(ms)}
            aria-label={en ? "Timeline" : "Časová osa"}
            aria-valuetext={formatUTC(ms, en) + " UTC"}
            onKeyDown={(e) => {
              const delta = (
                {
                  ArrowLeft: -1,
                  ArrowRight: 1,
                  ArrowUp: 1,
                  ArrowDown: -1,
                } as Record<string, number>
              )[e.key];
              if (delta) {
                e.preventDefault();
                seek(Math.min(end, Math.max(start, ms + (delta * step) / 24)));
              }
            }}
            onChange={(e) => seek(e.target.valueAsNumber)}
          />
        </div>
        <button
          disabled={end >= latest}
          aria-label={en ? "Next lunation" : "Další lunace"}
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="lunar-phases" data-eclipse={eclipse}>
        {events.map((t, i) => {
          const name = eclipse
            ? contacts[i][+en]
            : phaseNames[(i * 2) % 8][+en];
          const stamp = new Date(t).toLocaleString(
            locale,
            eclipse
              ? { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }
              : { day: "numeric", month: "short", timeZone: "UTC" },
          );
          return (
            <button
              key={i}
              title={name + " · " + formatUTC(t, en) + " UTC"}
              aria-label={name + " · " + stamp}
              aria-pressed={active === i}
              disabled={!validTime(t)}
              onClick={() => seek(t)}
            >
              {eclipse ? (
                <b>{["P1", "U1", "U2", "MAX", "U3", "U4", "P4"][i]}</b>
              ) : (
                <PhaseDisc fraction={[0, 0.5, 1, 0.5, 0][i]} waning={i === 3} />
              )}
              <span>
                <strong>{name}</strong>
                <time dateTime={new Date(t).toISOString()}>{stamp}</time>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
