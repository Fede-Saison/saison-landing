// Vista previa (WhatsApp, Facebook, etc.) de los enlaces /postuler?o=<id> de ofertas privadas.
// Los crawlers no ejecutan JS: por cada enlace se genera la imagen 1200x630 y una copia de postuler/index.html con las etiquetas og:*.
// Vercel sirve esa copia solo cuando el enlace trae ese ?o= (reglas "has" en vercel.json: agregar una por cada oferta nueva).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { ogCard } from "./og-card.mjs";

const SITE = "https://www.saisonfr.com";
const LINKS = [
  { id: "4251c4ad-42b3-4efd-926b-2d017887bad8", slug: "demi-chef-morzine",
    titulo: "Demi-Chef de Partie Froid", lugar: "Morzine",
    kicker: "Offre saisonnière · Morzine", linea: "Environ 2 500 € brut/mois", chip: "Logement inclus",
    pie: "Postulez en 2 minutes, sans compte.",
    desc: "Hôtel-restaurant familial à Morzine, jusqu’au 31 mars 2027. Logement inclus. Postulez en 2 minutes, sans créer de compte." },
];

mkdirSync("og/postuler", { recursive: true });
const base = readFileSync("postuler/index.html", "utf8");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
for (const l of LINKS) {
  writeFileSync(`og/postuler/${l.slug}.png`, await ogCard({ kicker: l.kicker, titulo: l.titulo, linea: l.linea, chip: l.chip, pie: l.pie }));
  const titulo = `Postuler : ${l.titulo}, ${l.lugar} | Saison`;
  const url = `${SITE}/postuler/?o=${l.id}`, img = `${SITE}/og/postuler/${l.slug}.png`;
  const tags = `<meta name="description" content="${esc(l.desc)}"><meta property="og:type" content="website"><meta property="og:site_name" content="Saison"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(l.desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${img}">`;
  const html = base.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(titulo)}</title>`).replace("</head>", tags + "</head>");
  writeFileSync(`postuler/${l.slug}.html`, html);
}
console.log(`OG postuler: ${LINKS.length} enlace(s).`);
