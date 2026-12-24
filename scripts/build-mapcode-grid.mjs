// Regenerate src/mapcode-grid.js from the standalone grid page HTML.
//
// The page source of truth lives outside this repo:
//   ~/workspace/your_files/mapcode-grid/mapcode-grid.html
// Edit that file, then run:  npm run build:grid
// An explicit source path can be passed:  node scripts/build-mapcode-grid.mjs <html>
import { readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const source =
  process.argv[2] ??
  join(homedir(), "workspace/your_files/mapcode-grid/mapcode-grid.html");
const html = readFileSync(source, "utf8");
if (!html.includes("マップコード") || !html.includes("</html>")) {
  throw new Error(`unexpected grid page source: ${source}`);
}
const out =
  "// Generated from mapcode-grid.html (grid viewer page). Regenerate when the page changes.\n" +
  `export const MAPCODE_GRID_HTML = ${JSON.stringify(html)};\n`;
const dest = join(repoRoot, "src/mapcode-grid.js");
writeFileSync(dest, out);
console.log(`wrote ${dest} (${out.length} chars) from ${source}`);
