// Une los módulos en un solo panel: node construir.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const u = (p) => new URL(p, import.meta.url);
export const panel = () => "// BridgeCraft 1.1.0 — trae capas de VectorCraft y PhotoCraft a EffectCraft. Generado por construir.mjs.\n" +
  "/*\n" + readFileSync(u("LICENSE"), "utf8") + "*/\n" +
  ["idioma", "leer", "figuras", "pintura", "convertir", "escribir", "dibujo", "panel"].map((m) => readFileSync(u(`src/${m}.js`), "utf8")).join("\n");
if (process.argv[1] === u("").pathname || process.argv[1]?.endsWith("construir.mjs")) { mkdirSync(u("dist"), { recursive: true }); writeFileSync(u("dist/BridgeCraft.jsx"), panel()); }
