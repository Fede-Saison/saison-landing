// Genera las imagenes fijas de las paginas principales en og/paginas/*.png (se versionan; correr a mano al cambiar textos).
import { mkdirSync, writeFileSync } from "node:fs";
import { ogCard } from "./og-card.mjs";
const P = {
  default: { titulo: "Trabajo de temporada en Francia, con alojamiento incluido.", pie: "Ofertas en español. Registrate gratis solo para postular." },
  planes: { kicker: "Planes", titulo: "Elegí cuánta ayuda querés.", linea: "Gratis, €8, €20 o €100", pie: "Por tu cuenta o con acompañamiento." },
  nosotros: { kicker: "Quiénes somos", titulo: "Hecho por quien ya hizo temporadas en Francia.", pie: "La historia detrás de Saison." },
  faq: { kicker: "Preguntas frecuentes", titulo: "Todo lo que necesitás saber para trabajar una temporada en Francia.", pie: "Respuestas claras, en español." },
  programa: { kicker: "Programa Saisonniers", titulo: "Acompañamiento hasta que firmes tu contrato.", linea: "Cupos limitados", pie: "Reservá una llamada gratuita de 15 minutos." },
  profesores: { kicker: "Clases de francés", titulo: "Aprendé francés para trabajar en Francia.", linea: "Profesores independientes", pie: "Compará y elegí según tu presupuesto." },
  blog: { kicker: "Blog Saison", titulo: "Historias de temporada. De saisonniers, para saisonniers.", pie: "Trámites, entrevistas y la plata real." },
  "employeurs-pvt": { kicker: "Guide employeur", titulo: "Embaucher un saisonnier en visa vacances-travail.", linea: "Sans autorisation de travail", pie: "Documents, vérification et DPAE en un coup d’œil." },
  employeurs: { kicker: "Recrutement saisonnier", titulo: "Des saisonniers internationaux, prêts à travailler.", linea: "Publier une offre est gratuit", pie: "Hôtellerie et restauration en France." },
  legal: { kicker: "Saison", titulo: "Términos y privacidad.", pie: "Cómo funciona Saison y cómo cuidamos tus datos." },
};
mkdirSync("og/paginas", { recursive: true });
for (const [k, v] of Object.entries(P)) writeFileSync(`og/paginas/${k}.png`, await ogCard(v));
console.log("Imagenes:", Object.keys(P).join(", "));
