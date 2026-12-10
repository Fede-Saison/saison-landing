// Imagenes para compartir de /profesores/, /planes/ y el Programa (1200x630).
// planes-v2.png y programa-v2.png se versionan: correr `node scripts/og-especiales.mjs` si cambian textos o precios.
// ogProfesores la usa build-profesores.mjs en cada build, con el precio minimo real.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import satori from "satori";
import { Resvg } from "@resvg/resvg-js";

const require = createRequire(import.meta.url);
const f = (p, n, name, weight) => ({ name, weight, style: "normal", data: readFileSync(require.resolve(`@fontsource/${p}/files/${p}-latin-${n}-normal.woff`)) });
const fonts = [f("bricolage-grotesque",800,"B",800), f("hanken-grotesk",600,"H",600), f("dm-mono",500,"M",500)];
const C = { cob: "#0A3AF2", night: "#0B1426", bone: "#F5F3EC" };
const h = (style, children) => ({ type: "div", props: { style: { display: "flex", ...style }, children } });
const logo = (c) => h({ alignItems: "center", gap: 14 }, [
  h({ width: 47, height: 47, flexWrap: "wrap", gap: 5 }, [1,.6,.35,.15].map(o => h({ width: 21, height: 21, borderRadius: 3, background: c, opacity: o }, ""))),
  h({ fontFamily: "B", fontSize: 44, color: c, letterSpacing: -1 }, "Saison")]);
const B = (t, size, color, extra = {}) => h({ fontFamily: "B", fontSize: size, lineHeight: 1.02, letterSpacing: -size / 30, color, ...extra }, t);
const png = async (tree) => new Resvg(await satori(tree, { width: 1200, height: 630, fonts })).render().asPng();

export async function ogProfesores({ desde }) {
const silueta = (bg, fg) => h({ width: 86, height: 86, borderRadius: 999, background: bg, flexDirection: "column", alignItems: "center", justifyContent: "flex-end", overflow: "hidden" }, [
  h({ width: 30, height: 30, borderRadius: 999, background: fg, marginBottom: 6 }, ""),
  h({ width: 56, height: 30, borderRadius: "28px 28px 0 0", background: fg }, ""),
]);
const carta = (pais, precio, bg, fg, ml) => h({ width: 480, marginLeft: ml, background: "#fff", borderRadius: 5, padding: "22px 28px", alignItems: "center", gap: 22 }, [
  silueta(bg, fg),
  h({ width: 190, flexDirection: "column", gap: 12 }, [
    h({ width: 170, height: 18, borderRadius: 999, background: "rgba(11,20,38,.16)" }, ""),
    h({ fontFamily: "M", fontSize: 21, color: "#5B6577" }, pais),
  ]),
  h({ flexGrow: 1, justifyContent: "flex-end" }, [B(`€${precio}`, 52, C.night)]),
]);
const tree = h({ width: 1200, height: 630, background: C.bone }, [
  h({ width: 600, height: 630, flexDirection: "column", justifyContent: "space-between", padding: "54px 0 54px 56px" }, [
    logo(C.cob),
    h({ flexDirection: "column" }, [B("Profesores", 90, C.night), B("de francés", 90, C.night), B("online.", 90, C.cob)]),
    h({ alignSelf: "flex-start", fontFamily: "H", fontSize: 34, color: "#fff", background: C.cob, padding: "14px 28px", borderRadius: 999 }, `Desde €${desde} la hora`),
  ]),
  h({ width: 600, height: 630, flexDirection: "column", justifyContent: "center", gap: 16 }, [
    carta("FRANCIA", 15, C.cob, "#fff", 40),
    carta("ARGENTINA", 7, C.night, C.bone, 70),
    carta("MÉXICO", 12, "#E3EAFF", C.cob, 40),
    h({ width: 480, marginLeft: 70, height: 96, background: C.night, borderRadius: 5, alignItems: "center", justifyContent: "center" }, [B("Elegí el tuyo", 40, C.bone)]),
  ]),
]);
  return png(tree);
}

export async function ogPlanes() {
const planes = [["€0","Gratis","Ver ofertas y postular",190,"#1B2740",C.bone],["€8","Pase","Cartas ilimitadas, CVs, guías, checklists, etc.",240,"#25365C",C.bone],["€20","A medida","CV o asesoría",285,C.bone,C.night],["€100","Programa Saisonniers","Acompañamiento completo hasta que firmes tu contrato",335,C.cob,"#fff"]];
const tree = h({ width: 1200, height: 630, background: C.night, flexDirection: "column", justifyContent: "space-between", padding: "48px 56px 0" }, [
  h({ justifyContent: "space-between", alignItems: "center" }, [logo(C.bone), h({ fontFamily: "H", fontSize: 28, color: "#8FA5FF" }, "Pago único, sin suscripción")]),
  B("Elegí cuánta ayuda querés.", 64, C.bone),
  h({ alignItems: "flex-end", gap: 14 }, planes.map(([precio, nombre, que, alto, bg, fg]) =>
    h({ width: 261, height: alto, background: bg, borderRadius: "5px 5px 0 0", flexDirection: "column", padding: "20px 22px" }, [
      B(precio, 68, fg),
      h({ fontFamily: "B", fontSize: nombre.length > 10 ? 23 : 30, color: fg, marginTop: 6 }, nombre),
      h({ fontFamily: "H", fontSize: 23, lineHeight: 1.25, color: fg, opacity: .85, marginTop: 8 }, que),
    ]))),
]);
  return png(tree);
}

export async function ogPrograma() {
const pasos = ["Asesoría inicial", "CV en francés", "Hoja de ruta", "Revisión de contrato"];
const tree = h({ width: 1200, height: 630, background: C.cob }, [
  h({ width: 680, height: 630, flexDirection: "column", justifyContent: "space-between", padding: "54px 0 54px 56px" }, [
    logo(C.bone),
    h({ flexDirection: "column" }, [
      h({ fontFamily: "M", fontSize: 24, color: C.bone, marginBottom: 20 }, "PROGRAMA SAISONNIERS · VERANO 2027"),
      B("Te acompañamos", 70, C.bone), B("hasta que firmes", 70, C.bone), B("tu contrato.", 70, C.bone),
    ]),
    h({ flexDirection: "column", gap: 10 }, [
      h({ alignSelf: "flex-start", fontFamily: "H", fontSize: 30, color: C.cob, background: C.bone, padding: "12px 24px", borderRadius: 999 }, "€100 · Cupos limitados"),
      h({ fontFamily: "H", fontSize: 22, color: C.bone, opacity: .8 }, "Soporte de hasta 45 días"),
    ]),
  ]),
  h({ width: 456, height: 630, marginLeft: 8, flexDirection: "column", justifyContent: "center", gap: 14 }, pasos.map((t, i) =>
    h({ height: 112, background: C.bone, borderRadius: 5, alignItems: "center", gap: 20, padding: "0 24px" }, [
      B(`0${i + 1}`, 40, C.cob), B(t, 31, C.night),
    ]))),
]);
  return png(tree);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  writeFileSync("og/paginas/planes-v2.png", await ogPlanes());
  writeFileSync("og/paginas/programa-v2.png", await ogPrograma());
  writeFileSync("og/paginas/profesores-v2.png", await ogProfesores({ desde: 5 })); // respaldo si el build no puede leer los profes
}
