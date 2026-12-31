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
];
