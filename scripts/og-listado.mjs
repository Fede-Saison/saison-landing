// Imagen para compartir de /ofertas/ (1200x630). Se genera en cada build con las cifras reales. Las tarjetas son ejemplos de puesto y zona.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const require = createRequire(import.meta.url);
const f = (p, n, name, weight) => ({ name, weight, style: "normal", data: readFileSync(require.resolve(`@fontsource/${p}/files/${p}-latin-${n}-normal.woff`)) });
const fonts = [f("bricolage-grotesque",800,"B",800), f("hanken-grotesk",600,"H",600), f("dm-mono",500,"M",500)];
const C = { cob: "#0A3AF2", night: "#0B1426", bone: "#F5F3EC" };
const h = (style, children, type = "div", extra = {}) => ({ type, props: { style: { display: "flex", ...style }, children, ...extra } });
const logo = (c) => h({ alignItems: "center", gap: 14 }, [
  h({ width: 47, height: 47, flexWrap: "wrap", gap: 5 }, [1,.6,.35,.15].map(o => h({ width: 21, height: 21, borderRadius: 3, background: c, opacity: o }, ""))),
  h({ fontFamily: "B", fontSize: 44, color: c, letterSpacing: -1 }, "Saison")]);
// La cifra se redondea hacia abajo de a 50: sigue siendo cierta aunque las ofertas fluctuen entre deploys.
export const redondear = (n) => (n < 100 ? n : Math.floor(n / 50) * 50);
const cifra = (n) => (n < 100 ? "" : "+") + redondear(n).toLocaleString("de-DE");

export async function ogListado({ total, conAlojamiento }) {
const card = (t, lugar, x, op) => h({ width: 500, marginLeft: x, opacity: op, background: "#FFFFFF", borderRadius: 5, padding: "24px 30px", flexDirection: "column", gap: 14 }, [
  h({ fontFamily: "B", fontSize: 36, color: C.night, letterSpacing: -.5 }, t),
  h({ justifyContent: "space-between", alignItems: "center" }, [
    h({ fontFamily: "M", fontSize: 22, color: "#5B6577" }, lugar),
    h({ fontFamily: "H", fontSize: 21, color: C.cob, background: "#E3EAFF", padding: "7px 16px", borderRadius: 999 }, "Alojamiento"),
  ])]);
const tree = h({ width: 1200, height: 630, background: C.night }, [
  h({ width: 590, height: 630, flexDirection: "column", justifyContent: "space-between", padding: "54px 0 54px 60px" }, [
    logo(C.bone),
    h({ flexDirection: "column" }, [
      h({ fontFamily: "B", fontSize: total > 999 ? 160 : 190, lineHeight: .9, letterSpacing: total > 999 ? -7 : -10, color: C.bone }, cifra(total)),
      h({ fontFamily: "B", fontSize: 62, lineHeight: 1.05, letterSpacing: -2, color: C.bone, marginTop: 8 }, "ofertas en Francia"),
      h({ fontFamily: "H", fontSize: 36, color: "#8FA5FF", marginTop: 16 }, `${cifra(conAlojamiento)} con alojamiento incluido`),
    ]),
    h({ alignSelf: "flex-start", fontFamily: "H", fontSize: 30, color: "#fff", background: C.cob, padding: "16px 30px", borderRadius: 5 }, "Ver ofertas"),
  ]),
  h({ width: 610, height: 630, flexDirection: "column", justifyContent: "center", gap: 18 }, [
    card("Bartender", "COSTA AZUL", 50, 1),
    card("Cocinero/a de partida", "ALPES", 90, 1),
    card("Recepcionista", "CÓRCEGA", 50, 1),
  ]),
]);
  const svg = await satori(tree, { width: 1200, height: 630, fonts });
  return new Resvg(svg).render().asPng();
}
