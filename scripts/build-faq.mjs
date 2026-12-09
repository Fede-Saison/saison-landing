// Genera /faq/index.html (con FAQPage JSON-LD) desde faq/faq.json. Se ejecuta a mano o en el build.
import { readFileSync, writeFileSync } from "node:fs";
import { esc, SITE } from "../profesores/render.mjs";
const faqs = JSON.parse(readFileSync("faq/faq.json", "utf8"));
const APP = "https://app.saisonfr.com";
const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
const items = faqs.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("");
const html = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Preguntas frecuentes sobre trabajar en Francia · Saison</title>
<meta name="description" content="Visas, francés, sueldos, ahorro y precios: respuestas sobre trabajar una temporada en Francia con Saison.">
<link rel="canonical" href="${SITE}/faq/"><meta name="robots" content="index,follow">
<link rel="icon" href="/favicon.ico"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=Hanken+Grotesk:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/profesores/style.css"><link rel="stylesheet" href="/ofertas/style.css">
<style>.faq details{border-bottom:1px solid var(--border);padding:4px 0}.faq summary{font-family:'Bricolage Grotesque',sans-serif;font-weight:700;font-size:20px;letter-spacing:-.02em;padding:18px 0;cursor:pointer;list-style:none}.faq summary::-webkit-details-marker{display:none}.faq summary::after{content:"+";float:right;color:var(--cobalt)}.faq details[open] summary::after{content:"−"}.faq p{font-size:17px;line-height:1.65;color:rgba(11,20,38,.78);padding:0 0 20px;max-width:70ch}</style>
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script></head>
<body><nav><a href="/" class="logo"><div class="logo-grid"><span></span><span></span><span></span><span></span></div><span class="logo-name">Saison</span></a><div style="display:flex;align-items:center;gap:20px"><a href="/ofertas/" class="nav-back">Ofertas</a><a href="/planes/" class="nav-back">Planes</a><a href="/programa-saisonniers.html" class="nav-back">Programa</a><a href="/nosotros/" class="nav-back">Nosotros</a><a href="/faq/" class="nav-back">FAQ</a><a href="/blog" class="nav-back">Blog</a><a href="/employeurs" class="nav-back">Employeurs</a><a href="${APP}/?utm_source=faq" class="nav-cta">Entrar gratis</a></div></nav>
<main class="of-wrap"><h1>Preguntas frecuentes</h1><p class="of-lead">Todo sobre visas, francés, sueldos, ahorro y cómo funciona Saison.</p><div class="faq">${items}</div>
<div class="cta-box"><div><div class="cta-t">Mirá las ofertas sin cuenta.</div><p>Creá tu cuenta gratis cuando quieras postular.</p></div><a class="btn-cta" href="/ofertas/">Ver ofertas</a></div></main>
<footer><div class="ft-bottom"><span>© 2026 Saison.</span><span><a href="/terminos.html">Términos</a> · <a href="/privacidad.html">Privacidad</a></span></div></footer></body></html>`;
writeFileSync("faq/index.html", html);
console.log("faq/index.html listo:", faqs.length, "preguntas");
