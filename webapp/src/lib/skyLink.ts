import { worlds } from "@/lib/worlds";

export function readSkyLink(params: URLSearchParams) {
  const planet = worlds.find((w) => w.id === params.get("planet"))?.id;
  const raw = params.get("at");
  const date = new Date(raw ?? "");
  const at =
    Number.isFinite(date.getTime()) &&
    date.toISOString() === raw &&
    date.getUTCFullYear() >= 1800 &&
    date.getUTCFullYear() <= 2200
      ? date
      : null;
  return { planet, at };
}

export function skyLink(view: "live" | "scale", planet: string, date: Date) {
  return (
    "/studio/" +
    view +
    "?" +
    new URLSearchParams({ planet, at: date.toISOString() })
  );
}

export function saveObservation(
  planet: string,
  name: string,
  date: Date,
  en: boolean,
) {
  const stamp = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const start = stamp(date);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AstroPhysics//Studio//EN",
    "BEGIN:VEVENT",
    "UID:" + planet + "-" + start + "@astrophysics-beta.vercel.app",
    "DTSTAMP:" + stamp(new Date()),
    "DTSTART:" + start,
    "DURATION:PT30M",
    "SUMMARY:" + (en ? "Observe " : "Pozorování · ") + name,
    "URL:" +
      new URL(skyLink("live", planet, date), window.location.origin).href,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ];
  const file = new Blob(
    [
      lines
        .map((line) => line.replace(/(.{73})(?=.)/g, "$1\r\n "))
        .join("\r\n"),
    ],
    { type: "text/calendar;charset=utf-8" },
  );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = planet + "-" + start + ".ics";
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
