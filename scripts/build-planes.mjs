// Genera /planes/index.html (pagina estatica, rama landing-v2).
import { writeFileSync } from "node:fs";
import { esc, SITE } from "../profesores/render.mjs";
const APP = "https://app.saisonfr.com";
const planes = [
  { n: "Gratis", p: "€0", s: "sin límite de tiempo", d: "Probá la app sin pagar nada.", l: ["Ver y filtrar todas las ofertas", "Calculadora de sueldo y guía de puestos", "Francés de supervivencia", "Una carta de presentación por día", "Subir tu CV para empleadores"], b: "Empezar gratis", h: `${APP}/?utm_source=planes` },
  { n: "Pase Saisonnier", p: "€8", s: "pago único · 90 días de acceso", d: "Para quien busca por su cuenta.", l: ["Todo lo del plan Gratis", "Cartas ilimitadas", "Seguimiento de todas tus ofertas", "4 plantillas de CV editables + guía descargable", "Checklist de contrato, partida y llegada", "Alertas por email y comunidad de saisonniers"], b: "Empezar ahora", h: `${APP}/?utm_source=planes` },
  { n: "Ayuda a medida", p: "€20", s: "pago único · precio por servicio", d: "Elegí el impulso que tu candidatura necesita hoy.", l: ["Opción A: optimización de tu CV al formato francés", "Opción B: asesoría 1 a 1, 45 min por videollamada", "Incluye el Pase Saisonnier de regalo. Si ya lo tenés, cada servicio cuesta €12"], b: "Elegir servicio", h: `${APP}/?utm_source=planes` },
  { n: "Programa Saisonniers", p: "€100", s: "pago único · verano 2027", d: "Para ir sobre seguro y sentirte acompañado.", l: ["Todo lo del Pase Saisonnier (90 días)", "Asesoría inicial con Federico", "Optimización completa de tu CV en francés", "Hoja de ruta personalizada", "Revisión de tu contrato", "Soporte por WhatsApp y email hasta que firmes (máx. 45 días)"], b: "Más información", h: "/programa-saisonniers.html", hot: true },
];
const T = [
  ["Ver y filtrar ofertas con alojamiento", "Sí", "Sí", "Sí *", "Sí"],
  ["Carta de presentación en francés", "1 por día", "Ilimitadas", "Ilimitadas *", "Ilimitadas"],
  ["Seguimiento de ofertas y checklists", "No", "Sí", "Sí *", "Sí"],
  ["Comunidad de saisonniers", "No", "Sí", "Sí *", "Sí"],
  ["Optimización de tu CV en francés", "No", "No", "Opción A", "Sí"],
  ["Asesoría con Federico (videollamada)", "No", "No", "Opción B, 45 min", "Inicial + soporte"],
  ["Hoja de ruta personalizada", "No", "No", "No", "Sí"],
  ["Revisión de contrato", "No", "No", "No", "Sí"],
  ["Soporte por WhatsApp y email hasta firmar", "No", "No", "No", "Sí"],
];
const cards = planes.map((x) => `<article class="plan${x.hot ? " hot" : ""}"><h2>${esc(x.n)}</h2><p class="pd">${esc(x.d)}</p><div class="pp">${x.p}</div><div class="ps">${esc(x.s)}</div><ul>${x.l.map((i) => `<li>${esc(i)}</li>`).join("")}</ul><a class="btn-cta" href="${x.h}">${esc(x.b)}</a></article>`).join("");
const tabla = `<div class="tw"><table class="sim cmp"><thead><tr><th>Incluye</th><th>Gratis</th><th>Pase (€8)</th><th>A medida (€20)</th><th>Programa (€100)</th></tr></thead><tbody>${T.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div><p class="sim-n">* Vía el Pase Saisonnier de regalo incluido en Ayuda a medida.</p>`;
const porque = `<section class="of-texto" style="margin-top:44px"><h2>Por qué cobramos lo que cobramos</h2><p>Los programas de acompañamiento para trabajar una temporada en el exterior suelen cobrar USD 800 o más. Nosotros creemos que nadie debería endeudarse para venir a trabajar: el Programa Saisonniers cuesta €100, pago único.</p></section>`;
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Planes y precios · Pago único, sin suscripción · Saison</title>
<meta name="description" content="Gratis, Pase Saisonnier €8, ayuda a medida €20 y Programa Saisonniers €100. Todos son pago único: ninguno se renueva solo.">
<link rel="canonical" href="${SITE}/planes/"><meta name="robots" content="index,follow">
<link rel="icon" href="/favicon.ico"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/profesores/style.css"><link rel="stylesheet" href="/ofertas/style.css">
<style>.plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px;margin:8px 0 36px}.plan{background:#fff;border:1px solid var(--border);border-radius:18px;padding:24px;display:flex;flex-direction:column}.plan.hot{border:2px solid var(--cobalt)}.plan h2{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:22px;letter-spacing:-.03em}.pd{font-size:14px;color:var(--muted);margin:6px 0 14px;min-height:40px}.pp{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:40px;letter-spacing:-.04em}.ps{font-size:13px;color:var(--muted);margin-bottom:16px}.plan ul{list-style:none;padding:0;margin:0 0 20px;display:flex;flex-direction:column;gap:9px;font-size:14.5px;line-height:1.45;flex:1}.plan li::before{content:"✓ ";color:var(--cobalt);font-weight:700}.tw{overflow-x:auto}.cmp th,.cmp td{white-space:nowrap}.cmp tbody th{font-weight:500;color:var(--night);font-size:14.5px}</style>
</head><body><nav><a href="/" class="logo"><div class="logo-grid"><span></span><span></span><span></span><span></span></div><span class="logo-name">Saison</span></a><div style="display:flex;align-items:center;gap:20px"><a href="/ofertas/" class="nav-back">Ofertas</a><a href="/planes/" class="nav-back">Planes</a><a href="/programa-saisonniers.html" class="nav-back">Programa</a><a href="/nosotros/" class="nav-back">Nosotros</a><a href="/faq/" class="nav-back">FAQ</a><a href="/blog" class="nav-back">Blog</a><a href="/employeurs" class="nav-back">Employeurs</a><a href="${APP}/?utm_source=planes" class="nav-cta">Entrar gratis</a></div></nav>
<main class="of-wrap" style="max-width:1120px"><h1>Elegí cuánta ayuda querés. Todos son pago único.</h1><p class="of-lead">Necesitás poder trabajar en Francia (pasaporte UE, titre de séjour o VVT). Saison no tramita visas. Ninguna opción es suscripción: no se renueva sola.</p><div class="plans">${cards}</div><h2 style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:26px;letter-spacing:-.03em;margin-bottom:10px">Qué incluye cada uno</h2>${tabla}${porque}</main>
<footer><div class="ft-bottom"><span>© 2026 Saison.</span><span><a href="/faq/">FAQ</a> · <a href="/terminos.html">Términos</a> · <a href="/privacidad.html">Privacidad</a></span></div></footer></body></html>`;
writeFileSync("planes/index.html", html); console.log("planes/index.html listo");
