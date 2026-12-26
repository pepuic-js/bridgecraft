// Descripción intermedia → capas de EffectCraft, y actualización de las ya traídas.
//
// Las formas se leen y escriben con `__call`, la función con la que el propio EffectCraft ejecuta
// sus comandos: la API pública no deja asignar los colores de un degradado, y leer el árbol de una
// vez es mucho más rápido que propiedad a propiedad.
var BridgeCraft = BridgeCraft || {};
(function () {
  var T = BridgeCraft.T;
  var MARCA = "bridgecraft:1|", MARCA_ANTERIOR = "puente-craft:1|"; // la anterior, de cuando el panel se llamaba Puente Craft: solo se lee
  var FUSION = { Normal: 0, Darken: 3, Multiply: 4, ColorBurn: 5, Lighten: 10, Screen: 11, ColorDodge: 12, Overlay: 16, SoftLight: 17, HardLight: 18, Difference: 23, Exclusion: 25, Hue: 28, Saturation: 29, Color: 30, Luminosity: 31 };

  // --- Estructura ------------------------------------------------------------------------------
  // Árbol de lo que habrá dentro de la capa: {tipo, nombre, id, hijos, valores: {ruta: valor}}.
  function nodoFigura(g) {
    var v;
    if (g.tipo === "rect") {
      var e = g.esquinas, iguales = e.every(function (x) { return Math.abs(x - e[0]) < 1e-6; });
      v = { size: g.size, roundness: e[0], perCorner: !iguales, topLeftRoundness: e[0], topRightRoundness: e[1], bottomRightRoundness: e[2], bottomLeftRoundness: e[3] };
    } else if (g.tipo === "ellipse") v = { size: g.size };
    else if (g.tipo === "star") {
      v = { type: g.estrella ? 0 : 1, points: g.puntos, outerRadius: g.externo, outerRoundness: g.redondeoExterno };
      if (g.estrella) { v.innerRadius = g.interno; v.innerRoundness = g.redondeoInterno; }
    } else v = { path: { vertices: g.vertices, in_tangents: g.entradas, out_tangents: g.salidas, closed: g.cerrado } };
    return { tipo: g.tipo, variante: g.tipo === "star" && !g.estrella ? "poligono" : "", valores: v, hijos: [] };
  }

  function nodoPintura(p, parImpar) {
    var v = { opacity: p.opacidad, blend: FUSION[p.fusion] || 0 }, n = { tipo: p.tipo, valores: v, hijos: [] };
    if (p.color) v.color = [p.color[0], p.color[1], p.color[2], 1];
    else { v.type = p.radial ? 1 : 0; v.start = p.inicio; v.end = p.fin; v.colors = p.colores; }
    if (p.tipo === "fill" || p.tipo === "gfill") v.rule = parImpar ? 1 : 0;
    else {
      v.width = p.grosor; v.cap = p.extremo; v.join = p.union; v.miter = p.limite;
      n.pares = Math.max(1, Math.ceil(p.guiones.length / 2));
      v["dashes/offset"] = p.desfase;
      for (var i = 0; i < n.pares; i++) {
        var q = i ? i + 1 : "";
        v["dashes/dash" + q] = p.guiones[i * 2] || 0;
        v["dashes/gap" + q] = p.guiones[i * 2 + 1] || 0;
      }
    }
    return n;
  }

  function nodoGrupo(g) {
    var n = { tipo: "group", nombre: g.nombre, id: g.id, valores: { "transform/opacity": g.opacidad } };
    if (g.hijos.length) { n.hijos = g.hijos.map(nodoGrupo); return n; }
    var t = g.transform || { posicion: [0, 0], escala: [100, 100], rotacion: 0 };
    // La figura va en su propio grupo para que su escala no deforme el trazo.
    n.hijos = [{
      tipo: "group", nombre: T("Figura"), id: 0, hijos: g.geometrias.map(nodoFigura),
      valores: { "transform/position": t.posicion, "transform/scale": t.escala, "transform/rotation": t.rotacion },
    }].concat(g.pinturas.map(function (p) { return nodoPintura(p, g.parImpar); }));
    return n;
  }

  function firma(nodos) {
    return nodos.map(function (n) { return n.tipo + (n.variante || "") + (n.pares || "") + (n.tipo === "group" ? "(" + firma(n.hijos) + ")" : ""); }).join(",");
  }
  // Qué objeto de VectorCraft es cada grupo: con otro orden, la animación acabaría en otro objeto.
  function objetos(nodos) {
    return nodos.map(function (n) { return n.tipo === "group" ? n.id + "(" + objetos(n.hijos) + ")" : ""; }).join(",");
  }
  function resumen(s) { // huella corta para el comentario
    var h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36) + "." + s.length;
  }

  // --- Lectura y escritura de las formas -------------------------------------------------------
  function pedir(l, orden, p) { p.comp = l.__comp; p.layer = l.__id; return __call(orden, p); }
  function raiz(l) { return hijo(pedir(l, "layer.tree", {}).properties, "contents"); }
  function hijo(n, m) {
    for (var i = 0; i < (n.children || []).length; i++) if (n.children[i].match === m) return n.children[i];
    return null;
  }
  function enRuta(n, ruta) { return ruta.split("/").reduce(function (x, m) { return x && hijo(x, m); }, n); }
  function animada(n) { return (n.keys && n.keys.length > 0) || !!n.expression; }
  function hayAnimacion(n) { return animada(n) || (n.children || []).some(hayAnimacion); }
  function firmaReal(contenido) {
    return contenido.children.map(function (n) {
      if (n.match === "group") return "group(" + firmaReal(hijo(n, "contents")) + ")";
      if (n.match === "star") return "star" + (hijo(n, "type").value === 1 ? "poligono" : "");
      if (n.match === "stroke" || n.match === "gstroke")
        return n.match + hijo(n, "dashes").children.filter(function (d) { return /^dash/.test(d.match); }).length;
      return n.match;
    }).join(",");
  }

  function mismos(a, b) {
    if (a && a.v !== undefined) a = a.v; // trazados y degradados llegan como {t, v}
    if (typeof a === "number" && typeof b === "number") return Math.abs(a - b) < 1e-9;
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
    return Object.keys(b).every(function (k) { return mismos(a[k], b[k]); }) && Object.keys(a).length === Object.keys(b).length;
  }

  var omision = {}; // valor inicial de cada propiedad, para no escribir lo que ya está
  function inicial(l, tipo, ruta, clave) {
    var k = tipo + ":" + clave;
    if (!(k in omision)) omision[k] = pedir(l, "prop.get", { path: ruta + "/" + clave }).value;
    return omision[k];
  }
  function crear(l, ruta, nodos) {
    nodos.forEach(function (n) {
      var p = { kind: n.tipo };
      if (ruta) p.group = ruta;
      var nuevo = pedir(l, "layer.addShapeItem", p);
      if (n.nombre) pedir(l, "prop.renameGroup", { prop: nuevo.uid, name: n.nombre });
      for (var i = 1; i < (n.pares || 1); i++) for (var j = 0; j < 2; j++) pedir(l, "shape.dashes.add", { prop: nuevo.uid });
      for (var k in n.valores)
        if (!mismos(inicial(l, n.tipo + (n.pares || ""), nuevo.path, k), n.valores[k])) pedir(l, "prop.set", { path: nuevo.path + "/" + k, value: n.valores[k] });
      if (n.tipo === "group") crear(l, nuevo.path + "/contents", n.hijos);
    });
  }
  function cambiar(l, contenido, nodos, avisar) {
    nodos.forEach(function (n, i) {
      var real = contenido.children[i];
      for (var k in n.valores) {
        var p = enRuta(real, k);
        if (mismos(p.value, n.valores[k])) continue;
        if (animada(p)) avisar(T("«{0}» de «{1}» está animada y no se ha cambiado", p.name, real.name));
        else pedir(l, "prop.set", { prop: p.uid, value: n.valores[k] });
      }
      if (n.tipo === "group") cambiar(l, hijo(real, "contents"), n.hijos, avisar);
    });
  }

  // --- Vínculo con el archivo ------------------------------------------------------------------
  // El comentario de la capa guarda de dónde viene y cómo era en VectorCraft la última vez.
  function marca(c, nodos, origen, opacidad) {
    return MARCA + JSON.stringify({
      id: c.id, firma: resumen(firma(nodos)), objetos: resumen(objetos(nodos)), nombre: c.nombre, redondeadas: c.redondeadas,
      opacidad: opacidad, visible: c.visible, bloqueada: c.bloqueada, fusion: c.fusion, origen: origen,
    });
  }
  function leerMarca(texto) {
    texto = String(texto || "");
    var m = [MARCA, MARCA_ANTERIOR].filter(function (x) { return texto.indexOf(x) === 0; })[0];
    if (!m) return null;
    try { return JSON.parse(texto.slice(m.length)); } catch (e) { return null; }
  }
  // {id: [{capa, marca}]} en todas las composiciones del proyecto.
  BridgeCraft.traidas = function (origen) {
    var r = {}, pr = app.project;
    for (var i = 1; i <= pr.numItems; i++) {
      var it = pr.item(i);
      if (!(it instanceof CompItem)) continue;
      for (var j = 1; j <= it.numLayers; j++) {
        var l = it.layer(j), m = leerMarca(l.comment);
        if (m && m.origen === origen) (r[m.id] = r[m.id] || []).push({ capa: l, marca: m });
      }
    }
    return r;
  };
  // Opciones de conversión: las capas ya traídas conservan la elección con la que llegaron.
  BridgeCraft.opciones = function (origen, redondeadas) {
    var ya = BridgeCraft.traidas(origen), porCapa = {};
    for (var id in ya) porCapa[id] = ya[id][0].marca.redondeadas;
    return { estrellasRedondeadas: redondeadas, porCapa: porCapa };
  };

  // Ejecuta `f` como un solo paso de Deshacer; si falla, deja el proyecto como estaba.
  BridgeCraft.enUnPaso = function (nombre, f) {
    if (typeof __call !== "function") throw new Error(T("Esta versión de EffectCraft no es compatible con BridgeCraft."));
    var antes = estado(), error = null, r;
    app.beginUndoGroup(nombre);
    try { r = f(); } catch (e) { error = e; }
    app.endUndoGroup();
    if (!error) return r;
    if (estado() !== antes) __call("edit.history.goto", { id: antes });
    throw error;
  };
  function estado() {
    var h = __call("edit.history.list");
    return h.states[h.current].id;
  }

  function elegidas(conv, ids) { return conv.capas.filter(function (c) { return !ids || ids.indexOf(c.id) >= 0; }); }
  function reunir() {
    var lista = [], f = function (t) { if (lista.indexOf(t) < 0) lista.push(t); };
    f.lista = lista;
    return f;
  }
  function modo(fusion) { return BlendingMode[fusion.replace(/([a-z])([A-Z])/g, "$1_$2").toUpperCase()]; }

  // Coloca `l` junto a su vecina más cercana del dibujo que ya esté en la composición.
  function colocar(l, i, capas, presentes) {
    var j;
    for (j = i + 1; j < capas.length; j++) if (presentes[capas[j].id]) {
      if (l.index !== presentes[capas[j].id].index - 1) l.moveBefore(presentes[capas[j].id]);
      return;
    }
    for (j = i - 1; j >= 0; j--) if (presentes[capas[j].id]) { l.moveAfter(presentes[capas[j].id]); return; }
  }

  BridgeCraft.traer = function (conv, origen, ids) {
    var ya = BridgeCraft.traidas(origen), nuevas = elegidas(conv, ids).filter(function (c) { return !ya[c.id]; });
    if (!nuevas.length) return { creadas: 0, avisos: [] };
    return BridgeCraft.enUnPaso(T("BridgeCraft: Traer"), function () {
      var comp = app.project.activeItem, presentes = {};
      if (!(comp instanceof CompItem)) {
        comp = app.project.items.addComp(origen.replace(/^.*[\\/]/, "").replace(/\.[^.]+$/, "") || "BridgeCraft", conv.ancho, conv.alto, 1, 10, 30);
        comp.openInViewer();
      }
      for (var id in ya) ya[id].forEach(function (t) { if (t.capa.__comp === comp.__id) presentes[id] = t.capa; });
      var dx = (comp.width - conv.ancho) / 2, dy = (comp.height - conv.alto) / 2;
      nuevas.slice().reverse().forEach(function (c) {
        var nodos = c.grupos.map(nodoGrupo), l = comp.layers.addShape();
        l.name = c.nombre;
        l.comment = marca(c, nodos, origen, c.opacidad);
        crear(l, "", nodos);
        l.anchorPoint.setValue(c.centro);
        l.position.setValue([c.centro[0] + dx, c.centro[1] + dy]);
        if (c.opacidad !== 100) l.opacity.setValue(c.opacidad);
        if (c.fusion !== "Normal") l.blendingMode = modo(c.fusion);
        colocar(l, conv.capas.indexOf(c), conv.capas, presentes);
        presentes[c.id] = l;
        l.enabled = c.visible;
        l.locked = c.bloqueada;
      });
      return { creadas: nuevas.length, avisos: [] };
    });
  };

  // Propiedades de la capa: se sigue a VectorCraft mientras no las hayas cambiado aquí. La
  // opacidad pertenece a la transformación, que nunca se toca: solo se avisa.
  function capaAlDia(l, m, c, diga) {
    function seguir(antes, ahora, actual, poner, conflicto) {
      if (antes === ahora || actual === ahora) return;
      if (actual === antes) poner(ahora);
      else diga(conflicto);
    }
    if (l.name === m.nombre && l.name !== c.nombre) l.name = c.nombre;
    seguir(m.visible, c.visible, l.enabled, function (v) { l.enabled = v; }, T("la visibilidad cambió en VectorCraft, pero la modificaste aquí; se conserva la tuya"));
    seguir(modo(m.fusion), modo(c.fusion), l.blendingMode, function (v) { l.blendingMode = v; }, T("el modo de fusión cambió en VectorCraft, pero lo modificaste aquí; se conserva el tuyo"));
    if (Math.abs(m.opacidad - c.opacidad) < 1e-6) return m.opacidad;
    if (l.opacity.numKeys === 0 && Math.abs(l.opacity.value - c.opacidad) < 0.01) return c.opacidad;
    diga(T("su opacidad pasó a {0} % en VectorCraft; la de la capa no se toca, ajústala tú", Math.round(c.opacidad)));
    return m.opacidad;
  }

  function sinNombre(n, id) { return n === "Capa " + id || n === "Layer " + id; }

  BridgeCraft.actualizar = function (conv, origen, ids) {
    var avisar = reunir(), ya = BridgeCraft.traidas(origen), presentes = {}, n = 0;
    conv.capas.forEach(function (c) { presentes[c.id] = true; });
    for (var id in ya) if (!presentes[id] && (!ids || ids.indexOf(Number(id)) >= 0))
      avisar(T("«{0}» ya no está en el archivo o quedó vacía; se conserva sin cambios.", ya[id][0].capa.name));
    return BridgeCraft.enUnPaso(T("BridgeCraft: Actualizar"), function () {
      elegidas(conv, ids).forEach(function (c) {
        (ya[c.id] || []).forEach(function (t) {
          var l = t.capa, m = t.marca, nodos = c.grupos.map(nodoGrupo), real = raiz(l);
          if (sinNombre(m.nombre, c.id) && sinNombre(c.nombre, c.id)) c.nombre = m.nombre; // solo cambió el idioma
          function diga(x) { avisar(T("«{0}»: {1}.", c.nombre, x)); }
          var igual = resumen(firma(nodos)) === m.firma && resumen(objetos(nodos)) === m.objetos;
          if (resumen(firmaReal(real)) !== m.firma) { diga(T("tiene formas añadidas, quitadas o reordenadas a mano y no se ha cambiado")); return; }
          if (!igual && hayAnimacion(real)) { diga(T("cambió de estructura y tiene animación dentro de las formas; no se ha cambiado")); return; }
          var bloqueada = l.locked;
          if (bloqueada) l.locked = false;
          if (igual) cambiar(l, real, nodos, diga);
          else {
            real.children.forEach(function (h) { pedir(l, "prop.removeGroup", { prop: h.uid }); });
            crear(l, "", nodos);
          }
          l.comment = marca(c, nodos, origen, capaAlDia(l, m, c, diga));
          l.locked = bloqueada === m.bloqueada ? c.bloqueada : bloqueada;
          n++;
        });
      });
      return { actualizadas: n, avisos: avisar.lista };
    });
  };
})();
