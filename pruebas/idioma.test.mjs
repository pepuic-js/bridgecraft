import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync, readdirSync, copyFileSync } from "node:fs"; import { join } from "node:path"; import { cargar } from "./cargar.mjs"; import { ejecutar } from "./cli.mjs"; import { conPanel } from "./sesion.mjs";
const SRC = new URL("../src/", import.meta.url), fuentes = readdirSync(SRC).filter((f) => f !== "idioma.js").map((f) => [f, readFileSync(new URL(f, SRC), "utf8")]);
const personaje = (dir) => copyFileSync(new URL("./ejemplos/Personaje Gris.vectorcraft", import.meta.url), join(dir, "v.vectorcraft"));
const LITERAL = /"(?:[^"\\]|\\.)*"/g, MARCADO = /(?:\bT\(|\/\*T\*\/ )("(?:[^"\\]|\\.)*")/g;
const usados = new Set(fuentes.flatMap(([, s]) => [...s.matchAll(MARCADO)].map((m) => JSON.parse(m[1]))));

test("todo texto del panel tiene traducción, con los mismos huecos, y no sobra ninguna", () => {
  const en = cargar().INGLES, claves = new Set(Object.keys(en)), huecos = (t) => [...new Set(t.match(/\{\d\}/g) || [])].sort().join();
  assert.ok(usados.size > 80); assert.deepEqual([...usados].filter((t) => !claves.has(t)), []); assert.deepEqual([...claves].filter((t) => !usados.has(t)), []);
  for (const [es, t] of Object.entries(en)) { assert.equal(huecos(t), huecos(es), es); assert.doesNotMatch(t, /[áéíóúñ«»¿¡]/i); }
});
test("no quedan textos en español fuera del diccionario", () => {
  for (const [f, s] of fuentes) {
    const resto = s.replace(MARCADO, "").replace(/^.*en los dos idiomas.*$/gm, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");
    for (const t of resto.match(LITERAL) || []) assert.ok(!/[áéíóúñ«»]/i.test(t) && !/[a-z]+ [a-z]+ [a-z]+/i.test(t), `${f}: ${t}`);
  }
});
test("T rellena huecos y cambia de idioma", () => {
  const B = cargar(); assert.equal(B.T("{0} capas traídas", 3), "3 capas traídas"); B.idioma = "en"; assert.equal(B.T("{0} capas traídas", 3), "3 layers imported"); assert.equal(B.T("«{0}»: {1}.", "$&", "{0}"), "“$&”: {0}.");
});
test("cambiar de idioma no renombra las capas sin nombre al actualizar", () => {
  const doc = JSON.stringify({ artboards: [], layers: [{ id: 7, kind: { type: "layer", children: [{ id: 8, appearance: { items: [{ kind: "fill", paint: { type: "solid", color: { model: "rgb", r: 1, g: 0, b: 0 } } }] }, kind: { type: "path", path: { subpaths: [{ closed: true, anchors: [[0, 0], [9, 0], [9, 9]].map((p) => ({ p })) }] } } }] } }] });
  const n = ejecutar(`var B=BridgeCraft,d=function(){return ${doc}},l,r=[];B.traer(B.convertir(d(),{}),"/a",null);l=app.project.activeItem.layer(1);r.push(l.name);B.idioma="en";B.actualizar(B.convertir(d(),{}),"/a",null);r.push(l.name);
    var e=d();e.layers[0].name="Cara";B.actualizar(B.convertir(e,{}),"/a",null);r.push(l.name);return r;`);
  assert.deepEqual(n, ["Capa 7", "Capa 7", "Cara"]);
});
const poner = (l) => `__call("prefs.set", { key: "general.language", value: "${l}" });`;
test("panel", { concurrency: 4 }, async (t) => { await Promise.all([
  t.test("sigue el idioma elegido en EffectCraft", () => conPanel(personaje, (p) => { p.casa(p.estado(), /Elige un archivo/); p.casa(p.ayuda("traerTodas"), /^Traer todas/); }, [], poner("es"))),
  t.test("con el idioma del sistema o uno sin traducir usa inglés, y todo sale en inglés", () => conPanel(personaje, (p) => {
    var es = /[áéíóúñ«»¿]|\b(capas?|todas|archivo|elige|marca|traer|nueva)\b/i, mirar = () => p.todos().forEach((c) => [c.text, c.helpTip].forEach((x) => { if (c.name !== "idioma" && !/Personaje/.test(x) && es.test(x || "")) throw new Error("en español: " + x); }));
    mirar(); p.pulsar("traerTodas"); p.casa(p.estado(), /Choose a file first/); p.elegir("v.vectorcraft"); mirar(); p.casa(p.estado(), /20 layers ready · 1 warning/); p.casa(p.avisos(), /“Nose”: .*rounded/); p.casa(p.filas()[0], /new$/);
    p.pulsar("traerSeleccion"); p.casa(p.estado(), /Tick/); p.marcar(0); p.pulsar("traerSeleccion"); p.casa(p.estado(), /1 layer imported/); p.casa(p.filas()[0], /added$/); mirar(); p.pulsar("actualizar"); p.casa(p.estado(), /1 layer updated/); mirar();
  }, [], poner("ja"))),
  t.test("el botón cambia el idioma, conserva marcas y lo recuerda", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.marcar(2); p.casa(p.ayuda("idioma"), /Cambiar a español/); p.pulsar("idioma"); p.casa(p.ayuda("idioma"), /Switch to English/); p.casa(p.estado(), /20 capas listas/); p.casa(p.avisos(), /«Nose»/); p.casa(p.ayuda("actualizar"), /marcada/); p.igual(p.marcadas(), 1); p.casa(p.filas()[0], /nueva$/);
    p.igual(app.settings.getSetting("BridgeCraft", "idioma"), "es"); p.pulsar("idioma"); p.casa(p.estado(), /20 layers ready/); p.igual(app.settings.getSetting("BridgeCraft", "idioma"), "auto"); // el del programa: vuelve a seguirlo
  }, [], "")),
  t.test("lo elegido con el botón manda sobre EffectCraft", () => conPanel(personaje, (p) => { p.casa(p.estado(), /Choose a/); }, [], poner("es") + 'app.settings.saveSetting("BridgeCraft", "idioma", "en");')),
  t.test("si EffectCraft no deja leer sus ajustes, abre en inglés", () => conPanel(personaje, (p) => { p.casa(p.estado(), /Choose a/); }, [], 'var __orig = __call; __call = function (c, a) { if (c === "prefs.get") throw new Error("no"); return __orig(c, a); };')),
]); });
