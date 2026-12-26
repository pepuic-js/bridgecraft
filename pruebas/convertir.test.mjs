import test from "node:test"; import assert from "node:assert/strict"; import { cargar, plano, ejemplo } from "./cargar.mjs";
const P = cargar("leer", "figuras", "pintura", "convertir");
const personaje = P.leer(ejemplo()).documento;
const fill = { items: [{ kind: "fill", paint: { type: "solid", color: { model: "rgb", r: 1, g: 0, b: 0 } } }] };
let id = 100;
const cuadro = (x, y, extra = {}) => ({ id: id++, appearance: fill, kind: { type: "path", path: { subpaths: [{ anchors: [[x, y], [x + 10, y], [x + 10, y + 20], [x, y + 20]].map((p) => ({ p })), closed: true }] } }, ...extra });
const capa = (name, children, extra = {}, k = {}) => ({ id: id++, name, kind: { type: "layer", children, ...k }, ...extra });
const doc = (...layers) => ({ artboards: [{ rect: { x0: 100, y0: 50, x1: 500, y1: 350 } }], layers });
const conv = (...l) => plano(P.convertir(doc(...l), {}));
const cuenta = (c, tipo) => c.capas.flatMap((k) => k.grupos).flatMap((g) => g.geometrias).filter((g) => g.tipo === tipo).length;

test("personaje", () => {
  const c = plano(P.convertir(personaje, {})), d = plano(P.convertir(personaje, { estrellasRedondeadas: true }));
  assert.deepEqual([c.ancho, c.alto, c.capas.length, c.capas[0].nombre, c.capas[19].nombre], [1920, 1080, 20, "Nose", "Left Leg"]);
  assert.deepEqual([cuenta(c, "rect"), cuenta(c, "ellipse"), cuenta(c, "star"), cuenta(d, "star")], [12, 4, 0, 1]);
});
test("coordenadas desde la mesa y centro del dibujo", () => {
  const c = conv(capa("A", [cuadro(110, 70)])); assert.deepEqual(c.capas[0].centro, [15, 30]); assert.deepEqual([c.ancho, c.alto], [400, 300]);
  assert.deepEqual(c.capas[0].grupos[0].geometrias[0].vertices[0], [10, 20]);
});
test("mesa como lista [x0,y0,x1,y1] y documento sin mesa", () => {
  const d = doc(capa("A", [cuadro(0, 0)])); d.artboards = []; const c = P.convertir(d, {}); assert.ok(c.ancho > 0 && c.alto > 0);
});
test("grupos y subcapas anidados, el de encima primero", () => {
  const c = conv(capa("A", [cuadro(100, 50), { id: 7, name: "Dedos", opacity: 0.5, blend: "Multiply", kind: { type: "group", children: [cuadro(100, 50, { name: "abajo" }), cuadro(100, 50, { name: "arriba" })] } }, capa("Sub", [cuadro(100, 50)])]));
  const g = c.capas[0].grupos; assert.equal(g[0].nombre, "Sub"); assert.deepEqual([g[1].nombre, g[1].opacidad, g[1].fusion], ["Dedos", 50, "Multiply"]); assert.deepEqual(g[1].hijos.map((h) => h.nombre), ["arriba", "abajo"]);
});
test("capa oculta, bloqueada y vacía", () => {
  const c = conv(capa("V", []), capa("O", [cuadro(0, 0)], { visible: false, locked: true, opacity: 0.25, blend: "Screen" }));
  assert.equal(c.capas.length, 1); assert.deepEqual([c.capas[0].visible, c.capas[0].bloqueada, c.capas[0].opacidad, c.capas[0].fusion], [false, true, 25, "Screen"]);
  assert.ok(c.avisos.some((a) => a.includes("V") && a.includes("vacía")));
});
test("lo no admitido se omite y se nombra", () => {
  const casos = { text: /texto/, image: /imagen/, symbolinstance: /símbolo/, mesh: /malla/, blend: /fusión/, envelope: /envolvente/, rarezanueva: /rarezanueva/ };
  for (const [type, re] of Object.entries(casos)) { const a = conv(capa("Capa X", [cuadro(0, 0), { id: 1, name: "obj", kind: { type } }])); assert.equal(a.capas[0].grupos.length, 1); assert.match(a.avisos.join(), re); assert.match(a.avisos.join(), /Capa X/); }
  const r = conv(capa("C", [cuadro(0, 0), { id: 2, kind: { type: "group", clip: true, children: [cuadro(0, 0)] } }])); assert.equal(r.capas[0].grupos.length, 1); assert.match(r.avisos.join(), /máscara de recorte/);
  const e = conv(capa("E", [cuadro(0, 0, { appearance: { ...fill, effects: [{}] } }), cuadro(0, 0, { mask: {} }), cuadro(0, 0, { visible: false })])); assert.equal(e.capas[0].grupos.length, 1); assert.match(e.avisos.join(), /efecto/); assert.match(e.avisos.join(), /máscara de opacidad/); assert.match(e.avisos.join(), /oculto/);
});
test("capa recortada, guías y plantilla", () => {
  const g = cuadro(0, 0); g.kind.guide = true; const c = conv(capa("G", [g, cuadro(0, 0)]), capa("R", [cuadro(0, 0)], {}, { clip: true }), capa("T", [cuadro(0, 0)], {}, { template: true }));
  assert.deepEqual(c.capas.map((k) => k.nombre), ["G"]); assert.equal(c.capas[0].grupos.length, 1); assert.equal(c.avisos.length, 2);
});
test("regla de relleno", () => { const n = cuadro(0, 0); n.kind.rule = "EvenOdd"; assert.equal(conv(capa("A", [n])).capas[0].grupos[0].parImpar, true); });
test("degradado movido con la mesa", () => {
  const n = cuadro(110, 70, { appearance: { items: [{ kind: "fill", paint: { type: "gradient", gradient: { kind: "Linear", stops: [{ offset: 0, color: { model: "rgb", r: 1, g: 0, b: 0 } }] }, geom: { start: [110, 70], end: [120, 70] } } }] } });
  assert.deepEqual(conv(capa("A", [n])).capas[0].grupos[0].pinturas[0].inicio, [10, 20]);
});
test("la fusión del único objeto sube a su capa; si hay varios se avisa", () => {
  const a = conv(capa("Una", [cuadro(0, 0, { blend: "Multiply" })])); assert.equal(a.capas[0].fusion, "Multiply"); assert.equal(a.capas[0].grupos[0].fusion, "Normal"); assert.deepEqual(a.avisos, []);
  const b = conv(capa("Dos", [cuadro(0, 0), cuadro(0, 0, { blend: "Multiply" })])); assert.equal(b.capas[0].fusion, "Normal"); assert.equal(b.capas[0].grupos[0].fusion, "Normal"); assert.equal(b.capas[0].grupos[0].pinturas[0].fusion, "Multiply"); assert.match(b.avisos.join(), /Dos.*fusión/);
});

