import type { Experiment, TextPair } from "@/lib/experiments/types";

function law(id: string, title: TextPair, input: TextPair, inputUnit: string,
  unit: string, formula: string, range: [number, number, number],
  evaluate: Experiment["evaluate"], note: TextPair): Experiment {
  return { id, title, input, inputUnit, unit, formula, evaluate, note,
    range: [...range, evaluate(range[1])] };
}

const h: TextPair = ["Výška nad Zemí", "Altitude above Earth"];
const circular: TextPair = ["Kruhová dráha, R = 6371 km.", "Circular orbit, R = 6371 km."];
const orbit = (height: number) => 6371 + height;
const mu = 398600.4418;
const d: TextPair = ["Vzdálenost", "Distance"];
const mass: TextPair = ["Hmotnost", "Mass"];
const vacuum: TextPair = ["Ve vakuu.", "In vacuum."];

export const laws = [
  law("leo-v", ["Rychlost družice","Satellite speed"], h,"km","km/s","v = √(μ/r)",[160,400,40000],x=>Math.sqrt(mu/orbit(x)),circular),
  law("leo-g", ["Gravitace na orbitě","Gravity in orbit"], h,"km","m/s²","g = μ/r²",[160,400,40000],x=>1000*mu/orbit(x)**2,circular),
  law("leo-e", ["Měrná energie dráhy","Specific orbital energy"],h,"km","MJ/kg","ε = −μ/(2r)",[160,400,40000],x=>-mu/(2*orbit(x)),circular),
  law("leo-l", ["Měrný moment hybnosti","Specific angular momentum"],h,"km","km²/s","ℓ = √(μr)",[160,400,40000],x=>Math.sqrt(mu*orbit(x)),circular),
  law("leo-dv", ["Impulz k úniku","Escape burn"],h,"km","km/s","Δv = (√2 − 1)√(μ/r)",[160,400,40000],x=>(Math.SQRT2-1)*Math.sqrt(mu/orbit(x)),circular),
  law("leo-disc", ["Úhlový průměr Země","Earth angular diameter"],h,"km","°","θ = 2 asin(R/r)",[160,400,40000],x=>360/Math.PI*Math.asin(6371/orbit(x)),circular),
  law("leo-axis", ["Poloosa z periody","Semimajor axis from period"],["Perioda","Period"],"min","km","a = ∛(μT²/4π²)",[88,96,2880],x=>Math.cbrt(mu*(60*x/(2*Math.PI))**2),["Země, model dvou těles.","Earth, two-body model."]),
  law("radar-range", ["Radarová vzdálenost","Radar range"],["Čas ozvěny","Echo time"],"ms","km","d = ct/2",[0,10,3000],x=>149.896229*x,vacuum),
  law("radio-loss", ["Útlum na 2,4 GHz","Path loss at 2.4 GHz"],d,"km","dB","L = 20 log₁₀(4πd/λ)",[1,400,400000],x=>20*Math.log10(4*Math.PI*x*1000*2.4e9/299792458),vacuum),
  law("doppler-radio", ["Doppler na 145 MHz","Doppler at 145 MHz"],["Radiální rychlost","Radial velocity"],"km/s","Hz","Δf ≈ −f vᵣ/c",[-15,5,15],x=>-145e6*x/299792.458,["Kladná rychlost znamená vzdalování.","Positive velocity means recession."]),
  law("dist-mod", ["Modul vzdálenosti","Distance modulus"],d,"pc","mag","m − M = 5 log₁₀(d/10 pc)",[0.1,100,1e6],x=>5*Math.log10(x/10),["Bez extinkce.","No extinction."]),
  law("sky-motion", ["Příčná rychlost","Transverse speed"],["Vlastní pohyb","Proper motion"],"mas/yr","km/s","vₜ = 4.74047 μ d",[0,100,3000],x=>0.474047*x,["Pro vzdálenost 100 pc, μ v ″/rok.","At 100 pc, μ in arcsec/yr."]),
  law("sky-pair", ["Projekce dvojhvězdy","Projected binary separation"],["Úhlová vzdálenost","Angular separation"],"″","AU","s ≈ θ d",[0.001,2,60],x=>10*x,["Malé úhly, vzdálenost 10 pc.","Small angles, distance 10 pc."]),
  law("ab-flux", ["Tok z AB magnitudy","AB flux density"],["AB magnituda","AB magnitude"],"mag","Jy","Fν = 3631 × 10^(−0.4m)",[-5,12,30],x=>3631*10**(-0.4*x),["Spektrální hustota toku.","Spectral flux density."]),
  law("bol-mag", ["Bolometrická magnituda","Bolometric magnitude"],["Zářivý výkon","Luminosity"],"L☉","mag","Mbol = 4.74 − 2.5 log₁₀ L",[0.001,1,1e5],x=>4.74-2.5*Math.log10(x),["Absolutní magnituda Slunce 4,74.","Solar absolute magnitude 4.74."]),
  law("edd-lum", ["Eddingtonova mez","Eddington limit"],mass,"M☉","W","L ≈ 1.26 × 10³¹ M",[1,10,1e8],x=>1.26e31*x,["Ionizovaný vodík, kulová symetrie.","Ionized hydrogen, spherical symmetry."]),
  law("black-temp", ["Hawkingova teplota","Hawking temperature"],mass,"M☉","nK","T ≈ 61.7 / M",[1,10,1e4],x=>61.7/x,["Nerotující černá díra bez náboje.","Nonrotating uncharged black hole."]),
  law("virial-speed", ["Rychlost v galaxii","Galactic circular speed"],d,"kpc","km/s","v = √(GM/r)",[1,8,100],x=>Math.sqrt(4.30091e5/x),["Uvnitř dráhy je 10¹¹ M☉, kulová symetrie.","Enclosed mass 10¹¹ M☉, spherical symmetry."]),
  law("disk-temp", ["Teplota exoplanety","Planetary equilibrium temperature"],d,"AU","K","T ≈ 278.3 / √d",[0.01,1,100],x=>278.3/Math.sqrt(x),["Sluneční výkon, nulové albedo, rovnoměrné vyzařování.","Solar luminosity, zero albedo, uniform emission."]),
  law("thermal-width", ["Tepelná rychlost vodíku","Hydrogen thermal speed"],["Teplota","Temperature"],"K","km/s","vᵣₘₛ = √(3kT/m)",[10,1000,10000],x=>Math.sqrt(3*1.380649e-23*x/1.6735575e-27)/1000,["Ideální plyn atomů vodíku.","Ideal atomic hydrogen gas."]),
];
