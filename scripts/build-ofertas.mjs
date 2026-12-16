// Genera las paginas publicas de ofertas (SEO/GEO) a partir de la vista ofertas_publicas.
// La vista NO tiene nombre de establecimiento, email ni origen; aun asi este script solo usa las columnas listadas abajo.
// Sin SUPABASE_URL / SUPABASE_ANON_KEY no genera nada (el sitio sigue funcionando).
import { mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { esc, SITE } from "../profesores/render.mjs";
import { ogOferta } from "./og-oferta.mjs";
import { ogListado, redondear } from "./og-listado.mjs";
import { leerOfertas } from "./leer-ofertas.mjs";

const URL_ = process.env.SUPABASE_URL, ANON = process.env.SUPABASE_ANON_KEY;
const APP = "https://app.saisonfr.com";
const COLS = "id,titulo,region,localidad,puesto,salario,alojamiento,alojamiento_nota,descripcion,temporada,horario,contrato,tipo_establecimiento,fecha_publicacion,created_at,estacion";
const FONTS = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,600;12..96,700;12..96,800&family=Hanken+Grotesk:wght@400;500;600&display=swap";
const MIN_PAGINA = 5;      // regiones/puestos con menos ofertas no tienen pagina propia (contenido pobre)
const MAX_LISTA = 120;     // ofertas por pagina de listado
const DIAS_VIGENCIA = 60;  // las ofertas se borran solas a los 60 dias

if (!URL_ || !ANON) { console.log("Ofertas: sin credenciales, no se generan paginas."); process.exit(0); }

let ofertas = [];
if (process.env.FIXTURE) ofertas = JSON.parse(readFileSync(process.env.FIXTURE, "utf8"));
else {
  try { ofertas = await leerOfertas(URL_, ANON, COLS); }
  catch (e) { console.error("Ofertas: no pude leer la vista (" + e.message + "). No se generan paginas."); process.exit(0); }
}
if (!ofertas.length) { console.log("Ofertas: vista vacia, no se generan paginas."); process.exit(0); }

const slug = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const fecha = (o) => (o.fecha_publicacion || String(o.created_at).slice(0, 10));
const sumaDias = (iso, d) => { const t = new Date(iso + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + d); return t.toISOString(); };
// "~€1.800 neto/mes" = estimacion de Saison cuando el empleador no informo salario (scripts de carga). Se rotula siempre como tal.
const esEstimado = (s) => /^\s*~/.test(String(s ?? ""));
const EST_TXT = "Estimado por Saison: el empleador no declaró el salario de esta oferta.";
// Rotulo minimo y consistente con la app: cifra + pastilla "Estimado" (con tooltip). Devuelve HTML ya escapado.
const salarioHtml = (s) => (esEstimado(s) ? `${esc(String(s).replace(/^\s*~\s*/, ""))}<span class="est" title="${esc(EST_TXT)}">Estimado</span>` : esc(s));
const limpio = (s) => { const t = String(s ?? "").trim(); return t && !/^consultar/i.test(t) ? t : ""; };
for (const o of ofertas) { o.slug = `${slug(o.titulo)}-${slug(o.localidad)}-${String(o.id).slice(0, 8)}`; o.url = `/ofertas/${o.slug}/`; }

const regiones = {}, puestos = {};
for (const o of ofertas) { (regiones[o.region] ||= []).push(o); (puestos[o.puesto] ||= []).push(o); }
const regPag = Object.entries(regiones).filter(([k, v]) => k && v.length >= MIN_PAGINA && k !== "Otras").map(([k, v]) => ({ nombre: k, slug: slug(k), lista: v }));
const puePag = Object.entries(puestos).filter(([k, v]) => k && v.length >= MIN_PAGINA && k !== "Otro").map(([k, v]) => ({ nombre: k, slug: slug(k), lista: v }));
const conAloj = ofertas.filter((o) => o.alojamiento);

const NAV = `<nav><a href="/" class="logo"><div class="logo-grid"><span></span><span></span><span></span><span></span></div><span class="logo-name">Saison</span></a><div style="display:flex;align-items:center;gap:20px"><a href="/ofertas/" class="nav-back">Ofertas</a><a href="/planes/" class="nav-back">Planes</a><a href="/programa-saisonniers.html" class="nav-back">Programa</a><a href="/nosotros/" class="nav-back">Nosotros</a><a href="/faq/" class="nav-back">FAQ</a><a href="/blog" class="nav-back">Blog</a><a href="${APP}/?utm_source=ofertas" class="nav-cta">Entrar gratis</a></div></nav>`;
const FOOT = `<footer><div class="ft-top"><div><a href="/" class="logo"><div class="logo-grid"><span></span><span></span><span></span><span></span></div><span class="logo-name" style="color:var(--bone)">Saison</span></a><p class="ft-tagline">Ofertas de temporada en Francia, en español, con alojamiento incluido.</p></div><div class="ft-cols"><div class="ft-col"><h4>Ofertas</h4><a href="/ofertas/">Todas las ofertas</a><a href="/ofertas/con-alojamiento/">Con alojamiento</a>${regPag.slice(0, 4).map((r) => `<a href="/ofertas/region/${r.slug}/">${esc(r.nombre)}</a>`).join("")}</div><div class="ft-col"><h4>Saison</h4><a href="/">Inicio</a><a href="/blog">Blog</a><a href="/programa-saisonniers.html">Programa Saisonniers</a></div><div class="ft-col"><h4>Legal</h4><a href="/terminos.html">Términos</a><a href="/privacidad.html">Privacidad</a></div></div></div><div class="ft-bottom"><span>© 2026 Saison.</span><span>SMIC desde dic. 2026 · €12,51/h</span></div></footer>`;

function pagina({ title, desc, path, body, ld = [], noindex = false, image = `${SITE}/og/paginas/default.png` }) {
  return `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<meta name="robots" content="${noindex ? "noindex,follow" : "index,follow,max-image-preview:large"}">
<link rel="canonical" href="${SITE}${path}">
<meta property="og:type" content="website"><meta property="og:site_name" content="Saison"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${SITE}${path}"><meta property="og:image" content="${image}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<link rel="icon" href="/favicon.ico"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS}" rel="stylesheet"><link rel="stylesheet" href="/profesores/style.css"><link rel="stylesheet" href="/ofertas/style.css">
${ld.map((x) => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head><body>${NAV}${body}${FOOT}<script src="/ofertas/filtro.js" defer></script></body></html>`;
}
const w = (f, c) => { mkdirSync(f.split("/").slice(0, -1).join("/") || ".", { recursive: true }); writeFileSync(f, c); };

const lugar = (o) => `${esc(o.localidad)}${o.region && o.region !== "Otras" ? " · " + esc(o.region) : ""}`;
const SVG_INV = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9M9.5 4.5 12 7l2.5-2.5M9.5 19.5 12 17l2.5 2.5"/></svg>`;
const SVG_VER = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>`;
const estPill = (o) => (o.estacion === "invierno" ? `<span class="est-p inv">${SVG_INV}Invierno</span>` : o.estacion === "verano" ? `<span class="est-p ver">${SVG_VER}Verano</span>` : "");
function card(o) {
  const det = [limpio(o.contrato) && esc(o.contrato), limpio(o.salario) && salarioHtml(o.salario)].filter(Boolean).join(" · ");
  return `<a class="ocard" href="${o.url}" data-aloj="${o.alojamiento ? 1 : 0}"><div class="oc-main"><div class="oc-t">${esc(o.titulo)}</div><div class="oc-s">${lugar(o)}</div>${det ? `<div class="oc-d">${det}</div>` : ""}</div><div class="oc-r">${estPill(o)}<span class="badge ${o.alojamiento ? "si" : "no"}">${o.alojamiento ? "Alojamiento incluido" : "Sin alojamiento"}</span></div></a>`;
}
const TOG = `<button type="button" class="tog" id="tog-aloj" aria-pressed="false"><span class="tog-t"><span class="tog-k"></span></span>Solo con alojamiento incluido</button>`;
const chipsNav = (act) => `<div class="chips-nav"><a class="cn${act === "todas" ? " on" : ""}" href="/ofertas/">Todas</a><a class="cn${act === "aloj" ? " on" : ""}" href="/ofertas/con-alojamiento/">Con alojamiento</a>${regPag.map((r) => `<a class="cn${act === "r-" + r.slug ? " on" : ""}" href="/ofertas/region/${r.slug}/">${esc(r.nombre)}</a>`).join("")}${puePag.map((p) => `<a class="cn${act === "p-" + p.slug ? " on" : ""}" href="/ofertas/puesto/${p.slug}/">${esc(p.nombre)}</a>`).join("")}</div>`;
const CTA = `<div class="cta-box"><div><div class="cta-t">Mirá todas las ofertas sin cuenta. Creá tu cuenta gratis para postular.</div><p>Con tu cuenta subís tu CV una vez, ves el contacto de cada oferta y postulás con una carta en francés.</p></div><a class="btn-cta" href="${APP}/?utm_source=ofertas">Crear cuenta gratis</a></div>`;
const crumbLd = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([n, u], i) => ({ "@type": "ListItem", position: i + 1, name: n, item: SITE + u })) });
const listLd = (nombre, lista) => ({ "@context": "https://schema.org", "@type": "ItemList", name: nombre, itemListElement: lista.slice(0, 50).map((o, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + o.url })) });

function listado({ path, h1, lead, texto = "", lista, act, title, desc, crumbs, image }) {
  const vis = lista; // todas van en el HTML (rastreables); las pasadas de MAX_LISTA arrancan ocultas y se muestran con "Ver más"
  const body = `<main class="of-wrap"><div class="of-crumb">${crumbs.map(([n, u]) => (u ? `<a href="${u}">${esc(n)}</a>` : esc(n))).join(" / ")}</div><h1>${esc(h1)}</h1><p class="of-lead">${lead}</p>${chipsNav(act)}<div class="of-bar">${TOG}<span class="count" id="of-count" data-total="${vis.length}">${lista.length} ${lista.length === 1 ? "oferta" : "ofertas"}</span></div><div class="of-list" id="of-list" data-page="${MAX_LISTA}">${vis.map((o, i) => (i < MAX_LISTA ? card(o) : card(o).replace("<a class=\"ocard\"", "<a hidden class=\"ocard\""))).join("")}</div>${lista.length > MAX_LISTA ? `<div class="of-mas"><button type="button" id="of-mas">Ver más ofertas</button></div>` : ""}${CTA}${texto ? `<section class="of-texto">${texto}</section>` : ""}</main>`;
  w(path.slice(1) + "index.html", pagina({ title, desc, path, body, image, ld: [listLd(h1, vis), crumbLd(crumbs.map(([n, u]) => [n, u || path]))] }));
}

const TEXTO_BASE = `<h2>Cómo funciona el trabajo de temporada en Francia</h2><p>La temporada de invierno va de diciembre a abril, en los Alpes y los Pirineos. La de verano va de marzo a octubre, en la Costa Azul, la Costa Atlántica y Córcega. Desde el 1 de diciembre de 2026 el SMIC es de €12,51 la hora bruto, unos €1.502 netos al mes por 35 horas, y en hospitalidad lo normal son 39 a 43 horas con horas extra pagadas. Muchos contratos incluyen alojamiento y comida. Para postular necesitás poder trabajar en Francia: pasaporte de la Unión Europea, titre de séjour o visa Working Holiday aprobada o en trámite avanzado.</p>`;

// /ofertas/
// El nombre lleva las cifras: asi WhatsApp y Facebook no se quedan con la imagen vieja en cache.
let ogOfertas;
try {
  const nombre = `og/ofertas/listado-${redondear(ofertas.length)}-${redondear(conAloj.length)}.png`;
  mkdirSync("og/ofertas", { recursive: true });
  writeFileSync(nombre, await ogListado({ total: ofertas.length, conAlojamiento: conAloj.length }));
  ogOfertas = `${SITE}/${nombre}`;
} catch (e) { console.error("OG listado fallo", e.message); }
listado({ path: "/ofertas/", image: ogOfertas, h1: "Trabajo de temporada en Francia con alojamiento incluido", lead: `Ofertas actualizadas de hotelería y restauración en Francia, en español. Hoy hay ${ofertas.length} ofertas activas, ${conAloj.length} con alojamiento incluido. Las ves sin cuenta; para postular creás tu cuenta gratis.`, lista: ofertas, act: "todas", crumbs: [["Inicio", "/"], ["Ofertas", ""]], title: "Trabajo de temporada en Francia con alojamiento incluido · Saison", desc: `${ofertas.length} ofertas de trabajo de temporada en Francia en hotelería y restauración, en español, con alojamiento incluido. Mirá las ofertas y postulá gratis en Saison.`, texto: TEXTO_BASE });
const totalNote = ofertas.length;
// /ofertas/con-alojamiento/
listado({ path: "/ofertas/con-alojamiento/", h1: "Ofertas de trabajo en Francia con alojamiento incluido", lead: `${conAloj.length} ofertas de temporada en Francia donde el empleador incluye alojamiento. Es la forma de ahorrar casi todo tu sueldo neto durante la temporada.`, lista: conAloj, act: "aloj", crumbs: [["Inicio", "/"], ["Ofertas", "/ofertas/"], ["Con alojamiento", ""]], title: "Trabajo en Francia con alojamiento incluido · Ofertas · Saison", desc: `${conAloj.length} ofertas de trabajo de temporada en Francia con alojamiento incluido en hotelería y restauración. Mirá las ofertas y postulá gratis.`, texto: TEXTO_BASE });
// regiones
const REG_TXT = { "Alpes / Saboya": "La zona de esquí: temporada de invierno de diciembre a abril.", "Pirineos": "Estaciones de esquí del sur: temporada de invierno de diciembre a abril.", "Costa Azul": "Temporada de verano, de marzo a octubre.", "Córcega": "Temporada de verano, de marzo a octubre.", "Costa Atlántica": "Temporada de verano, de marzo a octubre." };
for (const r of regPag) {
  const nAloj = r.lista.filter((o) => o.alojamiento).length;
  listado({ path: `/ofertas/region/${r.slug}/`, h1: `Trabajo de temporada en ${r.nombre}`, lead: `${r.lista.length} ofertas de hotelería y restauración en ${esc(r.nombre)}, ${nAloj} con alojamiento incluido. ${REG_TXT[r.nombre] || ""}`, lista: r.lista, act: "r-" + r.slug, crumbs: [["Inicio", "/"], ["Ofertas", "/ofertas/"], [r.nombre, ""]], title: `Trabajo de temporada en ${r.nombre} · Ofertas con alojamiento · Saison`, desc: `${r.lista.length} ofertas de trabajo de temporada en ${r.nombre} (Francia) en hotelería y restauración, ${nAloj} con alojamiento incluido. Postulá gratis en Saison.`, texto: TEXTO_BASE });
}
for (const p of puePag) {
  const nAloj = p.lista.filter((o) => o.alojamiento).length;
  listado({ path: `/ofertas/puesto/${p.slug}/`, h1: `Trabajo de ${p.nombre.toLowerCase()} en Francia`, lead: `${p.lista.length} ofertas de temporada para ${esc(p.nombre.toLowerCase())} en Francia, ${nAloj} con alojamiento incluido.`, lista: p.lista, act: "p-" + p.slug, crumbs: [["Inicio", "/"], ["Ofertas", "/ofertas/"], [p.nombre, ""]], title: `Trabajo de ${p.nombre.toLowerCase()} en Francia · Ofertas de temporada · Saison`, desc: `${p.lista.length} ofertas de trabajo de ${p.nombre.toLowerCase()} en Francia, de temporada, ${nAloj} con alojamiento incluido. Postulá gratis en Saison.`, texto: TEXTO_BASE });
}


// Simulacion del minimo legal (SMIC 12,51 EUR/h desde el 1/12/2026) con majoraciones HCR: +10% 36-39h, +20% 40-43h, +50% desde la 44h (avenant n.2 de 2007).
// Neto aprox. = 79% del bruto. Solo referencia: no es el salario de la oferta.
const SMIC = 12.51, NETO = 0.79;
function simulacion() {
  const filas = [35, 39, 43, 48].map((h) => {
    const t = (a, b) => Math.max(0, Math.min(h, b) - a);
    const sem = SMIC * (Math.min(h, 35) + t(35, 39) * 1.1 + t(39, 43) * 1.2 + t(43, 99) * 1.5);
    const mes = sem * 52 / 12;
    const f = (n) => "€" + Math.round(n).toLocaleString("es-AR");
    return `<tr><td>${h} horas</td><td>${f(mes)}</td><td>${f(mes * NETO)}</td></tr>`;
  }).join("");
  return `<table class="sim"><thead><tr><th>Horas por semana</th><th>Bruto/mes</th><th>Neto aprox./mes</th></tr></thead><tbody>${filas}</tbody></table>`;
}
const SIM = simulacion();

// salario -> JSON-LD
function baseSalary(s) {
  const t = String(s || ""); const m = t.match(/€\s*([\d.]+(?:,\d+)?)/); if (!m) return null;
  const v = parseFloat(m[1].replace(/\./g, "").replace(",", ".")); if (!isFinite(v) || v <= 0) return null;
  const u = /hora|\/h\b/i.test(t) ? "HOUR" : /mes/i.test(t) ? "MONTH" : null; if (!u) return null;
  return { "@type": "MonetaryAmount", currency: "EUR", value: { "@type": "QuantitativeValue", value: v, unitText: u } };
}
// ofertas
for (const o of ofertas) {
  const f = fecha(o);
  const rel = (regiones[o.region] || []).filter((x) => x.id !== o.id && x.puesto === o.puesto).concat((regiones[o.region] || []).filter((x) => x.id !== o.id && x.puesto !== o.puesto)).slice(0, 6);
  const desc = String(o.descripcion || "").trim();
  const fila = (t, v) => (v ? `<div><dt>${t}</dt><dd>${v}</dd></div>` : "");
  const aloj = o.alojamiento ? "Incluido" + (limpio(o.alojamiento_nota) ? ` (${esc(o.alojamiento_nota)})` : "") : "No incluido";
  const hasta = sumaDias(f, DIAS_VIGENCIA);
  const jp = { "@context": "https://schema.org", "@type": "JobPosting", title: o.titulo, description: `<p>${esc(desc || `${o.tipo_establecimiento || "Establecimiento"} en ${o.localidad} busca ${o.titulo.toLowerCase()}.`)}</p>`, datePosted: f, validThrough: hasta, employmentType: ["TEMPORARY"], hiringOrganization: { "@type": "Organization", name: "confidential" }, jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: o.localidad, addressCountry: "FR" } }, directApply: false };
  const bs = esEstimado(o.salario) ? null : baseSalary(o.salario); if (bs) jp.baseSalary = bs; // una estimacion nuestra no va como baseSalary del empleador
  const body = `<main class="of-wrap of-det"><div class="of-crumb"><a href="/">Inicio</a> / <a href="/ofertas/">Ofertas</a> / ${regiones[o.region]?.length >= MIN_PAGINA && o.region !== "Otras" ? `<a href="/ofertas/region/${slug(o.region)}/">${esc(o.region)}</a> / ` : ""}${esc(o.titulo)}</div>
<div class="det-grid"><div><h1>${esc(o.titulo)} en ${esc(o.localidad)}</h1><p class="of-lead">${esc(o.tipo_establecimiento || "Establecimiento")} · ${lugar(o)}</p>
<dl class="facts">${fila("Alojamiento", aloj)}${fila("Contrato", limpio(o.contrato) && esc(o.contrato))}${fila("Salario", limpio(o.salario) && salarioHtml(o.salario))}${fila("Horario", limpio(o.horario) && esc(o.horario))}${fila("Temporada", limpio(o.temporada) && esc(o.temporada))}${fila("Publicada", f.split("-").reverse().join("/"))}</dl>
<h2>Sobre la oferta</h2><p class="det-desc">${esc(desc || `${o.tipo_establecimiento || "Establecimiento"} en ${o.localidad} busca ${o.titulo.toLowerCase()}. Los detalles se muestran al postular.`)}</p>
${esEstimado(o.salario)
    ? `<h2>Salario estimado por Saison</h2><p class="det-desc">${esc(o.salario)}. El empleador no declaró el salario de esta oferta: es una estimación de Saison según las horas y el convenio de hotelería y restauración, no un dato del empleador. Confirmalo con el empleador antes de aceptar.</p>`
    : limpio(o.salario)
    ? `<h2>Salario de esta oferta</h2><p class="det-desc">${esc(o.salario)}. Dato declarado por el empleador.</p>`
    : `<h2>Salario: no informado en la oferta</h2><p class="det-desc">El empleador no publicó el salario. Estas cifras son una estimación del mínimo que fija la ley, no el sueldo de esta oferta. Confirmalo con el empleador antes de aceptar.</p>`}
<h2>Qué cobrarías como mínimo según las horas</h2><p class="det-desc">Con el SMIC de €12,51 la hora y las horas extra del convenio de hotelería y restauración (+10 % de la hora 36 a la 39, +20 % de la 40 a la 43, +50 % desde la 44).</p>${SIM}<p class="sim-n">Estimación orientativa: neto aproximado antes del impuesto a la renta, sin descontar comida ni alojamiento si la oferta los cobra. Un empleador puede pagar más que el mínimo.</p></div>
<aside class="det-side"><div class="side-t">Para postular, creá tu cuenta gratis.</div><p>Subís tu CV una vez, ves el contacto de la oferta y postulás con una carta en francés generada a tu medida.</p><a class="btn-cta" href="${APP}/?oferta=${esc(o.id)}&utm_source=ofertas">Crear cuenta y postular</a><div class="side-s"><a href="${APP}/?oferta=${esc(o.id)}&utm_source=ofertas">¿Ya tenés cuenta? Iniciá sesión</a></div><div class="side-n">Necesitás poder trabajar en Francia: pasaporte UE, titre de séjour o VVT.</div></aside></div>
${rel.length ? `<section class="rel"><h2>Más ofertas${o.region && o.region !== "Otras" ? " en " + esc(o.region) : ""}</h2><div class="of-list">${rel.map(card).join("")}</div></section>` : ""}</main>`;
  const ogId = String(o.id).slice(0, 8);
  mkdirSync("og/ofertas", { recursive: true });
  try { writeFileSync(`og/ofertas/${ogId}.png`, await ogOferta(o)); o.ogOk = true; } catch (e) { console.error("OG fallo", o.id, e.message); }
  w(`ofertas/${o.slug}/index.html`, pagina({
    image: o.ogOk ? `${SITE}/og/ofertas/${ogId}.png` : undefined,
    title: `${o.titulo} en ${o.localidad}${o.alojamiento ? " con alojamiento" : ""} · Trabajo de temporada · Saison`.slice(0, 120),
    desc: `${o.tipo_establecimiento || "Establecimiento"} en ${o.localidad}${o.region && o.region !== "Otras" ? " (" + o.region + ")" : ""} busca ${o.titulo.toLowerCase()}. ${o.alojamiento ? "Alojamiento incluido. " : ""}${limpio(o.contrato) ? o.contrato + ". " : ""}Postulá gratis en Saison.`.slice(0, 300),
    path: o.url, body, noindex: desc.length < 80,
    ld: [jp, crumbLd([["Inicio", "/"], ["Ofertas", "/ofertas/"], [`${o.titulo} en ${o.localidad}`, o.url]])],
  }));
}

// sitemap
const urls = [["/ofertas/", ofertas[0] && fecha(ofertas[0])], ["/ofertas/con-alojamiento/", fecha(ofertas[0])], ...regPag.map((r) => [`/ofertas/region/${r.slug}/`, fecha(r.lista[0])]), ...puePag.map((p) => [`/ofertas/puesto/${p.slug}/`, fecha(p.lista[0])]), ...ofertas.filter((o) => String(o.descripcion || "").trim().length >= 80).map((o) => [o.url, fecha(o)])];
w("sitemap-ofertas.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `  <url><loc>${SITE}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
console.log(`Ofertas: ${ofertas.length} paginas de oferta, ${regPag.length} regiones, ${puePag.length} puestos, ${urls.length} URLs en sitemap`);
