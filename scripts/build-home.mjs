// Actualiza en index.html (portada) los bloques generados: ofertas reales, conteo, chips de filtro y FAQ (visible + JSON-LD).
// Lee la vista ofertas_publicas (sin nombre de establecimiento ni email). Sin credenciales deja el ultimo bloque guardado.
// FIXTURE=ruta.json permite probar sin red. Se corre en el build de Vercel despues de build-ofertas.mjs.
import { readFileSync, writeFileSync } from "node:fs";
import { esc } from "../profesores/render.mjs";

const URL_ = process.env.SUPABASE_URL, ANON = process.env.SUPABASE_ANON_KEY;
const COLS = "id,titulo,region,localidad,puesto,alojamiento,fecha_publicacion,created_at";
const MIN_PAGINA = 5; // mismo umbral que build-ofertas.mjs: solo se enlaza a paginas que existen

const FAQ = [
  ["¿Cómo encuentro trabajo de temporada en Francia con Saison?", "Mirás las ofertas sin registrarte, filtrás por región, puesto y alojamiento incluido, y creás tu cuenta gratis para postular. Todas están en español y se suman más de 100 nuevas por semana. Si querés acompañamiento personal, podés sumar el Programa Saisonniers."],
  ["¿Necesito tener la visa Working Holiday (VVT) o pasaporte europeo?", "Sí. Todas las ofertas son para gente ya autorizada a trabajar en Francia: pasaporte europeo, titre de séjour, o VVT aprobada o en trámite avanzado. Saison no tramita visas, eso lo gestionás vos con tu consulado. Si todavía estás explorando, podés usar Saison para ver qué puestos y regiones encajan con tu perfil mientras tramitás los papeles."],
  ["¿Qué nivel de francés necesito para trabajar en Francia?", "Depende del puesto. Lavaplatos, housekeeping, ayudante de cocina y runner aceptan nivel A1 o incluso ninguno. Polivalente, bagagiste y mantenimiento piden A2 básico. Commis de salle, mesero, chef de rang y bartender arrancan en B1-B2. Recepción es el perfil más competitivo: B2 + inglés, y en hoteles grandes o de alta categoría suelen pedir francés muy fluido más experiencia previa. En la app tenés una guía por puesto con el nivel exacto."],
  ["¿Cuánto cuesta usar Saison? ¿Es un pago único o una suscripción?", "Empezás gratis, con una carta de presentación por día. Si querés cartas ilimitadas y todas las herramientas, el Pase Saisonnier es €8 pago único por 90 días. También podés contratar servicios puntuales (CV o asesoría, €20) o el Programa Saisonniers con acompañamiento completo (€100, pago único). Ninguna opción es suscripción: no se renueva sola."],
  ["¿Saison es una agencia de reclutamiento o una plataforma?", "Saison es una plataforma que combina tecnología con acompañamiento humano basado en experiencia real en el terreno. No somos una agencia de colocación ni garantizamos un puesto: vos elegís cuánto apoyo querés, desde las herramientas gratuitas para hacerlo por tu cuenta hasta el acompañamiento completo."],
];

const slug = (s) => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const reemplazar = (html, marca, contenido) => {
  const re = new RegExp(`(<!--${marca}-->)[\\s\\S]*?(<!--/${marca}-->)`);
  if (!re.test(html)) throw new Error(`Falta el marcador ${marca} en index.html`);
  return html.replace(re, (_, a, b) => `${a}${contenido}${b}`);
};

let html = readFileSync("index.html", "utf8");

