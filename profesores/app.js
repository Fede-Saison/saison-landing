// Cliente: hidrata listado/ficha con datos frescos y maneja la reserva
import { cardHTML, fichaHTML, esc } from "./render.mjs";
const C = window.SAISON_DIR || {};
const rest = (q) => fetch(`${C.url}/rest/v1/profesores_publicos?${q}`, { headers: { apikey: C.anon, Authorization: `Bearer ${C.anon}` } }).then((r) => r.json());
const orden = (a, b) => (b.rating ?? -1) - (a.rating ?? -1) || (a.orden_manual ?? 999) - (b.orden_manual ?? 999) || a.nombre.localeCompare(b.nombre);

async function listado() {
  const box = document.getElementById("cards");
  if (!box) return;
  if (!C.url) { initFiltros(); return; }
  try {
    const data = await rest("select=*");
    if (!Array.isArray(data)) { initFiltros(); return; }
    data.sort(orden);
    box.innerHTML = data.length ? data.map(cardHTML).join("") : '<p class="empty">Estamos sumando profesores. Volvé pronto.</p>';
    initFiltros();
  } catch (e) { initFiltros(); /* queda el HTML prerenderizado */ }
}
function initFiltros() {
  const sel = (id) => document.getElementById(id);
  if (!sel("f-pais")) return;
  const cards = [...document.querySelectorAll(".pcard")];
  const paises = [...new Set(cards.map((c) => c.dataset.pais).filter(Boolean))].sort();
  sel("f-pais").innerHTML = '<option value="">País</option>' + paises.map((p) => `<option>${esc(p)}</option>`).join("");
  const aplicar = () => {
    const pa = sel("f-pais").value, pr = sel("f-precio").value, ni = sel("f-nivel").value;
    let n = 0;
    cards.forEach((c) => {
      const ok = (!pa || c.dataset.pais === pa) && (!pr || Number(c.dataset.precio) <= Number(pr)) && (!ni || c.dataset.nivel.split(",").includes(ni));
      c.style.display = ok ? "" : "none";
      if (ok) n++;
    });
    ["f-pais", "f-precio", "f-nivel"].forEach((i) => sel(i).classList.toggle("activo", !!sel(i).value));
    const cnt = sel("count"); if (cnt) cnt.textContent = `${n} ${n === 1 ? "profesor" : "profesores"}`;
    const box = sel("cards"); let msg = box.querySelector(".sin-res");
    if (!n && !msg) { box.insertAdjacentHTML("beforeend", '<p class="sin-res">Ningún profesor cumple esos filtros. Probá quitando alguno.</p>'); }
    else if (n && msg) msg.remove();
  };
  ["f-pais", "f-precio", "f-nivel"].forEach((i) => sel(i).addEventListener("change", aplicar));
  aplicar();
}

async function ficha() {
  const host = document.getElementById("ficha-host");
  if (!host) return;
  let slug = host.dataset.slug;
  if (!slug) { slug = location.pathname.replace(/\/$/, "").split("/").pop(); }
  if (!host.dataset.prerendered) {
    const d = await rest(`select=*&slug=eq.${encodeURIComponent(slug)}`);
    if (!d[0]) { host.innerHTML = '<div class="ficha"><p class="empty">No encontramos a este profesor. <a href="/profesores/">Ver el directorio</a></p></div>'; return; }
    host.innerHTML = fichaHTML(d[0]);
    document.title = `Clases de francés con ${d[0].nombre} · Saison`;
  }
  const f = document.getElementById("reserva");
  if (!f) return;
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = f.querySelector("button"), err = document.getElementById("err");
    err.textContent = ""; btn.disabled = true;
    try {
      const r = await fetch(`${C.url}/functions/v1/profesores-checkout`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug: f.dataset.slug, email: f.email.value, nombre: f.nombre.value, consent: f.consent.checked }) });
      const j = await r.json();
      if (!r.ok || !j.url) throw new Error(j.error || "error");
      location.href = j.url;
    } catch (x) { err.textContent = "No pudimos iniciar el pago. Revisá tu email e intentá de nuevo."; btn.disabled = false; }
  });
}

async function gracias() {
  const host = document.getElementById("gracias-host");
  if (!host) return;
  const t = new URLSearchParams(location.search).get("t");
  const call = (body) => fetch(`${C.url}/functions/v1/profesores-reserva`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(async (r) => ({ status: r.status, j: await r.json() }));
  if (!t) { host.innerHTML = '<div class="box"><h2>Link inválido</h2><p>Volvé al <a href="/profesores/">directorio</a>.</p></div>'; return; }
  let r, intentos = 0;
  do {
    r = await call({ token: t });
    if (r.j.estado === "pagada") break;
    host.innerHTML = '<div class="box"><h2>Confirmando tu pago…</h2><p>Puede tardar unos segundos. No cierres esta página.</p></div>';
    await new Promise((s) => setTimeout(s, 3000));
  } while (++intentos < 20);
  if (r.j.estado !== "pagada") { host.innerHTML = '<div class="box"><h2>Todavía no vemos tu pago</h2><p>Si ya pagaste, recargá esta página en un minuto. Guardá este link: es tu acceso.</p></div>'; return; }
  const c = r.j.contacto || {}, wa = String(c.whatsapp || "").replace(/[^\d]/g, "");
  host.innerHTML = `<div class="box"><h2>¡Listo! Ya podés coordinar tu primera clase</h2>
  <p>Este es el contacto de <b>${esc(r.j.profesor)}</b>:</p>
  <p style="margin:12px 0">${wa ? `<a class="big" href="https://wa.me/${wa}" rel="noopener">Escribir por WhatsApp</a>` : ""}${c.email ? `<a class="big" style="background:#0A3AF2;color:#fff" href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ""}</p>
  <p class="nota">Guardá esta página: es tu acceso a este contacto y a la valoración. Las clases siguientes las acordás directamente con tu profesor.</p></div>
  <div class="box" id="valorar"></div>`;
  const v = document.getElementById("valorar");
  if (r.j.ya_valoro) { v.innerHTML = "<h2>Gracias por tu valoración</h2>"; return; }
  if (!r.j.puede_valorar) { v.innerHTML = "<h2>Valoración</h2><p>Cuando hayas tomado tu clase, volvé a este link para valorarla. Se habilita 24 horas después del pago.</p>"; return; }
  let p = 0;
  v.innerHTML = `<h2>¿Cómo fue tu primera clase?</h2><div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-n="${n}" aria-label="${n} estrellas">★</button>`).join("")}</div><textarea maxlength="500" placeholder="Comentario (opcional)"></textarea><button class="btn" id="enviar" disabled>Enviar valoración</button><div class="msg-err" id="verr"></div>`;
  const stars = [...v.querySelectorAll(".stars button")];
  stars.forEach((b) => b.addEventListener("click", () => { p = Number(b.dataset.n); stars.forEach((s) => s.classList.toggle("on", Number(s.dataset.n) <= p)); v.querySelector("#enviar").disabled = false; }));
  v.querySelector("#enviar").addEventListener("click", async () => {
    const x = await call({ token: t, accion: "valorar", puntaje: p, comentario: v.querySelector("textarea").value });
    if (x.j.ok) v.innerHTML = "<h2>¡Gracias! Tu valoración ayuda a otros alumnos.</h2>"; else v.querySelector("#verr").textContent = "No pudimos guardar tu valoración.";
  });
}
listado(); ficha(); gracias();
