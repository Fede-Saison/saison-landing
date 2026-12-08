// Genera /nosotros/index.html (rama landing-v2).
import { writeFileSync } from "node:fs";
import { esc, SITE } from "../profesores/render.mjs";
const APP = "https://app.saisonfr.com";
const rev = [["Me ayudaron en todo desde el CV hasta a postular... y en menos de dos semanas conseguí un buen empleo.", "Daniela E.", "España"], ["Federico es un crack, siempre te despeja todas las dudas.", "Christian S.", "Uruguay"], ["Súper proactivo, hubo recomendaciones y se despejaron las dudas.", "Celmira C.", "Perú"], ["Estoy trabajando en un hotel de 4 estrellas, siendo mi primera vez en Europa.", "Camila G.", "Argentina"], ["Acompañamiento real, amistoso y descontracturado en el día a día.", "Abraham C.", "Argentina"], ["La app es súper intuitiva, toma 5 min registrarse y tiene mucha info piola.", "Micaela", "Argentina"]];
const ld = { "@context": "https://schema.org", "@type": "Organization", name: "Saison", url: SITE, description: "Plataforma en español de ofertas de trabajo de temporada en Francia, con alojamiento incluido.", founder: { "@type": "Person", name: "Federico Alberti", jobTitle: "Fundador" } };
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Quiénes somos · Federico, fundador de Saison</title>
<meta name="description" content="Federico Alberti lleva 4 años trabajando por temporadas en Francia. Creó Saison para que otros hispanohablantes lleguen sin tropezar ni perder sus ahorros.">
<link rel="canonical" href="${SITE}/nosotros/"><meta name="robots" content="index,follow">
<link rel="icon" href="/favicon.ico"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/profesores/style.css"><link rel="stylesheet" href="/ofertas/style.css">
<style>.ph{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:22px 0 10px}.ph figure{margin:0}.ph img{width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:16px;display:block}.ph figcaption{font-size:13px;color:var(--muted);margin-top:6px}.rv{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:14px}.rv blockquote{margin:0;background:#fff;border:1px solid var(--border);border-radius:16px;padding:20px;font-size:16px;line-height:1.55}.rv cite{display:block;font-style:normal;font-size:13.5px;color:var(--muted);margin-top:12px}@media(max-width:560px){.ph{grid-template-columns:1fr}}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head>
<body><nav><a href="/" class="logo"><div class="logo-grid"><span></span><span></span><span></span><span></span></div><span class="logo-name">Saison</span></a><div style="display:flex;align-items:center;gap:24px"><a href="/ofertas/" class="nav-back">Ofertas</a><a href="/programa-saisonniers.html" class="nav-back">Programa</a><a href="${APP}/?utm_source=nosotros" class="nav-cta">Entrar gratis</a></div></nav>
<main class="of-wrap"><p class="of-crumb">Soy Federico, fundador de Saison</p><h1>Sé lo que es llegar sin saber por dónde empezar.</h1>
<p class="of-lead">Llevo 4 años trabajando por temporadas y viviendo en Francia, entre la Costa Azul y los Alpes. Antes de eso, pasé por Estados Unidos, Italia y Suiza.</p>
<p class="det-desc" style="max-width:62ch">Llevo 10 años migrando y sé lo que es llegar a un país nuevo sin red de contactos y tener que resolver todo solo. De esa experiencia nació Saison, con la idea de ayudar a otros a hacer el mismo camino sin tropezar ni perder sus ahorros en el proceso.</p>
<div class="ph"><figure><img src="/fede-verano.webp" alt="Federico en Saint-Tropez, temporada de verano 2025" loading="lazy"><figcaption>Saint-Tropez, verano 2025</figcaption></figure><figure><img src="/fede-invierno.webp" alt="Federico esquiando en Courchevel, temporada de invierno 2024" loading="lazy"><figcaption>Courchevel, invierno 2024</figcaption></figure></div>
<h2 style="font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:28px;letter-spacing:-.03em;margin-top:40px">Esto dicen ustedes sobre Saison.</h2><div class="rv">${rev.map((r) => `<blockquote>“${esc(r[0])}”<cite>${esc(r[1])} · ${esc(r[2])}</cite></blockquote>`).join("")}</div>
<div class="cta-box"><div><div class="cta-t">Mirá las ofertas sin cuenta.</div><p>Creá tu cuenta gratis cuando quieras postular.</p></div><a class="btn-cta" href="/ofertas/">Ver ofertas</a></div></main>
<footer><div class="ft-bottom"><span>© 2026 Saison.</span><span><a href="/faq/">FAQ</a> · <a href="/terminos.html">Términos</a> · <a href="/privacidad.html">Privacidad</a></span></div></footer></body></html>`;
writeFileSync("nosotros/index.html", html); console.log("nosotros/index.html listo");