// FAQ visible y JSON-LD salen de la misma lista: no pueden desfasarse.
html = reemplazar(html, "FAQ", FAQ.map(([q, a], i) => `<details class="faq"${i === 0 ? " open" : ""}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join(""));
html = reemplazar(html, "FAQLD", `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }).replace(/</g, "\\u003c")}</script>`);

// Ofertas reales.
let ofertas = null;
if (process.env.FIXTURE) ofertas = JSON.parse(readFileSync(process.env.FIXTURE, "utf8"));
else if (URL_ && ANON) {
  const r = await fetch(`${URL_}/rest/v1/ofertas_publicas?select=${COLS}&order=fecha_publicacion.desc.nullslast,created_at.desc&limit=2000`, { headers: { apikey: ANON, Authorization: `Bearer ${ANON}` } });
  if (r.ok) ofertas = await r.json(); else console.error("Home: no pude leer ofertas_publicas (HTTP " + r.status + "); queda el bloque anterior.");
}

if (ofertas && ofertas.length) {
  for (const o of ofertas) o.url = `/ofertas/${slug(o.titulo)}-${slug(o.localidad)}-${String(o.id).slice(0, 8)}/`;
  const cuenta = (k) => { const m = {}; for (const o of ofertas) if (o[k]) m[o[k]] = (m[o[k]] || 0) + 1; return Object.entries(m).filter(([n, c]) => c >= MIN_PAGINA && n !== "Otras" && n !== "Otro").sort((a, b) => b[1] - a[1]).map(([n]) => n); };
  const puestos = cuenta("puesto").slice(0, 5), zonas = cuenta("region").slice(0, 5);

  // 3 ofertas recientes, con alojamiento y de puestos distintos (nunca "Otro").
  const vistos = new Set(), elegidas = [];
  for (const o of ofertas) {
    if (!o.alojamiento || o.puesto === "Otro" || vistos.has(o.puesto)) continue;
    vistos.add(o.puesto); elegidas.push(o); if (elegidas.length === 3) break;
  }
  const chip = (t, h) => `<a class="chip" href="${h}">${esc(t)}</a>`;
  html = reemplazar(html, "CHIPS", puestos.map((p) => chip(p, `/ofertas/puesto/${slug(p)}/`)).join("") + `<span class="sep"></span>` + zonas.map((z) => chip(z, `/ofertas/region/${slug(z)}/`)).join(""));
  html = reemplazar(html, "OFERTAS", elegidas.map((o) => `<a class="of" href="${o.url}"><div><div class="of-t">${esc(o.titulo)}</div><div class="of-s">${esc(o.localidad)}${o.region && o.region !== "Otras" ? " · " + esc(o.region) : ""}</div></div><span class="badge si">Alojamiento incluido</span></a>`).join(""));
  const nAloj = ofertas.filter((o) => o.alojamiento).length;
  html = reemplazar(html, "CONTEO", `${ofertas.length} ofertas activas · ${nAloj} con alojamiento incluido`);
  console.log(`Home: ${elegidas.length} ofertas destacadas, ${ofertas.length} activas.`);
} else console.log("Home: sin ofertas; se conserva el bloque anterior.");

// Profesores de frances: 3 con foto, ordenados por valoracion (mas alta primero). Mientras nadie tenga valoraciones,
// el desempate rota cada dia (semilla = fecha) para no favorecer siempre a los mismos. Sin datos, deja el ultimo bloque guardado.
let profes = null;
if (process.env.PROFES_FIXTURE) profes = JSON.parse(readFileSync(process.env.PROFES_FIXTURE, "utf8"));
else if (URL_ && ANON) {
  try {
    const r = await fetch(`${URL_}/rest/v1/profesores_publicos?select=slug,nombre,pais_origen,precio_hora,rating,n_valoraciones,orden_manual,foto_url,especialidades`, { headers: { apikey: ANON, Authorization: `Bearer ${ANON}` } });
    if (r.ok) profes = await r.json(); else console.error("Home: profesores HTTP " + r.status);
  } catch (e) { console.error("Home: no pude leer profesores:", e.message); }
}
if (profes) {
  const semilla = new Date().toISOString().slice(0, 10);
  const azar = (p) => [...(semilla + p.slug)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const conFoto = profes.filter((p) => typeof p.foto_url === "string" && /^https:\/\//.test(p.foto_url));
  conFoto.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || (b.n_valoraciones ?? 0) - (a.n_valoraciones ?? 0) || (a.orden_manual ?? 999) - (b.orden_manual ?? 999) || azar(a) - azar(b));
  const top = conFoto.slice(0, 3);
  const nombre = (n) => { const t = String(n).trim(); return t === t.toUpperCase() ? t.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : t; };
  const corto = (n) => { const w = nombre(n).split(/\s+/); return w.length > 2 ? `${w[0]} ${w[w.length - 2]}` : w.join(" "); };
  const tarjeta = (p) => `<a class="pf" href="/profesores/${esc(p.slug)}/"><img src="${esc(p.foto_url)}" alt="Foto de ${esc(corto(p.nombre))}" loading="lazy" width="72" height="72"><div class="pf-b"><div class="pf-n">${esc(corto(p.nombre))}</div><div class="pf-s">${esc(p.pais_origen || "")}${(p.especialidades || [])[0] ? " · " + esc(p.especialidades[0]) : ""}</div></div><div class="pf-r"><b>€${Number(p.precio_hora).toLocaleString("es-ES", { maximumFractionDigits: 2 })}<small>/hora</small></b><span>${p.rating != null ? `★ ${Number(p.rating).toFixed(1)} (${p.n_valoraciones})` : "Profesor nuevo"}</span></div></a>`;
  if (top.length === 3) html = reemplazar(html, "PROFES", top.map(tarjeta).join(""));
  console.log(`Home: ${top.length} profesores destacados.`);
}

writeFileSync("index.html", html);
