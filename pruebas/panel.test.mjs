import test from "node:test"; import { copyFileSync, writeFileSync, rmSync, readFileSync } from "node:fs"; import { join } from "node:path"; import { conPanel } from "./sesion.mjs";
const EJ = new URL("./ejemplos/", import.meta.url).pathname, op = { concurrency: 4 };
const con = (de, a = de) => (dir) => copyFileSync(join(EJ, de), join(dir, a));
const personaje = con("Personaje Gris.vectorcraft", "v.vectorcraft");
test("panel", op, async (t) => { await Promise.all([
  t.test("casillas: traer la selección, traer todas y deshacer", () => conPanel(personaje, (p) => {
    p.casa(p.estado(), /Elige un archivo/); p.elegir(null); p.casa(p.estado(), /Elige un archivo/); p.pulsar("traerTodas"); p.casa(p.estado(), /Elige un archivo/);
    p.elegir("v.vectorcraft"); p.igual(p.filas().length, 20); p.casa(p.filas()[0], /^Nose.*nueva$/); p.casa(p.estado(), /20 capas listas/); p.casa(p.avisos(), /Nose.*redondeadas/); p.igual(p.marcadas(), 0);
    p.pulsar("traerSeleccion"); p.casa(p.estado(), /Marca/); p.igual(p.capas().length, 0);
    p.marcar(1); p.marcar(3); p.igual(p.marcadas(), 2); p.pulsar("traerSeleccion"); p.igual(p.capas().length, 2); p.casa(p.filas()[1], /traída$/); p.casa(p.filas()[2], /nueva$/); p.casa(p.estado(), /2 capas traídas/); p.igual(p.marcadas(), 2);
    p.pulsar("traerTodas"); p.igual(p.capas().length, 20); p.igual(p.filas().filter((x) => /traída$/.test(x)).length, 20);
    p.pulsar("traerTodas"); p.igual(p.capas().length, 20); p.casa(p.estado(), /ninguna/); p.deshacer(); p.igual(p.capas().length, 2);
  })),
  t.test("marcar todas, desmarcar todas y conservar las marcas al recargar", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.marcar(2); p.pulsar("recargar"); p.igual(p.casillas()[2].value, true); p.igual(p.marcadas(), 1);
    p.pulsar("todas"); p.igual(p.marcadas(), 20); p.pulsar("todas"); p.igual(p.marcadas(), 0); p.marcar(5); p.marcar(5); p.igual(p.marcadas(), 0);
  })),
  t.test("actualizar solo las marcadas, o todas si no hay marcas, y la descripción lo dice", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.pulsar("traerTodas"); p.casa(p.ayuda("actualizar"), /todas/); p.marcar(0); p.marcar(4); p.casa(p.ayuda("actualizar"), /2 capas marcadas/); p.pulsar("actualizar"); p.casa(p.estado(), /2 capas actualizadas/);
  })),
  t.test("los botones son iconos con descripción y se resaltan al pasar el ratón", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft");
    ["elegir", "recargar", "redondeadas", "traerTodas", "traerSeleccion", "actualizar", "todas"].forEach((k) => { var c = p.control(k); if (typeof c.onDraw !== "function") throw new Error(k + " sin icono"); if (c.helpTip.length < 15) throw new Error(k + " sin descripción"); });
    p.todos().forEach((c) => { if (c.type === "button" && c.text && !c.onDraw) throw new Error("botón de texto: " + c.text); });
    var b = p.control("traerTodas"), dibuja = () => { b.graphics.__rec = []; b.onDraw(); var r = JSON.stringify(b.graphics.__rec); b.graphics.__rec = null; return r; };
    b.size = [80, 44]; var a = dibuja(); b.__listeners.mouseover[0].call(b, {}); if (dibuja() === a) throw new Error("no se resalta"); b.__listeners.mouseout[0].call(b, {}); p.igual(dibuja() === a, true);
  })),
  t.test("los mensajes largos se reparten en líneas y la ventana crece con la lista", () => conPanel(personaje, (p) => {
    var h0 = p.ventana().size.height; p.elegir("v.vectorcraft"); if (p.ventana().size.height < h0 + 400) throw new Error("no crece"); p.igual(p.control("avisos").visible, true); if (p.control("avisos").size.height < 72) throw new Error("los avisos pisan la lista"); p.pulsar("traerTodas"); p.pulsar("traerTodas");
    var e = p.control("estado"); e.graphics.__rec = []; e.onDraw(); var t = e.graphics.__rec.filter((o) => o.op === "text"); if (t.length < 2) throw new Error("una sola línea"); p.igual(t.map((o) => o.text).join(" ").replace(/\s+/g, " "), e.text);
    t.forEach((o) => { if (o.y + 14 > e.size.height) throw new Error("texto cortado"); });
    p.ventana().size = [420, 300]; p.ventana().onResize(); p.igual(p.ventana().size.width <= 420, true); p.igual(p.ventana().size.height > 500, true);
    [420, 260].forEach((a) => { p.ventana().size = [a, 300]; p.ventana().onResize(); p.todos().forEach((c) => { if (c.parent && c.visible !== false && c.bounds.right > c.parent.size.width + 1) throw new Error(a + ": se sale " + (c.name || c.text)); }); var b = ["traerTodas", "traerSeleccion", "actualizar"].map((k) => p.control(k).size.width); if (Math.max.apply(null, b) - Math.min.apply(null, b) > 2) throw new Error("anchos " + b); });
    var antes = p.ventana().children.map((c) => c.size.width); p.ventana().size = [320, 700]; p.ventana().layout.layout(true); p.igual(p.ventana().children.map((c) => c.size.width), antes); // la barra de desplazamiento no tapa nada
  })),
  t.test("cada fila se dibuja con pocos puntos, para listas largas", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.marcar(0); var c = p.casillas()[0]; c.graphics.__rec = []; c.onDraw(); var n = c.graphics.__rec.reduce((s, o) => s + (o.path ? o.path.length : 1), 0); if (n > 60) throw new Error(n + " puntos");
  })),
  t.test("reconoce y pone al día las capas traídas cuando el panel se llamaba Puente Craft", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.pulsar("traerTodas"); var c = app.project.activeItem; if (!/^bridgecraft:1\|/.test(c.layer(1).comment)) throw new Error("marca " + c.layer(1).comment.slice(0, 20));
    for (var i = 1; i <= c.numLayers; i++) c.layer(i).comment = c.layer(i).comment.replace(/^bridgecraft:1/, "puente-craft:1");
    p.pulsar("recargar"); p.igual(p.filas().filter((x) => /traída$/.test(x)).length, 20); p.pulsar("traerTodas"); p.igual(p.capas().length, 20);
    p.pulsar("actualizar"); p.casa(p.estado(), /20 capas actualizadas/); p.igual(/^bridgecraft:1\|/.test(c.layer(1).comment), true);
  })),
  t.test("casilla de estrellas redondeadas", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.pulsar("redondeadas"); p.casa(p.avisos(), /aproximado/); p.marcar(0); p.pulsar("traerSeleccion");
    var g = app.project.activeItem.layer(1).property("ADBE Root Vectors Group"), c = "ADBE Vectors Group"; p.igual(g.property(1).property(c).property(1).property(c).property(1).property("Points").value, 3);
  })),
  t.test("actualizar relee el archivo; sin capas traídas lo dice", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.pulsar("actualizar"); p.casa(p.estado(), /Pulsa Traer/); p.pulsar("traerTodas"); p.pausa(); p.pulsar("actualizar");
    p.casa(p.capas().join(), /Cara/); p.casa(p.estado(), /20 capas actualizadas/); p.casa(p.filas().join(), /Cara/);
  }, [(dir) => { const r = join(dir, "v.vectorcraft"), b = readFileSync(r).toString("latin1"), c = b.replace(/"name":\s*"Head"/, '"name":"Cara"'); if (b === c) throw new Error("sin cambio"); writeFileSync(r, Buffer.from(c, "latin1")); }])),
  t.test("archivos no válidos: mensaje y proyecto intacto", () => conPanel((dir) => {
    for (const [n, b] of [["a.vectorcraft", "\x1f\x8b\x08"], ["b.vectorcraft", '{"format":"vectorcraft","version":6,"document":{"layers":[]}}'], ["c.vectorcraft", "{"], ["d.txt", "x"], ["e.pcraft", "x"]]) writeFileSync(join(dir, n), Buffer.from(b, "latin1"));
  }, (p) => {
    [["a.vectorcraft", /sin compresión/], ["b.vectorcraft", /versión 6/], ["c.vectorcraft", /válido/], ["d.txt", /\.vectorcraft o \.pcraft/], ["nohay.vectorcraft", /No se encuentra/]].forEach((x) => { p.elegir(x[0]); p.casa(p.estado(), x[1]); p.igual(p.filas(), []); p.pulsar("traerTodas"); p.igual(app.project.numItems, 0); });
    p.elegir("e.pcraft"); p.pulsar("traerTodas"); p.igual(app.project.numItems, 0); if (/listo|importado/.test(p.estado())) throw new Error(p.estado());
  })),
  t.test("archivo borrado antes de actualizar", () => conPanel(personaje, (p) => {
    p.elegir("v.vectorcraft"); p.pulsar("traerTodas"); p.pausa(); p.pulsar("actualizar"); p.casa(p.estado(), /No se encuentra el archivo/); p.igual(p.capas().length, 20); p.igual(p.filas().length, 20);
  }, [(dir) => rmSync(join(dir, "v.vectorcraft"))])),
  t.test("PhotoCraft: composición con nombres, recarga de píxeles y deshacer", () => conPanel(con("capas.pcraft"), (p) => {
    p.elegir("capas.pcraft"); p.casa(p.filas().join(), /documento completo/); p.igual(p.casillas().length, 0); p.pulsar("traerSeleccion"); p.casa(p.estado(), /completo/); p.igual(app.project.numItems, 0); p.pulsar("actualizar"); p.casa(p.estado(), /Pulsa Traer/);
    p.pulsar("traerTodas"); p.casa(p.estado(), /importado/); p.casa(p.capas().join(), /Montaña ñ.*Cielo/); var n = app.project.numItems;
    var color = () => { var c = app.project.activeItem, t = c.layers.addText("x"), q = t.property("Source Text"); q.expression = 'var q=thisComp.layer("Cielo").sampleImage([5,5],[1,1]);q[0].toFixed(1)+" "+q[1].toFixed(1)+" "+q[2].toFixed(1)'; var v = String(q.value.text); t.remove(); return v; };
    p.igual(color(), "0.2 0.4 1.0");
    app.project.save(new File(p.dir + "/antes.ecproj")); p.pausa(); p.pulsar("actualizar"); p.casa(p.avisos(), /quitadas/); p.casa(p.estado(), /recargados/); p.igual(color(), "0.0 1.0 0.0"); p.igual(app.project.numItems, n);
    p.pulsar("traerTodas"); p.deshacer(); p.igual(app.project.numItems, n);
  }, [con("capas-cambiado.pcraft", "capas.pcraft")])),
]); });
