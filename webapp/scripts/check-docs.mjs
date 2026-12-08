// Deterministicky gate: docs nesmi tvrdit davno neplatne pocty, limity ani barvy; cisla se porovnavaji mezi sebou, ne s natvrdo danou hodnotou.
import { readFileSync } from "node:fs";

const root = new URL("../../docs/", import.meta.url).pathname;
const webapp = new URL("../", import.meta.url).pathname;
const read = (rel) => readFileSync(root + rel, "utf8");

const docs = {
  "guides/developer/setup.md": read("guides/developer/setup.md"),
  "guides/developer/ci-cd.md": read("guides/developer/ci-cd.md"),
  "guides/developer/webapp.md": read("guides/developer/webapp.md"),
  "workspace-sync-feature.md": read("workspace-sync-feature.md"),
  "guides/user/sync.md": read("guides/user/sync.md"),
  "guides/user/dashboard.md": read("guides/user/dashboard.md"),
  "api/index.md": read("api/index.md"),
  "api/server.md": read("api/server.md"),
  "deployment/pwa.md": read("deployment/pwa.md"),
  "deployment/vercel.md": read("deployment/vercel.md"),
};

let failed = 0;
const check = (label, ok, detail = "") => {
  if (!ok) failed++;
  console.log(`${ok ? "ok" : "FAIL"} ${label}${detail ? ` (${detail})` : ""}`);
};

for (const needle of ["106 testů", "1515 stránek", "bez retenčního limitu", "se neprořezává"]) {
  const offenders = Object.entries(docs)
    .filter(([, text]) => text.includes(needle))
    .map(([rel]) => rel);
  check(`stale '${needle}' chybi ve vsech dokumentech`, offenders.length === 0, offenders.join(", "));
}

const countFiles = [
  "guides/developer/setup.md",
  "guides/developer/ci-cd.md",
  "guides/developer/webapp.md",
  "workspace-sync-feature.md",
];
const perFile = countFiles.map((rel) =>
  [...docs[rel].matchAll(/(\d+) testů v \d+ souborech/g), ...docs[rel].matchAll(/(\d+) E2E testů/g)].map((m) => m[1]),
);
check(
  "kazdy count doc uvadi pocet e2e testu",
  perFile.every((a) => a.length > 0),
  countFiles.filter((_, i) => !perFile[i].length).join(", "),
);
const counts = [...new Set(perFile.flat())];
check("docs se shoduji na poctu e2e testu", counts.length === 1, counts.join(", "));

const expected = process.argv[2];
if (expected !== undefined) {
  check("argv[2] je cele cislo", /^\d+$/.test(expected), expected);
  if (/^\d+$/.test(expected)) {
    for (const rel of countFiles) {
      check(
        `${rel} obsahuje ocekavany pocet e2e testu`,
        docs[rel].includes(`${expected} testů`) || docs[rel].includes(`${expected} E2E testů`),
        expected,
      );
    }
  }
}

check("sync.md tvrdi retenci nejvyse 100 verzi", docs["guides/user/sync.md"].includes("nejvýše 100"));
check("api/index.md tvrdi retenci 100 verzi", docs["api/index.md"].includes("retence 100"));

const manifest = JSON.parse(readFileSync(webapp + "public/manifest.webmanifest", "utf8"));
const pwaLower = docs["deployment/pwa.md"].toLowerCase();
for (const key of ["background_color", "theme_color"]) {
  const value = String(manifest[key] ?? "").toLowerCase();
  check(`pwa.md ${key} odpovida manifestu`, value !== "" && pwaLower.includes(`"${key}": "${value}"`), value);
}
check("stale '#151719' chybi v pwa.md", !pwaLower.includes("#151719"));
check("stale '#0f1420' chybi v pwa.md", !pwaLower.includes("#0f1420"));

check("vercel.md oznacuje produkcni URL za spornou", docs["deployment/vercel.md"].includes("sporná"));
const deploymentOffenders = ["deployment/pwa.md", "deployment/vercel.md"].filter((rel) =>
  docs[rel].includes("Ověřená adresa"),
);
check("deployment docs netvrdi 'Ověřená adresa'", deploymentOffenders.length === 0, deploymentOffenders.join(", "));

check("dashboard.md uvadi /systems", docs["guides/user/dashboard.md"].includes("`/systems`"));
check("dashboard.md uvadi /prehled", docs["guides/user/dashboard.md"].includes("`/prehled`"));

if (failed) process.exit(1);
