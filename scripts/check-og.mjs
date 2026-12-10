// Verifica que cada pagina indexable tenga og:image / twitter:image, que el archivo exista en este repo y pese menos de 600 KB.
// Uso: node scripts/check-og.mjs   (sale con codigo 1 si hay problemas)
import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
const SKIP = new Set(["node_modules", ".git", "scripts", "revisar", "revisar-cv", "vivier"]);
const SKIP_FILE = new Set(["employeurs.html"]); // redirige a /employeurs
let paginas = 0; const prob = [];
function rec(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (!SKIP.has(n)) rec(p); continue; }
    if (!n.endsWith(".html") || SKIP_FILE.has(n)) continue;
    const h = readFileSync(p, "utf8");
    if (/name="robots" content="[^"]*noindex/i.test(h)) continue;
    paginas++;
    const g = (re) => (h.match(re) || [])[1];
    const img = g(/property="og:image" content="([^"]+)"/), tw = g(/name="twitter:image" content="([^"]+)"/);
    if (!img) { prob.push(`${p}: sin og:image`); continue; }
    if (!tw) prob.push(`${p}: sin twitter:image`);
    if (!g(/property="og:title" content="([^"]+)"/)) prob.push(`${p}: sin og:title`);
    if (!g(/property="og:url" content="([^"]+)"/)) prob.push(`${p}: sin og:url`);
    const m = img.match(/^https:\/\/(?:www\.)?saisonfr\.com(\/[^?#]+)/);
    if (!m) { prob.push(`${p}: imagen externa ${img}`); continue; }
    const f = "." + decodeURIComponent(m[1]);
    if (!existsSync(f)) prob.push(`${p}: no existe ${f}`);
    else if (statSync(f).size > 600 * 1024) prob.push(`${p}: ${f} pesa ${Math.round(statSync(f).size / 1024)} KB`);
  }
}
rec(".");
console.log(`og: ${paginas} paginas indexables revisadas, ${prob.length} problemas.`);
for (const x of prob) console.log(" - " + x);
process.exit(prob.length ? 1 : 0);
