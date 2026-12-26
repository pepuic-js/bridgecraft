import test from "node:test"; import assert from "node:assert/strict"; import { cargar, plano, ejemplo } from "./cargar.mjs"; import { ejecutar } from "./cli.mjs";
const P = cargar("leer", "figuras", "pintura", "convertir"), O = "/tmp/a|b/Personaje Gris.vectorcraft";
const documento = () => P.leer(ejemplo()).documento;
const J = JSON.stringify, conv = (d, o = {}) => J(plano(P.convertir(d, o)));
const capa = (d, n) => d.layers.find((l) => l.name === n), objeto = (d, n) => capa(d, n).kind.children[0];
const AYUDA = `function hoja(l,ruta){return ruta.reduce(function(g,k){return g.property(k)},l.property("ADBE Root Vectors Group"))}
 var FIG=[1,"ADBE Vectors Group",1,"ADBE Vectors Group",1], PIN=[1,"ADBE Vectors Group",2]; function capa(n){return app.project.activeItem.layer(n)} var O=${J(O)};`;
const correr = (c) => ejecutar(AYUDA + c);
const rgb = (r, g, b) => ({ model: "rgb", r, g, b });
const pts = (lista) => ({ subpaths: [{ anchors: lista.map((p) => ({ p })), closed: true }] });
const muestra = () => {
  const est = Array.from({ length: 14 }, (_, i) => { const a = -Math.PI / 2 + (Math.PI * i) / 7, r = i % 2 ? 60 : 150; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; });
  const g = (kind, geom) => ({ type: "gradient", geom, gradient: { kind, stops: [{ offset: 0, color: rgb(1, 0, 0) }, { offset: 1, color: rgb(0, 0, 1), opacity: 0.5 }] } });
  const e = (id, paint) => ({ id, name: "Misma", kind: { type: "layer", children: [{ id: id + 1, blend: "Multiply", appearance: { items: [{ kind: "fill", paint }, { kind: "stroke", width: 3, cap: "Round", paint: { type: "solid", color: rgb(0, 0, 0) }, dash: { pattern: [1, 2, 3, 4], offset: 5 } }] }, kind: { type: "path", path: pts(est), live: { shape: "star", r1: 150, r2: 60, points: 7, xf: [1, 0, 0, 1, 200, 200] } } }] } });
  return { artboards: [{ rect: { x0: 0, y0: 0, x1: 400, y1: 400 } }], layers: [e(1, g("Linear", { start: [50, 200], end: [350, 200] })), e(5, g("Radial", { start: [200, 200], end: [350, 200] }))] };
};
test("traer el personaje; un Deshacer lo quita todo; repetir no duplica", () => {
  const r = correr(`var c=${conv(documento())}; var r=BridgeCraft.traer(c,O,null), k=app.project.activeItem, n=[]; for(var i=1;i<=k.numLayers;i++) n.push(k.layer(i).name);
   var o={r:r.creadas,avisos:r.avisos,n:n,comp:[k.name,k.width,k.height,k.frameRate,k.duration], otra:BridgeCraft.traer(c,O,null).creadas, t:hoja(capa("Left Leg"),FIG).property("Size").value, pos:capa("Left Leg").position.value, anc:capa("Left Leg").anchorPoint.value};
   __call("edit.undo",{}); o.items=app.project.numItems; return o;`);
  assert.equal(r.r, 20); assert.deepEqual(r.avisos, []); assert.deepEqual([r.n.length, r.n[0], r.n[19], r.n[1]], [20, "Nose", "Left Leg", documento().layers[18].name]);
  assert.deepEqual(r.comp, ["Personaje Gris", 1920, 1080, 30, 10]); assert.equal(r.otra, 0); assert.ok(Math.abs(r.t[0] - 56) < 0.01); assert.deepEqual(r.pos, r.anc); assert.equal(r.items, 0);
});
test("estrella, degradados, guiones y fusión; nombres repetidos", () => {
  const r = correr(`BridgeCraft.traer(${conv(muestra())},O,null); var k=app.project.activeItem; return [1,2].map(function(i){var l=k.layer(i),f=hoja(l,FIG),t=hoja(l,PIN),g=hoja(l,[1,"ADBE Vectors Group",3]),d=t.property("ADBE Vector Stroke Dashes");
    return {n:l.name,p:f.property("Points").value,e:f.property("Outer Radius").value,i:f.property("Inner Radius").value,t:g.property("Type").value,ini:g.property("Start Point").value,c:__call("prop.get",{comp:k.id,layer:l.__id,prop:g.property("Colors").__uid}).value.v,
    g:t.property("Stroke Width").value,cap:t.property("Line Cap").value,d:[d.property("Dash").value,d.property("Gap").value,d.property("Dash 2").value,d.property("Gap 2").value,d.property("Offset").value],b:l.blendingMode===BlendingMode.MULTIPLY}});`);
  assert.deepEqual(r.map((x) => [x.n, x.p, x.e, x.i, x.t]), [["Misma", 7, 150, 60, 2], ["Misma", 7, 150, 60, 1]]);
  assert.deepEqual(r[0].c, { colors: [[0, [1, 0, 0, 1]], [1, [0, 0, 1, 1]]], opacities: [[0, 1], [1, 0.5]] });
  assert.deepEqual([r[1].ini, r[1].g, r[1].cap, r[1].d], [[50, 200], 3, 2, [1, 2, 3, 4, 5]]); assert.equal(r[1].b, true);
});
test("composición activa de otro tamaño: centrada; solo las capas pedidas", () => {
  const d = documento(), r = correr(`var k=app.project.items.addComp("Mía",2120,1280,1,5,24);k.openInViewer();var r=BridgeCraft.traer(${conv(d)},O,[${capa(d, "Head").id}]);var l=k.layer(1);return [r.creadas,k.numLayers,l.name,l.position.value[0]-l.anchorPoint.value[0],l.position.value[1]-l.anchorPoint.value[1]]`);
  assert.deepEqual(r.map((v) => (typeof v === "number" ? Math.round(v * 1e6) / 1e6 : v)), [1, 1, "Head", 100, 100]);
});
test("actualizar respeta la animación y el nombre propio, también con otra composición activa", () => {
  const d = documento(), e = documento(), o = objeto(e, "Brazo Izquierdo");
  o.appearance.items[0].paint.color = rgb(1, 0, 0); o.kind.live.w += 20; o.kind.path = pts([[0, 0]]); // se rehace abajo
  const { w, h, xf } = o.kind.live; o.kind.live.radii = [0, 0, 0, 0]; o.kind.path = pts([[0, 0], [w, 0], [w, h], [0, h]].map(([x, y]) => [xf[0] * x + xf[4], y + xf[5]]));
  capa(e, "Brazo Izquierdo").name = "Brazo I"; capa(e, "Head").name = "Cabeza";
  const r = correr(`BridgeCraft.traer(${conv(d)},O,null); var k=app.project.activeItem,l=k.layer("Brazo Izquierdo"); l.rotation.setValueAtTime(0,0); l.rotation.setValueAtTime(1,45); k.layer("Head").name="Mi cabeza"; k.layer("Body").locked=true;
   var a=[l.position.value,l.anchorPoint.value,l.rotation.numKeys]; app.project.items.addComp("Otra",10,10,1,1,30).openInViewer();
   var u=BridgeCraft.actualizar(${conv(e)},O,null); return {u:u,a:a,b:[l.position.value,l.anchorPoint.value,l.rotation.numKeys],s:hoja(l,FIG).property("Size").value,c:hoja(l,PIN).property("Color").value,n:[l.name,k.layer("Mi cabeza")?"ok":""],n2:k.numLayers,bloq:k.layer("Body").locked,una:BridgeCraft.actualizar(${conv(e)},O,null).avisos};`);
  assert.equal(r.u.actualizadas, 20); assert.deepEqual(r.u.avisos, []); assert.deepEqual(r.a, r.b); assert.ok(Math.abs(r.s[0] - w) < 1e-6); assert.deepEqual(r.c.slice(0, 3), [1, 0, 0]); assert.deepEqual(r.n, ["Brazo I", "ok"]); assert.equal(r.n2, 20); assert.equal(r.bloq, true); assert.deepEqual(r.una, []);
});
test("propiedad de forma animada: intacta y avisa", () => {
  const e = documento(); objeto(e, "Head").appearance.items[0].paint.color = rgb(0, 1, 0);
  const r = correr(`BridgeCraft.traer(${conv(documento())},O,null); var p=hoja(capa("Head"),PIN).property("Color"); p.setValueAtTime(0,[1,1,1]); p.setValueAtTime(1,[0,0,0]); var u=BridgeCraft.actualizar(${conv(e)},O,null); return [u.avisos,p.numKeys,p.valueAtTime(0,false)]`);
  assert.equal(r[0].length, 1); assert.match(r[0][0], /Head.*animada/); assert.equal(r[1], 2); assert.deepEqual(r[2].slice(0, 3), [1, 1, 1]);
});
test("cambio de estructura: reconstruye, o respeta la animación interna y las formas añadidas a mano", () => {
  const e = documento(); for (const n of ["Head", "Body", "Nose"]) capa(e, n).kind.children.push({ ...objeto(e, "Left eye"), id: 900 });
  const r = correr(`BridgeCraft.traer(${conv(documento())},O,null); hoja(capa("Body"),PIN).property("Opacity").setValueAtTime(0,50); capa("Nose").property("ADBE Root Vectors Group").addProperty("ADBE Vector Filter - Trim");
   var u=BridgeCraft.actualizar(${conv(e)},O,null); return [u.avisos,["Head","Body","Nose"].map(function(n){return capa(n).property("ADBE Root Vectors Group").numProperties})]`);
  assert.deepEqual(r[1], [2, 1, 2]); assert.equal(r[0].length, 2); assert.match(r[0].join(), /Nose.*a mano/); assert.match(r[0].join(), /Body.*estructura/);
});
test("capa borrada en origen se conserva", () => {
  const e = documento(); e.layers = e.layers.filter((l) => l.name !== "Head");
  const r = correr(`BridgeCraft.traer(${conv(documento())},O,null); var u=BridgeCraft.actualizar(${conv(e)},O,null); return [u.avisos,app.project.activeItem.numLayers]`);
  assert.equal(r[1], 20); assert.match(r[0][0], /Head.*conserva/);
});
test("un error a mitad deja el proyecto igual y no deshace trabajo anterior", () => {
  const c = plano(P.convertir(documento(), {})); c.capas[3].grupos[0].pinturas[0].tipo = "inexistente";
  const r = correr(`var k=app.project.items.addComp("Previa",100,100,1,1,30); k.openInViewer(); k.layers.addNull(); var e="", n0=[app.project.numItems,k.numLayers]; try{BridgeCraft.traer(${J(c)},O,null)}catch(x){e=String(x)} var n=[app.project.numItems,k.numLayers]; var v=${conv(documento())}; v.capas=v.capas.map(function(q){q.fusion=null;return q}); try{BridgeCraft.traer(v,O,null)}catch(x){e+="2"} return [e,n,[app.project.numItems,k.numLayers],n0]`);
  assert.ok(r[0].endsWith("2") && r[0].length > 5); assert.deepEqual(r[1], r[3]); assert.deepEqual(r[2], r[3]); assert.equal(r[3][1], 1);
});

