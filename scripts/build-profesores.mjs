// Genera las paginas del directorio. Con SUPABASE_URL y SUPABASE_ANON_KEY pre-renderiza cada ficha (SEO).
// Sin variables, escribe solo los "shells" (la pagina se hidrata en el navegador).
import { mkdirSync, writeFileSync } from "node:fs";
import { ogCard } from "./og-card.mjs";
import { ogProfesores } from "./og-especiales.mjs";
import { cardHTML, fichaHTML, jsonLdFicha, esc, SITE, precio } from "../profesores/render.mjs";

const URL_ = process.env.SUPABASE_URL, ANON = process.env.SUPABASE_ANON_KEY;
const FONTS = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=DM+Mono:wght@400;500&family=Hanken+Grotesk:wght@400;500;600&display=swap";
const NAV = `<nav><a href="/" class="logo"><div class="logo-grid"><span></span><span></span><span></span><span></span></div><span class="logo-name">Saison</span></a><div style="display:flex;align-items:center;gap:24px"><a href="/" class="nav-back">← Volver al inicio</a><a href="/profesores/" class="nav-cta">Profesores de francés</a></div></nav>`;
const FOOT = `<footer><div class="ft-top"><div><a href="/" class="logo"><div class="logo-grid"><span></span><span></span><span></span><span></span></div><span class="logo-name" style="color:var(--bone)">Saison</span></a><p class="ft-tagline">La primer plataforma en español para trabajar en Francia.</p></div><div class="ft-cols"><div class="ft-col"><h4>Saison</h4><a href="/">Inicio</a><a href="https://instagram.com/saisonfr">Instagram</a></div><div class="ft-col"><h4>Legal</h4><a href="/terminos.html">Términos</a><a href="/privacidad.html">Privacidad</a></div></div></div><div class="ft-bottom"><span>© 2026 Saison.</span><span>Los profesores son independientes.</span></div></footer>`;

function pagina({ title, desc, path, body, ld = "", noindex = false, config = true }) {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large"}">
<link rel="canonical" href="${SITE}${path}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS}" rel="stylesheet"><link rel="stylesheet" href="/profesores/style.css">
${ld ? `<script type="application/ld+json">${ld}</script>` : ""}
${config ? '<script src="/profesores/config.js"></script>' : ""}
</head><body>${NAV}${body}${FOOT}<script type="module" src="/profesores/app.js"></script></body></html>`;
}
const w = (f, c) => { mkdirSync(f.split("/").slice(0, -1).join("/") || ".", { recursive: true }); writeFileSync(f, c); };

// configuracion publica (la anon key es publica por diseno; el acceso lo limita RLS)
if (URL_ && ANON) w("profesores/config.js", `window.SAISON_DIR=${JSON.stringify({ url: URL_, anon: ANON })};`);

const FILTROS = `<div class="toolbar"><div class="filters"><select id="f-pais" aria-label="País"><option value="">País</option></select><select id="f-precio" aria-label="Precio por hora"><option value="">Precio por hora</option><option value="15">Hasta €15</option><option value="20">Hasta €20</option><option value="30">Hasta €30</option></select><select id="f-nivel" aria-label="Nivel"><option value="">Nivel</option><option>A1</option><option>A2</option><option>B1</option><option>B2</option><option>C1</option></select></div><div class="count" id="count" aria-live="polite"></div></div><p class="orden-nota">Ordenados por la valoración de sus alumnos; los profes nuevos van después. <a href="/terminos.html#directorio">Cómo funciona</a></p>`;
const INTRO = `<div class="dir-wrap"><h1>Profesores de francés para trabajar en Francia</h1><p class="dir-lead">Clases online orientadas a la hostelería y la vida de temporada, con profesores independientes. Mirá cada ficha y reservá tu primera clase.</p><div class="dir-trust"><span>Pagás solo la primera clase</span><span>Contacto directo con el profe</span><span>Valoraciones de alumnos reales</span></div>${FILTROS}`;

let profes = [];
if (process.env.FIXTURE) {
  profes = JSON.parse((await import("node:fs")).readFileSync(process.env.FIXTURE, "utf8"));
}
if (URL_ && ANON && !process.env.FIXTURE) {
  try {
    const r = await fetch(`${URL_}/rest/v1/profesores_publicos?select=*`, { headers: { apikey: ANON, Authorization: `Bearer ${ANON}` } });
    if (!r.ok) throw new Error("HTTP " + r.status);
    profes = await r.json();
  } catch (e) { console.error("No pude leer profesores, se generan solo los shells:", e.message); }
}
if (profes.length) {
  profes.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || (a.orden_manual ?? 999) - (b.orden_manual ?? 999) || a.nombre.localeCompare(b.nombre));
}

const listLd = JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", name: "Profesores de francés", itemListElement: profes.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/profesores/${p.slug}/` })) });
w("profesores/index.html", pagina({
  title: "Profesores de francés para trabajar en Francia · Saison",
  desc: "Directorio de profesores de francés online para hispanohablantes que van a trabajar en Francia. Compará país, precio por hora y valoraciones, y reservá tu primera clase.",
  path: "/profesores/",
  body: `${INTRO}<div class="cards" id="cards">${profes.map(cardHTML).join("")}</div></div>`,
  ld: listLd,
}));
w("profesores/ficha.html", pagina({ title: "Profesor de francés · Saison", desc: "Ficha de profesor de francés en Saison.", path: "/profesores/", body: `<div id="ficha-host"></div>`, noindex: true }));
w("profesores/gracias/index.html", pagina({ title: "Tu reserva · Saison", desc: "Tu reserva de primera clase.", path: "/profesores/gracias/", body: `<div class="ficha"><div id="gracias-host"></div></div>`, noindex: true }));

