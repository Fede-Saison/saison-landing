// Agrega og:* y twitter:* a toda pagina indexable que no los tenga, con la imagen que corresponde. Corre al final del build; es idempotente.
// Titulo, descripcion y URL salen de la propia pagina (<title>, meta description, canonical).
import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { esc, SITE } from "../profesores/render.mjs";

const SKIP = new Set(["node_modules", ".git", "scripts", "revisar", "revisar-cv", "vivier"]);
const SKIP_FILE = new Set(["employeurs.html"]); // redirige a /employeurs
const POR_RUTA = { "/planes/": "planes", "/nosotros/": "nosotros", "/faq/": "faq", "/programa-saisonniers.html": "programa", "/profesores/": "profesores", "/terminos.html": "legal", "/privacidad.html": "legal", "/blog/": "blog", "/employeurs": "default" };
function imagen(ruta) {
  if (ruta === "/profesores/") {
    const l = existsSync("og/profesores") && readdirSync("og/profesores").find((f) => /^_listado-[\d.]+\.png$/.test(f));
    return l ? `/og/profesores/${l}` : "/og/paginas/profesores-v2.png";
  }
  const mp = ruta.match(/^\/profesores\/([^/]+)\/$/);
  if (mp && existsSync(`og/profesores/${mp[1]}.png`)) return `/og/profesores/${mp[1]}.png`;
  if (mp) return "/og/paginas/profesores.png";
  return `/og/paginas/${POR_RUTA[ruta] || "default"}.png`;
}
let n = 0;
function rec(d) {
  for (const nombre of readdirSync(d)) {
    const p = join(d, nombre);
    if (statSync(p).isDirectory()) { if (!SKIP.has(nombre)) rec(p); continue; }
    if (!nombre.endsWith(".html") || SKIP_FILE.has(nombre)) continue;
    let h = readFileSync(p, "utf8");
    if (/name="robots" content="[^"]*noindex/i.test(h)) continue;
    const titulo = (h.match(/<title>([\s\S]*?)<\/title>/) || [])[1]?.trim();
    const desc = (h.match(/<meta name="description" content="([^"]*)"/) || [])[1] || "";
    const canon = (h.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    if (!titulo || !canon) continue;
    const ruta = canon.replace(/^https?:\/\/[^/]+/, "") || "/";
    const img = `${SITE}${imagen(ruta)}`;
    const tiene = (re) => re.test(h);
    const add = [];
    if (!tiene(/property="og:type"/)) add.push(`<meta property="og:type" content="website">`);
    if (!tiene(/property="og:site_name"/)) add.push(`<meta property="og:site_name" content="Saison">`);
    if (!tiene(/property="og:title"/)) add.push(`<meta property="og:title" content="${titulo}">`);
    if (!tiene(/property="og:description"/) && desc) add.push(`<meta property="og:description" content="${desc}">`);
    if (!tiene(/property="og:url"/)) add.push(`<meta property="og:url" content="${canon}">`);
    if (!tiene(/property="og:image"/)) add.push(`<meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">`);
    if (!tiene(/name="twitter:card"/)) add.push(`<meta name="twitter:card" content="summary_large_image">`);
    if (!tiene(/name="twitter:image"/)) add.push(`<meta name="twitter:image" content="${(h.match(/property="og:image" content="([^"]+)"/) || [])[1] || img}">`);
    if (!add.length) continue;
    h = h.replace("</head>", add.join("") + "</head>");
    writeFileSync(p, h); n++;
  }
}
rec(".");
console.log(`OG: ${n} paginas completadas.`);
