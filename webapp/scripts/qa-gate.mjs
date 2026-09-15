// QA gate report helper — spousti playwright a vypise PASS/FAIL souhrn.
// Pouziti: npm run qa  /  npm run qa:screenshots
import { execSync } from "node:child_process";
const cmd = process.argv[2] ?? "npx playwright test --reporter=list";
try {
  execSync(cmd, { stdio: "inherit" });
  console.log("\nQA GATE: PASS");
} catch {
  console.log("\nQA GATE: FAIL — merge blokovan (viz log vyse)");
  process.exit(1);
}
