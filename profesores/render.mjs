// Renderizado compartido: lo usa el build (Node) y el navegador
export const SITE = "https://www.saisonfr.com";
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const iniciales = (n) => esc(String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join(""));
export const precio = (p) => `€${Number(p).toLocaleString("es-ES", { maximumFractionDigits: 2 })}`;

export function ratingHTML(p) {
  return p.rating != null
    ? `<span class="rating">★ ${Number(p.rating).toFixed(1)} · ${p.n_valoraciones} valoraciones</span>`
    : `<span class="rating new">Profesor nuevo</span>`;
}
export function cardHTML(p) {
  const esp = (p.especialidades || [])[0] || "";
  const niv = (p.niveles || []).join(" · ");
  return `<a class="pcard" href="/profesores/${esc(p.slug)}/" data-pais="${esc(p.pais_origen)}" data-precio="${Number(p.precio_hora)}" data-nivel="${esc((p.niveles || []).join(","))}">
  <div class="pc-top"><div class="avatar">${iniciales(p.nombre)}</div><div><div class="pc-name">${esc(p.nombre)}</div><div class="pc-sub">${esc(p.pais_origen || "")}${p.pais_residencia ? " · vive en " + esc(p.pais_residencia) : ""}</div></div><div class="pc-price">${precio(p.precio_hora)}<small>/h</small></div></div>
  <div class="pc-esp">${esc(esp)}${niv ? " · " + esc(niv) : ""}</div>${ratingHTML(p)}</a>`;
}
const chips = (arr) => (arr || []).map((x) => `<span class="chip">${esc(x)}</span>`).join("");
export function fichaHTML(p) {
  const sec = (t, h) => (h ? `<div class="f-sec"><h2>${t}</h2>${h}</div>` : "");
  return `<div class="ficha">
<div class="crumb"><a href="/profesores/">← Todos los profesores</a></div>
<div class="f-head"><div class="avatar">${iniciales(p.nombre)}</div><div><h1>${esc(p.nombre)}</h1><div class="pc-sub">${esc(p.pais_origen || "")}${p.pais_residencia ? " · vive en " + esc(p.pais_residencia) : ""}</div>${ratingHTML(p)}</div></div>
<div class="f-price">${precio(p.precio_hora)}<small> por hora</small></div>
${sec("Sobre mí", p.presentacion ? `<p>${esc(p.presentacion)}</p>` : "")}
${sec("Especialidad", chips(p.especialidades) && `<div class="chips">${chips(p.especialidades)}</div>`)}
${sec("Niveles que enseña", chips(p.niveles) && `<div class="chips">${chips(p.niveles)}</div>`)}
${sec("Idiomas de las clases", chips(p.idiomas) && `<div class="chips">${chips(p.idiomas)}</div>`)}
${sec("Modalidad", chips(p.modalidad) && `<div class="chips">${chips(p.modalidad)}</div>`)}
${sec("Experiencia", p.experiencia ? `<p>${esc(p.experiencia)} años dando clases</p>` : "")}
${sec("Disponibilidad", p.disponibilidad ? `<p>${esc(p.disponibilidad)}</p>` : "")}
<form class="reserva" id="reserva" data-slug="${esc(p.slug)}">
<h2>Reservá tu primera clase · ${precio(p.precio_hora)}</h2>
<p>Pagás la primera clase por Saison. Cuando se confirma el pago, te mostramos el contacto de ${esc(String(p.nombre).split(" ")[0])} para coordinar día y hora. Las clases siguientes las acordás directamente con él o ella.</p>
<input type="text" name="nombre" placeholder="Tu nombre" autocomplete="name" maxlength="100">
<input type="email" name="email" placeholder="Tu email" autocomplete="email" required>
<button class="btn" type="submit">Reservar primera clase · ${precio(p.precio_hora)}</button>
<div class="msg-err" id="err" role="alert"></div>
<p class="legal">Los profesores son independientes y no trabajan para Saison. Al continuar aceptás los <a href="/terminos.html">términos</a>.</p>
</form></div>`;
}
export function jsonLdFicha(p) {
  const o = { "@context": "https://schema.org", "@type": "Service", name: `Clases de francés con ${p.nombre}`, serviceType: "Clases de francés online", provider: { "@type": "Person", name: p.nombre }, areaServed: "Online", offers: { "@type": "Offer", price: String(p.precio_hora), priceCurrency: "EUR" } };
  if (p.rating != null && p.n_valoraciones >= 3) o.aggregateRating = { "@type": "AggregateRating", ratingValue: String(p.rating), reviewCount: String(p.n_valoraciones) };
  return JSON.stringify(o);
}
