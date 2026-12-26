import { readFileSync } from "node:fs";
import vm from "node:vm";
export function cargar(...modulos) {
  const c = vm.createContext({});
  for (const m of ["idioma", ...modulos]) vm.runInContext(readFileSync(new URL(`../src/${m}.js`, import.meta.url), "utf8"), c, { filename: m });
  return c.BridgeCraft;
}
export const plano = (v) => JSON.parse(JSON.stringify(v));
export const ejemplo = () => readFileSync(new URL("./ejemplos/Personaje Gris.vectorcraft", import.meta.url)).toString("latin1");
