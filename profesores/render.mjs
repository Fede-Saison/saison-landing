// Renderizado compartido: lo usa el build (Node) y el navegador
export const SITE = "https://www.saisonfr.com";
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const iniciales = (n) => esc(String(n || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join(""));
export const precio = (p) => `€${Number(p).toLocaleString("es-ES", { maximumFractionDigits: 2 })}`;
const tono = (n) => 1 + ([...String(n || "")].reduce((a, c) => a + c.charCodeAt(0), 0) % 4);
const fotoOk = (u) => typeof u === "string" && /^https:\/\//.test(u);
export function avatarHTML(p) {
  return fotoOk(p.foto_url)
    ? `<div class="avatar"><img src="${esc(p.foto_url)}" alt="Foto de ${esc(p.nombre)}" loading="lazy" width="120" height="120"></div>`
    : `<div class="avatar av-${tono(p.nombre)}" aria-hidden="true">${iniciales(p.nombre)}</div>`;
}
export function ratingHTML(p) {
  return p.rating != null
    ? `<span class="rating"><b>★</b> ${Number(p.rating).toFixed(1)} <span style="font-weight:500;color:var(--muted)">(${p.n_valoraciones})</span></span>`
    : `<span class="rating new">Profesor nuevo</span>`;
}
const sub = (p) => `${esc(p.pais_origen || "")}${p.pais_residencia ? " · vive en " + esc(p.pais_residencia) : ""}`;
export function cardHTML(p) {
  const esp = (p.especialidades || []).slice(0, 2);
  const niv = (p.niveles || []).length ? `<span class="chip soft">${esc((p.niveles || []).join(" · "))}</span>` : "";
  return `<a class="pcard" href="/profesores/${esc(p.slug)}/" data-pais="${esc(p.pais_origen)}" data-precio="${Number(p.precio_hora)}" data-nivel="${esc((p.niveles || []).join(","))}">
  <div class="pc-top">${avatarHTML(p)}<div><div class="pc-name">${esc(p.nombre)}</div><div class="pc-sub">${sub(p)}</div></div></div>
  <div class="chips">${esp.map((x) => `<span class="chip">${esc(x)}</span>`).join("")}${niv}</div>
  <div class="pc-foot">${ratingHTML(p)}<div class="pc-price">${precio(p.precio_hora)}<small>/hora</small></div></div></a>`;
}
const chips = (arr) => (arr || []).map((x) => `<span class="chip">${esc(x)}</span>`).join("");
const lock = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="3"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`;
export function fichaHTML(p) {
  const fila = (t, h) => (h ? `<dt>${t}</dt><dd>${h}</dd>` : "");
  const c = (arr) => ((arr || []).length ? `<div class="chips">${chips(arr)}</div>` : "");
  const nombre1 = esc(String(p.nombre).split(" ")[0]);
  return `<div class="ficha">
<div class="crumb"><a href="/profesores/">← Todos los profesores</a></div>
<div class="f-grid"><div>
<div class="f-head">${avatarHTML(p)}<div><h1>${esc(p.nombre)}</h1><div class="pc-sub">${sub(p)}</div>${ratingHTML(p)}</div></div>
${p.presentacion ? `<p class="f-about">${esc(p.presentacion)}</p>` : ""}
<div class="f-facts"><dl>
${fila("Especialidad", c(p.especialidades))}${fila("Niveles", c(p.niveles))}${fila("Idiomas de la clase", c(p.idiomas))}${fila("Modalidad", c(p.modalidad))}${fila("Experiencia", p.experiencia ? `${esc(p.experiencia)} años dando clases` : "")}${fila("Disponibilidad", p.disponibilidad ? esc(p.disponibilidad) : "")}
</dl></div></div>
<form class="reserva" id="reserva" data-slug="${esc(p.slug)}">
<div class="r-price">${precio(p.precio_hora)}<small> / hora</small></div>
<p class="r-note">Pagás solo la primera clase, por Saison. Las siguientes las acordás directo con ${nombre1}. Si no responde en 7 días hábiles, te ponemos en contacto con otro profe de igual o menor tarifa.</p>
<div class="locked">${lock}<div><div class="l-t">Contacto de ${nombre1}</div><div class="l-m">+•• ••• ••• •••• · ••••@••••</div></div></div>
<input type="text" name="nombre" placeholder="Tu nombre" aria-label="Tu nombre" autocomplete="name" maxlength="100">
<input type="email" name="email" placeholder="Tu email" aria-label="Tu email" autocomplete="email" required>
<label class="consent"><input type="checkbox" name="consent" required><span>Quiero recibir el contacto ahora mismo y acepto que, una vez entregado, no hay devolución. Ver <a href="/terminos.html#directorio" target="_blank" rel="noopener">condiciones</a>.</span></label>
<button class="btn" type="submit">Reservar primera clase · ${precio(p.precio_hora)}</button>
<div class="msg-err" id="err" role="alert"></div>
<p class="legal">Cuando se confirma el pago, se desbloquea el contacto. Los profesores son independientes y no trabajan para Saison.</p>
</form></div></div>`;
}
export function jsonLdFicha(p) {
  const o = { "@context": "https://schema.org", "@type": "Service", name: `Clases de francés con ${p.nombre}`, serviceType: "Clases de francés online", provider: { "@type": "Person", name: p.nombre }, areaServed: "Online", offers: { "@type": "Offer", price: String(p.precio_hora), priceCurrency: "EUR" } };
  if (p.rating != null && p.n_valoraciones >= 3) o.aggregateRating = { "@type": "AggregateRating", ratingValue: String(p.rating), reviewCount: String(p.n_valoraciones) };
  if (fotoOk(p.foto_url)) o.provider.image = p.foto_url;
  return JSON.stringify(o);
}
