// Reemplaza el contenido del <nav> de cada pagina por el menu unico del sitio e inyecta /nav.css.
// Se corre al final del build. Es idempotente. Salta la portada (tiene su propio header), employeurs (publico frances), y paginas internas.
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join } from "node:path";

const APP = "https://app.saisonfr.com";
const LINKS = [["/ofertas/", "Ofertas"], ["/planes/", "Planes"], ["/programa-saisonniers.html", "Programa"], ["/profesores/", "Clases de francés"], ["/nosotros/", "Nosotros"], ["/faq/", "FAQ"], ["/blog", "Blog"], ["/employeurs", "Employeurs"]];
const SKIP_DIR = new Set(["node_modules", ".git", "scripts", "revisar", "revisar-cv", "vivier", "og", "img"]);
const SKIP_FILE = new Set(["index.html:", "employeurs.html", "ropa.html"]); // "index.html:" = solo la raiz

const slugDe = (p) => p.replace(/\/index\.html$/, "").replace(/\.html$/, "").replace(/^\/+/, "").replace(/\//g, "-") || "home";
const activo = (href, ruta) => {
  const r = ruta.replace(/index\.html$/, "").replace(/\.html$/, "");
  const h = href.replace(/\.html$/, "");
  if (h === "/blog") return r.startsWith("/blog");
  return r === h || r === h + "/" || (h.endsWith("/") && r.startsWith(h));
};

function menu(logo, ruta) {
  const utm = `${APP}/?utm_source=${slugDe(ruta)}`;
  const a = (href, t) => `<a class="sn-l" href="${href}"${activo(href, ruta) ? ' aria-current="page"' : ""}>${t}</a>`;
  const ls = LINKS.map(([h, t]) => a(h, t)).join("");
  return `${logo}<div class="sn-links">${ls}<a class="sn-cta" href="${utm}">Entrar gratis</a></div><details class="sn-mm"><summary>Menú</summary><div class="sn-panel">${ls}<a class="sn-cta" href="${utm}">Entrar gratis</a></div></details>`;
}

let n = 0, saltadas = [];
function recorrer(dir, rel = "") {
  for (const nombre of readdirSync(dir)) {
    const p = join(dir, nombre), r = `${rel}/${nombre}`;
    if (statSync(p).isDirectory()) { if (!SKIP_DIR.has(nombre)) recorrer(p, r); continue; }
    if (!nombre.endsWith(".html")) continue;
    if (SKIP_FILE.has(nombre) || (rel === "" && nombre === "index.html")) continue;
    let html = readFileSync(p, "utf8");
    const m = html.match(/<nav>([\s\S]*?)<\/nav>/);
    if (!m) continue;
    const logo = m[1].match(/<a [^>]*class="logo"[^>]*>[\s\S]*?<\/a>/);
    if (!logo) { saltadas.push(r); continue; }
    html = html.replace(m[0], `<nav>${menu(logo[0], r)}</nav>`);
    if (!html.includes('href="/nav.css"')) html = html.replace("</head>", '<link rel="stylesheet" href="/nav.css"></head>');
    writeFileSync(p, html); n++;
  }
}
recorrer(".");
console.log(`Menu unificado en ${n} paginas.` + (saltadas.length ? ` Sin logo reconocible: ${saltadas.join(", ")}` : ""));
