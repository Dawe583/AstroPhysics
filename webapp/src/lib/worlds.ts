export const worlds = [
  {
    id: "mercury",
    cs: "Merkur",
    en: "Mercury",
    n: 1,
    r: 2439.7,
    year: 0.241,
    desc: [
      "Od východu Slunce k dalšímu tu uplyne 176 pozemských dní. Mezitím Merkur oběhne Slunce dvakrát.",
      "Sunrise to sunrise takes 176 Earth days. Mercury orbits the Sun twice in that time.",
    ],
  },
  {
    id: "venus",
    cs: "Venuše",
    en: "Venus",
    n: 2,
    r: 6051.8,
    year: 0.615,
    desc: [
      "Pod vrstvou oblaků kyseliny sírové se ukrývá nejžhavější povrch ze všech planet Sluneční soustavy.",
      "Clouds of sulfuric acid hide the hottest planetary surface in the Solar System.",
    ],
  },
  {
    id: "earth",
    cs: "Země",
    en: "Earth",
    n: 3,
    r: 6371,
    year: 1,
    desc: [
      "Na rozhraní dne a noci se pod oblaky objevují světla měst. Sleduj, jak se mění s natočením planety.",
      "City lights emerge beneath the clouds at the boundary between day and night. Rotate the planet to follow the twilight line.",
    ],
  },
  {
    id: "saturn",
    cs: "Saturn",
    en: "Saturn",
    n: 6,
    r: 58232,
    year: 29.45,
    desc: [
      "Šestá planeta od Slunce. Její prstence tvoří miliardy úlomků vodního ledu.",
      "Sixth planet from the Sun. Billions of fragments of water ice form its rings.",
    ],
  },
  {
    id: "jupiter",
    cs: "Jupiter",
    en: "Jupiter",
    n: 5,
    r: 69911,
    year: 11.86,
    desc: [
      "Největší planeta Sluneční soustavy. Její Velká rudá skvrna je bouře širší než Země.",
      "The largest planet in the Solar System. Its Great Red Spot is a storm wider than Earth.",
    ],
  },
  {
    id: "mars",
    cs: "Mars",
    en: "Mars",
    n: 4,
    r: 3389.5,
    year: 1.88,
    desc: [
      "Oxidy železa v prachu propůjčují Marsu jeho charakteristickou rudou barvu.",
      "Iron oxides in the dust give Mars its characteristic red colour.",
    ],
  },
  {
    id: "neptune",
    cs: "Neptun",
    en: "Neptune",
    n: 8,
    r: 24622,
    year: 164.8,
    desc: [
      "Na nejvzdálenější planetě Sluneční soustavy vítr překračuje rychlost 2 000 km/h.",
      "On the outermost planet in the Solar System, winds exceed 2,000 km/h.",
    ],
  },
  {
    id: "uranus",
    cs: "Uran",
    en: "Uranus",
    n: 7,
    r: 25362,
    year: 84.02,
    desc: [
      "Rotační osa Uranu je skloněná téměř o 98°. Každý pól prožívá zhruba 42 let nepřetržitého dne.",
      "With an axial tilt of nearly 98°, each pole of Uranus experiences roughly 42 years of continuous daylight.",
    ],
  },
].sort((a, b) => a.n - b.n);

// JPL, Approximate Positions of the Planets, Table 1 at J2000.
// The Earth row is the Earth-Moon barycentre. These are presets, not ephemerides.
export const elements: Record<string, [number, number]> = {
  mercury: [0.38709927, 0.20563593],
  venus: [0.72333566, 0.00677672],
  earth: [1.00000261, 0.01671123],
  mars: [1.52371034, 0.0933941],
  jupiter: [5.202887, 0.04838624],
  saturn: [9.53667594, 0.05386179],
  uranus: [19.18916464, 0.04725744],
  neptune: [30.06992276, 0.00859048],
};
export const jpl = "https://ssd.jpl.nasa.gov/planets/approx_pos.html";
