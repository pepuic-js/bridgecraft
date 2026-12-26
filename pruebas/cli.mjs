import { execFileSync } from "node:child_process"; import { mkdtempSync, writeFileSync, readFileSync, existsSync, readdirSync } from "node:fs"; import { tmpdir } from "node:os"; import { join } from "node:path";
export const CLI = process.env.EFFECTCRAFT_CLI;
if (!CLI || !existsSync(CLI)) throw new Error("Define EFFECTCRAFT_CLI con la ruta de effectcraft-cli");
const fuente = (m) => readFileSync(new URL(`../src/${m}.js`, import.meta.url), "utf8");
export const carpeta = () => mkdtempSync(join(tmpdir(), "bridgecraft-"));
export function cli(args, dir = carpeta(), opc = {}) {
  return execFileSync(CLI, args, { cwd: dir, encoding: "utf8", timeout: 40000, maxBuffer: 1 << 28, env: { ...process.env, EFFECTCRAFT_CONFIG_DIR: join(dir, "cfg") }, ...opc });
}
// Ejecuta código con los módulos cargados; el valor de `return` vuelve como JSON.
export function ejecutar(codigo, dir = carpeta()) {
  const f = join(dir, "prueba.jsx");
  writeFileSync(f, ["idioma", "leer", "figuras", "pintura", "convertir", "escribir"].map(fuente).join("\n") + `\nJSON.stringify((function(){${codigo}\n})());`);
  const s = cli(["script", f], dir).trim(); return JSON.parse(JSON.parse(s.slice(s.lastIndexOf("\n") + 1)));
}
// Trae un documento convertido y devuelve la ruta del fotograma 0 dibujado sobre transparente.
export function fotograma(conv, dir = carpeta()) {
  const comp = ejecutar(`BridgeCraft.traer(${JSON.stringify(conv)}, "${dir}/prueba.vectorcraft", null); app.project.save(new File("${dir}/p.ecproj")); return app.project.activeItem.name;`, dir);
  cli(["render-frame", "--comp", comp, "--frame", "0", "--out", join(dir, "f.png"), "--transparent", join(dir, "p.ecproj")], dir); return join(dir, "f.png");
}
