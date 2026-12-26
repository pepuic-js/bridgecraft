// Abre el panel como ventana flotante en un EffectCraft sin ventana y ejecuta DENTRO de él la función
// `guion(p)`. `p.pausa()` espera a que Node aplique el siguiente cambio de `cambios` en el disco; se
// avisan guardando el proyecto y creando un archivo. Sin ventana no hay diálogo: lo sustituye `p.elegir`.
import { spawn } from "node:child_process"; import { existsSync, writeFileSync } from "node:fs"; import { join } from "node:path"; import { CLI, carpeta } from "./cli.mjs"; import { panel } from "../construir.mjs";
function ayudante(DIR) {
  var elegido = null, w, n = 0;
  File.openDialog = function () { return elegido ? new File(elegido) : null; };
  app.project.save(new File(DIR + "/p.ecproj"));
  function buscar(c, k) { if (c.properties && c.properties.name === k) return c; for (var i = 0; i < (c.children || []).length; i++) { var r = buscar(c.children[i], k); if (r) return r; } return null; }
  var p = {
    dir: DIR, abrir: function () { w = Window.find("palette", "BridgeCraft"); },
    pulsar: function (k) { var c = buscar(w, k); if (c.type === "checkbox") c.value = !c.value; c.notify("onClick"); },
    elegir: function (f) { elegido = f && DIR + "/" + f; p.pulsar("elegir"); },
    hay: function (k) { var c = buscar(w, k); return !!c && c.visible !== false; }, ayuda: function (k) { return buscar(w, k).helpTip; }, control: function (k) { return buscar(w, k); },
    casillas: function () { return (buscar(w, "lista").children || []).filter(function (c) { return c.type === "checkbox"; }); },
    marcar: function (i) { var c = p.casillas()[i]; c.value = !c.value; c.notify("onClick"); }, marcadas: function () { return p.casillas().filter(function (c) { return c.value; }).length; },
    filas: function () { return (buscar(w, "lista").children || []).map(function (i) { return i.text; }); },
    estado: function () { return buscar(w, "estado").text; }, avisos: function () { return buscar(w, "avisos").text; },
    todos: function () { var r = []; (function f(c) { r.push(c); (c.children || []).forEach(f); })(w); return r; }, ventana: function () { return w; },
    capas: function () { var c = app.project.activeItem, r = []; if (c instanceof CompItem) for (var i = 1; i <= c.numLayers; i++) r.push(c.layer(i).name); return r; },
    deshacer: function () { __call("edit.undo", {}); },
    pausa: function () { n++; app.project.save(new File(DIR + "/pausa" + n + ".ecproj")); while (!new File(DIR + "/sigue" + n).exists); },
    igual: function (a, b) { a = JSON.stringify(a); b = JSON.stringify(b); if (a !== b) throw new Error("es " + a + ", se esperaba " + b); },
    casa: function (t, re) { if (!re.test(t)) throw new Error("«" + t + "» no casa con " + re); },
  };
  return p;
}
export function conPanel(preparar, guion, cambios = [], antes = 'app.settings.saveSetting("BridgeCraft", "idioma", "es");') { // `antes`: código previo a abrir el panel
  const dir = carpeta(), f = join(dir, "panel.jsx"); preparar(dir);
  writeFileSync(f, `var __p = (${ayudante})(${JSON.stringify(dir)});\n${antes}\n${panel()}\n__p.abrir();\n(${guion})(__p);\n"bien";`);
  return new Promise((si, no) => {
    const h = spawn(CLI, ["script", f], { cwd: dir, env: { ...process.env, EFFECTCRAFT_CONFIG_DIR: join(dir, "cfg") } }); let s = "", i = 0;
    h.stdout.on("data", (d) => (s += d)); h.stderr.on("data", (d) => (s += d));
    const reloj = setInterval(() => { if (i < cambios.length && existsSync(join(dir, `pausa${i + 1}.ecproj`))) { cambios[i++](dir); writeFileSync(join(dir, `sigue${i}`), ""); } }, 20), fin = setTimeout(() => h.kill(), 40000);
    h.on("close", (c) => { clearInterval(reloj); clearTimeout(fin); c === 0 && /bien/.test(s) ? si() : no(new Error(s.trim() || "sin respuesta")); });
  });
}