const dos = { items: [fill.items[0], { kind: "stroke", width: 4, paint: fill.items[0].paint }] };
test("opacidad conjunta: sube a la capa o se avisa; con una sola pintura queda en su sitio", () => {
  const a = conv(capa("A", [cuadro(0, 0, { opacity: 0.5, appearance: dos })], { opacity: 0.5 })); assert.deepEqual([a.capas[0].opacidad, a.capas[0].grupos[0].opacidad, a.avisos.length], [25, 100, 0]);
  const b = conv(capa("B", [cuadro(0, 0), cuadro(0, 0, { opacity: 0.5, appearance: dos })])); assert.equal(b.capas[0].grupos[0].opacidad, 50); assert.match(b.avisos.join(), /opacidad/);
  const c = conv(capa("C", [cuadro(0, 0, { opacity: 0.5 })])); assert.deepEqual([c.capas[0].opacidad, c.capas[0].grupos[0].opacidad, c.avisos.length], [100, 50, 0]);
});
test("fusión sin equivalente avisa de que no tiene efecto", () => assert.match(conv(capa("D", [cuadro(0, 0), cuadro(0, 0, { blend: "Multiply", appearance: dos })])).avisos.join(), /Multiply.*no tiene efecto/));
test("la elección de estrellas redondeadas se puede fijar por capa", () => {
  const nariz = personaje.layers.find((l) => l.name === "Nose").id, f = (o) => plano(P.convertir(personaje, o)).capas[0];
  const a = f({ estrellasRedondeadas: false, porCapa: { [nariz]: true } }); assert.equal(a.grupos[0].geometrias[0].tipo, "star"); assert.equal(a.redondeadas, true);
  const b = f({ estrellasRedondeadas: true, porCapa: { [nariz]: false } }); assert.equal(b.grupos[0].geometrias[0].tipo, "path"); assert.equal(b.redondeadas, false);
});
