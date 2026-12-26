import test from "node:test"; import assert from "node:assert/strict"; import { cargar, plano, ejemplo } from "./cargar.mjs";
const P = cargar("leer", "figuras");
const doc = P.leer(ejemplo()).documento;
const objeto = (capa, i = 0) => doc.layers.find((l) => l.name === capa).kind.children[i];
const poli = (pts, closed = true) => ({ subpaths: [{ anchors: pts.map((p) => ({ p })), closed }] });
const estrella = (n, r1, r2) => poli(Array.from({ length: 2 * n }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / n, r = i % 2 ? r2 : r1; return [200 + r * Math.cos(a), 100 + r * Math.sin(a)]; }));
const nodo = (path, live, extra) => ({ kind: { type: "path", path, live, ...extra } });
const aplicar = (t, [x, y]) => { const a = (t.rotacion * Math.PI) / 180, X = (x * t.escala[0]) / 100, Y = (y * t.escala[1]) / 100; return [t.posicion[0] + X * Math.cos(a) - Y * Math.sin(a), t.posicion[1] + X * Math.sin(a) + Y * Math.cos(a)]; };
const casi = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} ≠ ${b}`);

test("estrella sin redondeo", () => {
  const r = plano(P.figura(nodo(estrella(7, 150, 60), { shape: "star", r1: 150, r2: 60, points: 7, xf: [1, 0, 0, 1, 200, 100] }), {}));
  assert.deepEqual(r.geometrias, [{ tipo: "star", estrella: true, puntos: 7, externo: 150, interno: 60, redondeoExterno: 0, redondeoInterno: 0 }]);
  assert.deepEqual(r.transform, { posicion: [200, 100], escala: [100, 100], rotacion: 0 }); assert.deepEqual(r.avisos, []);
});
test("polígono sin redondeo", () => {
  const pts = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 3; return [50 * Math.cos(a), 50 * Math.sin(a)]; });
  const g = P.figura(nodo(poli(pts), { shape: "polygon", radius: 50, sides: 6, xf: [1, 0, 0, 1, 0, 0] }), {}).geometrias[0];
  assert.equal(g.estrella, false); assert.equal(g.puntos, 6); assert.equal(g.externo, 50);
});
test("nariz: trazado exacto o estrella aproximada", () => {
  const a = plano(P.figura(objeto("Nose"), {})); assert.equal(a.geometrias[0].tipo, "path"); assert.match(a.avisos[0], /redondead/);
  const g = plano(P.figura(objeto("Nose"), { estrellasRedondeadas: true })).geometrias[0];
  assert.equal(g.tipo, "star"); assert.equal(g.puntos, 3); assert.ok(g.redondeoExterno > 0 && g.redondeoExterno <= 100); assert.equal(g.redondeoInterno, 0);
});
test("rectángulo reflejado intercambia esquinas", () => {
  const k = 0.5522847498, w = 100, h = 60, r = [5, 10, 15, 20], X = (x) => 300 - x;
  const an = (p, i, o) => ({ p: [X(p[0]), p[1]], ...(i && { in: [X(i[0]), i[1]] }), ...(o && { out: [X(o[0]), o[1]] }) });
  const c = 1 - k, anchors = [an([0, r[0]], null, [0, r[0] * c]), an([r[0], 0], [r[0] * c, 0]), an([w - r[1], 0], null, [w - r[1] * c, 0]), an([w, r[1]], [w, r[1] * c]), an([w, h - r[2]], null, [w, h - r[2] * c]), an([w - r[2], h], [w - r[2] * c, h]), an([r[3], h], null, [r[3] * c, h]), an([0, h - r[3]], [0, h - r[3] * c])];
  const f = plano(P.figura(nodo({ subpaths: [{ anchors, closed: true }] }, { shape: "rectangle", w, h, radii: r, xf: [-1, 0, 0, 1, 300, 0] }), {}));
  assert.deepEqual(f.geometrias, [{ tipo: "rect", size: [100, 60], esquinas: [10, 5, 20, 15] }]);
  assert.deepEqual(f.transform, { posicion: [250, 30], escala: [100, 100], rotacion: 0 });
});
test("todas las figuras del personaje conservan su posición", () => {
  let rect = 0, elipse = 0;
  for (const l of doc.layers) for (const n of l.kind.children) {
    const v = n.kind.live; if (!v) continue; const f = plano(P.figura(n, {})), g = f.geometrias[0];
    if (v.shape === "rectangle") rect += g.tipo === "rect"; else if (v.shape === "ellipse") elipse += g.tipo === "ellipse"; else continue;
    assert.ok(f.transform.escala.every((e) => e > 0));
    const [w, h] = g.size, mias = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map((p) => aplicar(f.transform, p));
    const xs = [], ys = []; for (const a of n.kind.path.subpaths[0].anchors) { xs.push(a.p[0]); ys.push(a.p[1]); }
    casi(Math.min(...mias.map((p) => p[0])), Math.min(...xs)); casi(Math.max(...mias.map((p) => p[1])), Math.max(...ys));
  }
  assert.equal(rect, 12); assert.equal(elipse, 4);
});
test("porción de elipse, esquina no redonda y trazado libre son trazados", () => {
  const p = poli([[0, 0], [10, 0], [10, 10]]);
  for (const live of [{ shape: "ellipse", w: 10, h: 10, pie: [0, 90], xf: [1, 0, 0, 1, 0, 0] }, { shape: "rectangle", w: 10, h: 10, radii: [3, 0, 0, 0], kinds: ["Chamfer", "Round", "Round", "Round"], xf: [1, 0, 0, 1, 0, 0] }, undefined])
    assert.equal(P.figura(nodo(p, live), {}).geometrias[0].tipo, "path");
  const t = plano(P.figura(nodo({ subpaths: [{ anchors: [{ p: [1, 2], out: [4, 2] }, { p: [9, 2], in: [9, 0] }], closed: false }] }), {})).geometrias[0];
  assert.deepEqual(t, { tipo: "path", vertices: [[1, 2], [9, 2]], entradas: [[0, 0], [0, -2]], salidas: [[3, 0], [0, 0]], cerrado: false });
});
test("compuesto y puntos del formato 1", () => {
  const h = (x) => ({ kind: { type: "path", path: poli([[x, 0], [x + 5, 0], [x, 5]]) } });
  assert.equal(P.figura({ kind: { type: "compound", children: [h(0), h(9)] } }, {}).geometrias.length, 2);
  const v1 = { subpaths: [{ anchors: [{ p: { x: 1, y: 2 }, in: { x: 1, y: 2 }, out: { x: 3, y: 2 } }, { p: { x: 5, y: 2 } }], closed: false }] };
  assert.deepEqual(plano(P.figura(nodo(v1), {})).geometrias[0].salidas, [[2, 0], [0, 0]]);
});
test("si los parámetros no coinciden manda el trazado visible", () => {
  const f = P.figura(nodo(poli([[0, 0], [50, 0], [50, 50], [0, 50]]), { shape: "rectangle", w: 90, h: 50, radii: [0, 0, 0, 0], xf: [1, 0, 0, 1, 0, 0] }), {});
  assert.equal(f.geometrias[0].tipo, "path"); assert.equal(f.avisos.length, 1);
});
test("figura inclinada es trazado", () => assert.equal(P.figura(nodo(poli([[0, 0], [10, 0], [15, 10], [5, 10]]), { shape: "rectangle", w: 10, h: 10, radii: [0, 0, 0, 0], xf: [1, 0, 0.5, 1, 0, 0] }), {}).geometrias[0].tipo, "path"));
