// Filtro "solo con alojamiento" + "Ver mas" en los listados (sin dependencias)
(function () {
  var b = document.getElementById("tog-aloj"), list = document.getElementById("of-list"), cnt = document.getElementById("of-count"), mas = document.getElementById("of-mas");
  if (!list) return;
  var page = parseInt(list.getAttribute("data-page"), 10) || 120, limit = page, on = false;
  var cards = Array.prototype.slice.call(list.querySelectorAll(".ocard"));
  var base = cnt ? cnt.textContent : "";
  function render() {
    var match = 0, shown = 0;
    cards.forEach(function (c) {
      var ok = !on || c.getAttribute("data-aloj") === "1";
      if (ok) match++;
      var vis = ok && match <= limit;
      c.hidden = !vis;
      if (vis) shown++;
    });
    if (cnt) cnt.textContent = on ? match + (match === 1 ? " oferta con alojamiento" : " ofertas con alojamiento") : base;
    if (mas) mas.parentNode.hidden = match <= limit;
  }
  if (b) b.addEventListener("click", function () {
    on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on ? "true" : "false");
    limit = page; render();
  });
  if (mas) mas.addEventListener("click", function () { limit += page; render(); });
})();
