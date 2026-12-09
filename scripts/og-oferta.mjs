// Imagen 1200x630 para compartir una oferta (WhatsApp, Facebook, LinkedIn). Solo usa titulo, lugar, region y alojamiento:
// nunca nombre de establecimiento, email ni sueldo.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const require = createRequire(import.meta.url);
const f = (pkg, file) => readFileSync(require.resolve(`${pkg}/files/${file}`));
const FONTS = [
  { name: "Bricolage", data: f("@fontsource/bricolage-grotesque", "bricolage-grotesque-latin-800-normal.woff"), weight: 800, style: "normal" },
  { name: "Hanken", data: f("@fontsource/hanken-grotesk", "hanken-grotesk-latin-500-normal.woff"), weight: 500, style: "normal" },
  { name: "Hanken", data: f("@fontsource/hanken-grotesk", "hanken-grotesk-latin-600-normal.woff"), weight: 700, style: "normal" },
];
const h = (type, style, children) => ({ type, props: { style: { display: "flex", ...style }, children } });

export async function ogOferta({ titulo, localidad, region, alojamiento }) {
  const lugar = [localidad, region && region !== "Otras" ? region : ""].filter(Boolean).join(" · ");
  const t = String(titulo).length > 48 ? 64 : 80;
  const tree = h("div", { width: 1200, height: 630, background: "#F5F3EC", flexDirection: "column", justifyContent: "space-between", padding: 64, fontFamily: "Hanken" }, [
    h("div", { alignItems: "center", gap: 14 }, [
      h("div", { width: 44, height: 44, flexWrap: "wrap", gap: 5 }, [0, 1, 2, 3].map((i) => h("div", { width: 19, height: 19, borderRadius: 4, background: "#0A3AF2", opacity: [1, .55, .3, .12][i] }, ""))),
      h("div", { fontFamily: "Bricolage", fontWeight: 800, fontSize: 40, color: "#0B1426", letterSpacing: -1 }, "Saison"),
    ]),
    h("div", { flexDirection: "column", gap: 22 }, [
      h("div", { fontSize: 30, fontWeight: 500, color: "#5B6577" }, "Trabajo de temporada en Francia"),
      h("div", { fontFamily: "Bricolage", fontWeight: 800, fontSize: t, lineHeight: 1.02, color: "#0B1426", letterSpacing: -2 }, titulo),
      h("div", { alignItems: "center", gap: 18, marginTop: 6 }, [
        h("div", { fontSize: 36, fontWeight: 700, color: "#0A3AF2" }, lugar),
        ...(alojamiento ? [h("div", { fontSize: 26, fontWeight: 700, color: "#0A2FC0", background: "#E3EAFF", padding: "10px 22px", borderRadius: 999 }, "Alojamiento incluido")] : []),
      ]),
    ]),
    h("div", { justifyContent: "space-between", alignItems: "center", borderTop: "2px solid rgba(11,20,38,.12)", paddingTop: 26 }, [
      h("div", { fontSize: 28, fontWeight: 500, color: "#3A4558" }, "Mirá la oferta. Registrate gratis solo para postular."),
      h("div", { fontSize: 28, fontWeight: 700, color: "#fff", background: "#0A3AF2", padding: "14px 28px", borderRadius: 12 }, "saisonfr.com"),
    ]),
  ]);
  const svg = await satori(tree, { width: 1200, height: 630, fonts: FONTS });
  return new Resvg(svg).render().asPng();
}