const caja = (id, x, extra = {}, items) => ({ id, name: "o" + id, appearance: { items: items || [{ kind: "fill", paint: { type: "solid", color: rgb(id / 100, 0, 0) } }] }, kind: { type: "path", path: pts([[x, 0], [x + 10, 0], [x + 10, 10], [x, 10]]), live: { shape: "rectangle", w: 10, h: 10, radii: [0, 0, 0, 0], xf: [1, 0, 0, 1, x, 0] } }, ...extra });
const doc = (...layers) => ({ artboards: [{ rect: { x0: 0, y0: 0, x1: 400, y1: 400 } }], layers });
const cp = (id, name, children, extra = {}) => ({ id, name, kind: { type: "layer", children }, ...extra });
test("trazo con degradado y dos pares de guiones", () => {
  const d = doc(cp(1, "G", [caja(10, 0, {}, [{ kind: "stroke", width: 5, dash: { pattern: [1, 2, 3, 4], offset: 6 }, paint: { type: "gradient", geom: { start: [0, 0], end: [9, 0] }, gradient: { kind: "Linear", stops: [{ offset: 0, color: rgb(1, 0, 0) }, { offset: 1, color: rgb(0, 0, 1) }] } } }])]));
  const r = correr(`BridgeCraft.traer(${conv(d)},O,null);var g=hoja(capa("G"),PIN),d=g.property("Dashes");var a=[g.property("Stroke Width").value,d.property("Dash 2").value,d.property("Gap 2").value,d.property("Offset").value];return [a,BridgeCraft.actualizar(${conv(d)},O,null)]`);
  assert.deepEqual(r, [[5, 3, 4, 6], { actualizadas: 1, avisos: [] }]);
});
test("reordenar objetos no pasa la animación a otro", () => {
  const a = doc(cp(1, "R", [caja(10, 0), caja(20, 50)])), b = doc(cp(1, "R", [caja(20, 50), caja(10, 0)]));
  const r = correr(`BridgeCraft.traer(${conv(a)},O,null);var z=capa("R").property("ADBE Root Vectors Group");z.property(1).property("Transform").property("Rotation").setValueAtTime(0,0);var u=BridgeCraft.actualizar(${conv(b)},O,null);return [u.avisos,z.property(1).name,z.property(1).property("Transform").property("Rotation").numKeys]`);
  assert.match(r[0].join(), /estructura.*animación/); assert.deepEqual(r.slice(1), ["o20", 1]);
  const q = correr(`BridgeCraft.traer(${conv(a)},O,null);var u=BridgeCraft.actualizar(${conv(b)},O,null);return [u.avisos.length,capa("R").property("ADBE Root Vectors Group").property(1).name]`); assert.deepEqual(q, [0, "o10"]);
});
test("las capas traídas después respetan el orden", () => {
  const a = doc(cp(2, "cara", [caja(20, 0)]), cp(4, "pelo", [caja(40, 0)])), b = doc(cp(1, "FONDO", [caja(10, 0)]), a.layers[0], cp(3, "ojos", [caja(30, 0)]), a.layers[1], cp(5, "gorro", [caja(50, 0)]));
  const r = correr(`BridgeCraft.traer(${conv(a)},O,null);BridgeCraft.traer(${conv(b)},O,null);var c=app.project.activeItem,n=[];for(var i=1;i<=c.numLayers;i++)n.push(c.layer(i).name);return n`);
  assert.deepEqual(r, ["gorro", "pelo", "ojos", "cara", "FONDO"]);
});
test("cambios de capa: se aplican si no los tocaste, y si no se avisa; la opacidad solo se avisa", () => {
  const a = doc(cp(1, "A", [caja(10, 0)]), cp(2, "B", [caja(20, 0)])), n = { visible: false, blend: "Screen", locked: true, opacity: 0.4 }, b = doc(cp(1, "A", [caja(10, 0)], n), cp(2, "B", [caja(20, 0)], n));
  const r = correr(`BridgeCraft.traer(${conv(a)},O,null);capa("B").blendingMode=BlendingMode.ADD;var u=BridgeCraft.actualizar(${conv(b)},O,null),A=capa("A"),B=capa("B");return [A.enabled,A.blendingMode===BlendingMode.SCREEN,A.locked,A.opacity.value,B.blendingMode===BlendingMode.ADD,u.avisos]`);
  assert.deepEqual(r.slice(0, 5), [false, true, true, 100, true]); assert.equal(r[5].filter((x) => /opacidad.*40 %/.test(x)).length, 2); assert.equal(r[5].filter((x) => /«B».*fusión/.test(x)).length, 1);
});
test("la fusión de un relleno cambia aunque el modo nuevo sea el siguiente del menú", () => {
  const f = (m) => doc(cp(1, "F", [caja(10, 0), caja(20, 0, { blend: m })]));
  const r = correr(`BridgeCraft.traer(${conv(f("Lighten"))},O,null);var p=hoja(capa("F"),PIN).property("Blend Mode"),a=p.value;BridgeCraft.actualizar(${conv(f("Screen"))},O,null);return p.value-a`); assert.equal(r, 1);
});
test("la elección de estrellas redondeadas se recuerda", () => {
  const d = documento(), D = J(d);
  const r = correr(`var d=${D};BridgeCraft.traer(BridgeCraft.convertir(d,BridgeCraft.opciones(O,true)),O,null);var u=BridgeCraft.actualizar(BridgeCraft.convertir(d,BridgeCraft.opciones(O,false)),O,null);return [u.avisos,hoja(capa("Nose"),FIG).matchName]`);
  assert.deepEqual(r, [[], "ADBE Vector Shape - Star"]);
});
test("300 objetos en una capa: traer y actualizar en un tiempo razonable", () => {
  const d = doc(cp(1, "M", Array.from({ length: 300 }, (_, i) => caja(10 + i, i)))), e = doc(cp(1, "M", Array.from({ length: 300 }, (_, i) => caja(10 + i, i + 1))));
  const r = correr(`var t=Date.now();BridgeCraft.traer(${conv(d)},O,null);var a=Date.now()-t;t=Date.now();BridgeCraft.actualizar(${conv(e)},O,null);return [a,Date.now()-t]`); console.log("ms", r); assert.ok(r[0] < 8000 && r[1] < 5000, r.join());
});
