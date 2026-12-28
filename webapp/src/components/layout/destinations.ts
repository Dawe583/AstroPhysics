import { worlds } from "@/lib/worlds";
import { stations } from "@/lib/studio";
import { models, poster, type Model } from "../space/models";

export function fold(value: string) {
  return value.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
}

const cards = [
  ...worlds.map(({ id, cs, en }) => ({
    cs,
    en,
    to: "/?planet=" + id,
    group: "Planety",
    image: "/planets/icons/" + id + ".webp",
  })),
  ...stations.map(([id, cs, en]) => ({
    cs,
    en,
    to: "/studio/" + id,
    group: "Studio",
    image: "",
  })),
  ...(Object.keys(models) as Model[]).map((key) => ({
    cs: models[key][0],
    en: models[key][1],
    to: "/gallery?model=" + (key.slice(1) || "transit"),
    group: "3D",
    image: poster(key),
  })),
];

export const searchGroups = ["Planety", "Studio", "3D"];
export function findDestinations(query: string) {
  const q = fold(query);
  if (!q) return [];
  return cards.filter(
    ({ cs, en }) => fold(cs).includes(q) || fold(en).includes(q),
  );
}
