// Documento de VectorCraft → descripción intermedia, independiente de EffectCraft.
// Las coordenadas quedan medidas desde la esquina de la primera mesa de trabajo.
var BridgeCraft = BridgeCraft || {};
(function () {
  var T = BridgeCraft.T;
  var TIPOS = {
    text: /*T*/ "texto omitido", image: /*T*/ "imagen omitida", symbolinstance: /*T*/ "símbolo omitido", mesh: /*T*/ "malla de degradado omitida",
    blend: /*T*/ "fusión de objetos omitida", envelope: /*T*/ "envolvente omitida", graph: /*T*/ "gráfico omitido",
  };

  function mesa(documento) {
    var r = documento.artboards && documento.artboards[0] && documento.artboards[0].rect;
    if (!r) return [0, 0, 1920, 1080];
    return Array.isArray(r) ? r : [r.x0, r.y0, r.x1, r.y1];
  }
  function mover(p, o) { return [p[0] - o[0], p[1] - o[1]]; }
  function porciento(v) { return (typeof v === "number" ? v : 1) * 100; }

  function pintados(g) { return g.hijos.reduce(function (n, h) { return n + pintados(h); }, g.pinturas.length); }
  function subirFusion(de, a) {
    if (a.fusion === "Normal") { a.fusion = de.fusion; de.fusion = "Normal"; }
  }

  BridgeCraft.convertir = function (documento, opciones) {
    opciones = opciones || {};
    var m = mesa(documento), origen = [m[0], m[1]], avisos = [];

    function capa(nodo) {
      var nombre = nodo.name || T("Capa {0}", nodo.id), propios = [], redondeadas = !!opciones.estrellasRedondeadas, caja = [Infinity, Infinity, -Infinity, -Infinity];
      if (opciones.porCapa && opciones.porCapa[nodo.id] !== undefined) redondeadas = opciones.porCapa[nodo.id];
      function avisar(objeto, texto) {
        var t = objeto && objeto !== nombre ? T("«{0}» › {1}: {2}.", nombre, objeto, texto) : T("«{0}»: {1}.", nombre, texto);
        if (propios.indexOf(t) < 0) propios.push(t);
      }

      function objeto(n) {
        var k = n.kind, tipo = k.type, etiqueta = n.name || "";
        if (k.guide) return null;
        if (n.visible === false) { avisar(etiqueta, T("objeto oculto omitido")); return null; }
        if (n.mask) { avisar(etiqueta, T("objeto con máscara de opacidad omitido")); return null; }
        var contenedor = tipo === "group" || tipo === "layer";
        if (contenedor && k.clip) { avisar(etiqueta, T("grupo con máscara de recorte omitido")); return null; }
        if (n.compound_shape) { avisar(etiqueta, T("forma compuesta en vivo omitida; expándela en VectorCraft")); return null; }
        if (!contenedor && tipo !== "path" && tipo !== "compound") { avisar(etiqueta, TIPOS[tipo] ? T(TIPOS[tipo]) : T("{0} omitido", tipo)); return null; }
        var ap = n.appearance || {};
        if (ap.effects && ap.effects.length) avisar(etiqueta, T("efecto omitido"));
        var g = { id: n.id, nombre: etiqueta, opacidad: porciento(n.opacity), fusion: n.blend || "Normal", parImpar: k.rule === "EvenOdd", transform: null, geometrias: [], pinturas: [], hijos: [] };
        if (contenedor) {
          if (ap.items && ap.items.length) avisar(etiqueta, T("relleno o trazo aplicado al grupo omitido"));
          g.hijos = hijos(k.children);
          if (!g.hijos.length) return null;
          g.nombre = g.nombre || "Grupo";
          return g;
        }
        var b = BridgeCraft.limites(n);
        if (!b) return null;
        var p = BridgeCraft.pintura(ap, b);
        p.avisos.forEach(function (a) { avisar(etiqueta, a); });
        if (!p.pinturas.length) return null;
        var f = BridgeCraft.figura(n, { estrellasRedondeadas: redondeadas });
        f.avisos.forEach(function (a) { avisar(etiqueta, a); });
        caja = [Math.min(caja[0], b[0]), Math.min(caja[1], b[1]), Math.max(caja[2], b[2]), Math.max(caja[3], b[3])];
        g.geometrias = f.geometrias;
        g.transform = f.transform;
        if (g.transform) g.transform.posicion = mover(g.transform.posicion, origen);
        else g.geometrias.forEach(function (x) { x.vertices = x.vertices.map(function (v) { return mover(v, origen); }); });
        p.pinturas.forEach(function (x) { if (x.inicio) { x.inicio = mover(x.inicio, origen); x.fin = mover(x.fin, origen); } });
        g.pinturas = p.pinturas;
        g.nombre = g.nombre || T({ rect: /*T*/ "Rectángulo", ellipse: /*T*/ "Elipse", star: /*T*/ "Estrella", path: /*T*/ "Trazado" }[g.geometrias[0].tipo]);
        return g;
      }
      function hijos(lista) { return (lista || []).map(objeto).filter(Boolean).reverse(); }

      var k = nodo.kind, omitida = null, grupos = [];
      if (k.type !== "layer") omitida = T("elemento fuera de una capa omitido");
      else if (k.template) omitida = T("capa de plantilla omitida");
      else if (k.clip) omitida = T("capa con máscara de recorte omitida");
      else if (nodo.mask) omitida = T("capa con máscara de opacidad omitida");
      else {
        var ap = nodo.appearance || {};
        if ((ap.items && ap.items.length) || (ap.effects && ap.effects.length)) avisar("", T("apariencia aplicada a la capa omitida"));
        grupos = hijos(k.children);
        if (!grupos.length) omitida = T("capa vacía o sin nada que traer");
      }
      if (omitida) avisar("", omitida);
      // EffectCraft aplica la opacidad de un grupo a cada pintura por separado e ignora su fusión:
      // las del objeto único pasan a la capa, y el resto se acerca lo posible o se avisa.
      var deCapa = { opacidad: porciento(nodo.opacity), fusion: nodo.blend || "Normal" };
      for (var g = grupos.length === 1 && grupos[0]; g; g = g.hijos.length === 1 && g.hijos[0]) {
        subirFusion(g, deCapa);
        if (pintados(g) > 1) { deCapa.opacidad = (deCapa.opacidad * g.opacidad) / 100; g.opacidad = 100; }
        if (!g.hijos.length && g.pinturas.length === 1) subirFusion(g.pinturas[0], deCapa);
      }
      (function repasar(lista) {
        lista.forEach(function (g) {
          if (g.pinturas.length === 1) subirFusion(g, g.pinturas[0]);
          if (g.fusion !== "Normal") avisar(g.nombre, T("su modo de fusión ({0}) no tiene efecto en EffectCraft", g.fusion));
          if (g.opacidad < 100 && pintados(g) > 1) avisar(g.nombre, T("su opacidad se aplica a cada relleno y trazo por separado; donde se solapan se verá distinto"));
          if (g.pinturas.some(function (p) { return p.fusion !== "Normal"; })) avisar(g.nombre, T("su modo de fusión solo mezcla dentro de esta capa"));
          repasar(g.hijos);
        });
      })(grupos);
      avisos = avisos.concat(propios);
      if (omitida) return null;
      return {
        id: nodo.id, nombre: nombre, visible: nodo.visible !== false, bloqueada: !!nodo.locked,
        opacidad: deCapa.opacidad, fusion: deCapa.fusion, redondeadas: redondeadas,
        centro: mover([(caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2], origen), grupos: grupos, avisos: propios,
      };
    }

    var capas = documento.layers.map(capa).filter(Boolean).reverse();
    return { ancho: Math.max(1, Math.round(m[2] - m[0])), alto: Math.max(1, Math.round(m[3] - m[1])), capas: capas, avisos: avisos };
  };
})();
