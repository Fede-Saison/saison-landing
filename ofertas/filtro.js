// Filtro "solo con alojamiento" en los listados (sin dependencias)
(function () {
  var b = document.getElementById("tog-aloj"), list = document.getElementById("of-list"), cnt = document.getElementById("of-count");
  if (!b || !list) return;
  var base = cnt ? cnt.textContent : "";
  b.addEventListener("click", function () {
    var on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    var n = 0;
    list.querySelectorAll(".ocard").forEach(function (c) { var ok = !on || c.getAttribute("data-aloj") === "1"; c.hidden = !ok; if (ok) n++; });
    if (cnt) cnt.textContent = on ? n + (n === 1 ? " oferta con alojamiento" : " ofertas con alojamiento") : base;
  });
})();
