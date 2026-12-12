// Render the original vector in a local browser. No network, external icon packs or image editor required.
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const asset = name => fileURLToPath(new URL("../public/" + name, import.meta.url));
const svg = await readFile(asset("icon.svg"), "utf8");
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH });
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  for (const [name, size] of [["apple-touch-icon", 180], ["icon-192", 192], ["icon-512", 512], ["icon-maskable-512", 512]]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent('<style>body{margin:0}svg{display:block;width:100%;height:auto}</style>' + svg);
    await page.screenshot({ path: asset(name + ".png") });
  }
} finally {
  await browser.close();
}
