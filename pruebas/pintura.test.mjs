import test from "node:test"; import assert from "node:assert/strict"; import { cargar, plano } from "./cargar.mjs";
const P = cargar("pintura"), L = [0, 0, 100, 50];
const rgb = (r, g, b) => ({ model: "rgb", r, g, b });
const pintar = (...items) => plano(P.pintura({ items }, L));
const relleno = (paint, extra) => ({ kind: "fill", paint, ...extra });
const grad = (kind, extra = {}, gx = {}) => ({ type: "gradient", gradient: { kind, stops: [{ offset: 0, color: rgb(1, 0, 0) }, { offset: 1, color: rgb(0, 0, 1), opacity: 0.5 }], ...gx }, ...extra });
const KIND = { linear: "Linear", radial: "Radial" };
test("sólido con opacidad", () => assert.deepEqual(pintar(relleno({ type: "solid", color: rgb(0.1, 0.2, 0.3) }, { opacity: 0.5 })), { pinturas: [{ tipo: "fill", color: [0.1, 0.2, 0.3], opacidad: 50, fusion: "Normal" }], avisos: [] }));
test("otros modelos de color avisan", () => {
  for (const [c, e] of [[{ model: "cmyk", c: 0, m: 1, y: 1, k: 0 }, [1, 0, 0]], [{ model: "gray", k: 0.9 }, [0.1, 0.1, 0.1]], [{ model: "lab", l: 100, a: 0, b: 0 }, [1, 1, 1]]]) {
    const r = pintar(relleno({ type: "solid", color: c })); r.pinturas[0].color.forEach((v, i) => assert.ok(Math.abs(v - e[i]) < 0.01, `${c.model} ${v}`)); assert.equal(r.avisos.length, 1);
  }
});
test("sin pintura, oculta o de grosor cero no llega", () => assert.equal(pintar(relleno({ type: "none" }), relleno({ type: "solid", color: rgb(0, 0, 0) }, { visible: false }), { kind: "stroke", paint: { type: "solid", color: rgb(0, 0, 0) }, width: 0 }).pinturas.length, 0));
test("lineal colocado y automático", () => {
  const a = pintar(relleno(grad(KIND.linear, { geom: { start: [1, 2], end: [3, 4] } }))).pinturas[0];
  assert.deepEqual([a.tipo, a.radial, a.inicio, a.fin], ["gfill", false, [1, 2], [3, 4]]);
  assert.deepEqual(a.colores, { colors: [[0, [1, 0, 0, 1]], [1, [0, 0, 1, 1]]], opacities: [[0, 1], [1, 0.5]] });
  const b = pintar(relleno(grad(KIND.linear, { angle: 0 }))).pinturas[0]; assert.deepEqual([b.inicio, b.fin], [[0, 25], [100, 25]]);
  const c = pintar(relleno(grad(KIND.radial))).pinturas[0]; assert.deepEqual([c.radial, c.inicio, c.fin], [true, [50, 25], [100, 25]]);
});
test("punto medio añade parada", () => {
  const g = grad(KIND.linear); g.gradient.stops[0].midpoint = 0.25;
  assert.deepEqual(pintar(relleno(g)).pinturas[0].colores.colors[1], [0.25, [0.5, 0, 0.5, 1]]);
});
test("radial ovalado o descentrado avisa", () => { for (const x of [{ aspect: 0.5 }, { focal: [1, 1] }]) { const r = pintar(relleno(grad(KIND.radial, { geom: { start: [0, 0], end: [9, 0], ...x } }))); assert.equal(r.pinturas[0].radial, true); assert.equal(r.avisos.length, 1); } });
test("degradados sin equivalente", () => { for (const k of ["Conic", "Diamond", "Freeform", "Contour"]) { const r = pintar(relleno(grad(k))); assert.equal(r.pinturas[0].tipo, "fill"); assert.deepEqual(r.pinturas[0].color, [1, 0, 0]); assert.equal(r.avisos.length, 1); } });
test("patrón se omite con aviso", () => { const r = pintar(relleno({ type: "pattern", pattern: "x" })); assert.equal(r.pinturas.length, 0); assert.match(r.avisos[0], /patrón/); });
test("trazo completo", () => {
  const r = pintar({ kind: "stroke", paint: { type: "solid", color: rgb(0, 0, 0) }, width: 8, cap: "Round", join: "Bevel", miter_limit: 5, align: "Inside", dash: { pattern: [1, 2, 3, 4, 5, 6], offset: 7 } });
  assert.deepEqual(r.pinturas[0], { tipo: "stroke", color: [0, 0, 0], opacidad: 100, fusion: "Normal", grosor: 8, extremo: 1, union: 2, limite: 5, guiones: [1, 2, 3, 4, 5, 6], desfase: 7 }); assert.equal(r.avisos.length, 1);
  assert.deepEqual(pintar({ kind: "stroke", paint: { type: "solid", color: rgb(0, 0, 0) }, width: 1, dash: { pattern: [4] } }).pinturas[0].guiones, [4, 4]);
});
test("orden: lo último pintado va primero", () => assert.deepEqual(pintar(relleno({ type: "solid", color: rgb(1, 0, 0) }), relleno({ type: "solid", color: rgb(0, 1, 0) })).pinturas[0].color, [0, 1, 0]));

test("guion de longitud cero (puntos) no desaparece", () => { const g = pintar({ kind: "stroke", paint: { type: "solid", color: rgb(0, 0, 0) }, width: 6, cap: "Round", dash: { pattern: [0, 20] } }).pinturas[0].guiones; assert.ok(g[0] > 0 && g[0] <= 0.1); assert.equal(g[1], 20); });