mkdirSync("og/profesores", { recursive: true });
// Imagen de /profesores/ con el precio minimo real (apply-og la toma si existe). El precio va en el nombre para saltar la cache.
const precios = profes.map((p) => Number(p.precio_hora)).filter((n) => n > 0);
if (precios.length) {
  const desde = Math.min(...precios);
  try { writeFileSync(`og/profesores/_listado-${desde}.png`, await ogProfesores({ desde })); } catch (e) { console.error("OG listado de profesores fallo", e.message); }
}
const corto = (n) => { const t = String(n).trim(); const x = (t === t.toUpperCase() ? t.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : t).split(/\s+/); return x.length > 2 ? `${x[0]} ${x[x.length - 2]}` : x.join(" "); };
for (const p of profes) {
  try { writeFileSync(`og/profesores/${p.slug}.png`, await ogCard({ kicker: "Clases de francés online", titulo: corto(p.nombre), linea: (p.especialidades || [])[0] || "", chip: `${precio(p.precio_hora)} por hora`, pie: "Mirá su ficha y reservá tu primera clase." })); } catch (e) { console.error("OG profesor fallo", p.slug, e.message); }
}
for (const p of profes) {
  w(`profesores/${p.slug}/index.html`, pagina({
    title: `Clases de francés con ${p.nombre} · ${precio(p.precio_hora)}/hora · Saison`,
    desc: `${p.nombre}${p.pais_origen ? " (" + p.pais_origen + ")" : ""}: clases de francés online${(p.especialidades || [])[0] ? ", " + p.especialidades[0].toLowerCase() : ""}. ${precio(p.precio_hora)} por hora. Reservá tu primera clase en Saison.`.slice(0, 300),
    path: `/profesores/${p.slug}/`,
    body: `<div id="ficha-host" data-slug="${esc(p.slug)}" data-prerendered="1">${fichaHTML(p)}</div>`,
    ld: jsonLdFicha(p),
  }));
}
const urls = ["/profesores/", ...profes.map((p) => `/profesores/${p.slug}/`)];
w("sitemap-profesores.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
console.log(`Directorio: ${profes.length} fichas generadas`);
