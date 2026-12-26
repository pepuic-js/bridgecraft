// Geometría: objetos de VectorCraft → figuras paramétricas o trazados.
var BridgeCraft = BridgeCraft || {};
(function () {
  var T = BridgeCraft.T;
  var K = 0.5522847498307936; // tirador de un cuarto de círculo
  var EPS = 1e-6;

  function punto(p) { return Array.isArray(p) ? [p[0], p[1]] : [p.x, p.y]; }
  function menos(a, b) { return [a[0] - b[0] || 0, a[1] - b[1] || 0]; }
  function ap(m, p) { return [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]]; }

  function trazados(path) {
    return ((path && path.subpaths) || []).filter(function (s) { return s.anchors.length > 0; }).map(function (s) {
      var g = { tipo: "path", vertices: [], entradas: [], salidas: [], cerrado: !!s.closed };
      s.anchors.forEach(function (a) {
        var p = punto(a.p);
        g.vertices.push(p);
        g.entradas.push(a["in"] ? menos(punto(a["in"]), p) : [0, 0]);
        g.salidas.push(a.out ? menos(punto(a.out), p) : [0, 0]);
      });
      return g;
    });
  }

  // Puntos sobre el contorno de un trazado, para medirlo y compararlo.
  function aplanar(g) {
    var out = [], n = g.vertices.length, tramos = g.cerrado ? n : n - 1;
    if (n) out.push(g.vertices[0]);
    for (var i = 0; i < tramos; i++) {
      var j = (i + 1) % n, a = g.vertices[i], d = g.vertices[j], s = g.salidas[i], e = g.entradas[j];
      if (!s[0] && !s[1] && !e[0] && !e[1]) { out.push(d); continue; }
      for (var k = 1; k <= 16; k++) {
        var t = k / 16, u = 1 - t, c1 = 3 * u * u * t, c2 = 3 * u * t * t, c0 = u * u * u, c3 = t * t * t;
        out.push([0, 1].map(function (q) { return c0 * a[q] + c1 * (a[q] + s[q]) + c2 * (d[q] + e[q]) + c3 * d[q]; }));
      }
    }
    return out;
  }

  function limites(puntos) {
    if (!puntos.length) return null;
    var b = [Infinity, Infinity, -Infinity, -Infinity];
    puntos.forEach(function (p) {
      b[0] = Math.min(b[0], p[0]); b[1] = Math.min(b[1], p[1]);
      b[2] = Math.max(b[2], p[0]); b[3] = Math.max(b[3], p[1]);
    });
    return b;
  }
  function area(p) {
    var s = 0;
    for (var i = 0; i < p.length; i++) { var q = p[(i + 1) % p.length]; s += p[i][0] * q[1] - q[0] * p[i][1]; }
    return Math.abs(s / 2);
  }
  function parecidos(a, b) {
    var A = limites(a), B = limites(b);
    if (!A || !B) return false;
    var tam = Math.max(A[2] - A[0], A[3] - A[1], 1), tol = 0.05 + tam * 0.002;
    return A.every(function (v, i) { return Math.abs(v - B[i]) <= tol; }) && Math.abs(area(a) - area(b)) <= 0.05 + tam * tam * 0.005;
  }

  // Contorno que dibujará EffectCraft para una figura ya colocada.
  function contorno(g, t) {
    var tr = { tipo: "path", vertices: [], entradas: [], salidas: [], cerrado: true };
    function v(p, e, s) { tr.vertices.push(p); tr.entradas.push(e || [0, 0]); tr.salidas.push(s || [0, 0]); }
    if (g.tipo === "star") {
      var n = g.estrella ? g.puntos * 2 : g.puntos;
      for (var i = 0; i < n; i++) {
        var r = g.estrella && i % 2 ? g.interno : g.externo, a = -Math.PI / 2 + (2 * Math.PI * i) / n;
        v([r * Math.cos(a), r * Math.sin(a)]);
      }
    } else {
      var w = g.size[0] / 2, h = g.size[1] / 2;
      var R = g.tipo === "ellipse" ? [[w, h], [w, h], [w, h], [w, h]] : g.esquinas.map(function (q) { return [q, q]; });
      v([-w, -h + R[0][1]], null, [0, -R[0][1] * K]); v([-w + R[0][0], -h], [-R[0][0] * K, 0]);
      v([w - R[1][0], -h], null, [R[1][0] * K, 0]); v([w, -h + R[1][1]], [0, -R[1][1] * K]);
      v([w, h - R[2][1]], null, [0, R[2][1] * K]); v([w - R[2][0], h], [R[2][0] * K, 0]);
      v([-w + R[3][0], h], null, [-R[3][0] * K, 0]); v([-w, h - R[3][1]], [0, R[3][1] * K]);
    }
    var c = Math.cos((t.rotacion * Math.PI) / 180), s = Math.sin((t.rotacion * Math.PI) / 180), sx = t.escala[0] / 100, sy = t.escala[1] / 100;
    return aplanar(tr).map(function (p) { return ap([c * sx, s * sx, -s * sy, c * sy, t.posicion[0], t.posicion[1]], p); });
  }

  // Matriz → posición, escala positiva y rotación. Un reflejo se convierte en `reflejada` (la
  // figura se voltea en horizontal). null si la matriz inclina la figura o la aplasta.
  function descomponer(m, centro) {
    var a = m[0], b = m[1], c = m[2], d = m[3], det = a * d - b * c;
    var reflejada = det < 0;
    if (reflejada) { a = -a; b = -b; }
    var sx = Math.hypot(a, b), sy = Math.hypot(c, d);
    if (sx < EPS || sy < EPS || Math.abs(a * c + b * d) > 1e-4 * sx * sy) return null;
    var g = (Math.atan2(b, a) * 180) / Math.PI;
    return { posicion: ap(m, centro), sx: sx, sy: sy, rotacion: Math.abs(g) < 1e-9 ? 0 : g, reflejada: reflejada };
  }

  function redondas(live) { return (live.kinds || []).every(function (k) { return /^round$/i.test(typeof k === "string" ? k : ""); }); }

  // Porcentaje de redondeo de EffectCraft que más se acerca a un radio dado en una punta.
  function redondeo(live, i, escala) {
    var r = (live.radii || [])[i] || 0;
    if (!r) return 0;
    if (live.radii_relative) return 100 * Math.min(1, r);
    var pol = live.shape === "polygon", n = pol ? live.sides : live.points * 2;
    var paso = (2 * Math.PI) / n, yo = pol ? live.radius : i % 2 ? live.r2 : live.r1, otro = pol ? live.radius : i % 2 ? live.r1 : live.r2;
    var lado = Math.hypot(yo - otro * Math.cos(paso), otro * Math.sin(paso)) * escala;
    var medio = Math.atan2(otro * Math.sin(paso), Math.abs(yo - otro * Math.cos(paso)) || EPS); // mitad del ángulo de la punta
    var maximo = (lado / 2) * Math.tan(medio);
    return 100 * Math.min(1, r / Math.max(maximo, EPS));
  }

  function parametrica(live, opciones, avisos) {
    var t, g, s, e;
    if (live.shape === "rectangle" || live.shape === "ellipse") {
      if (live.shape === "ellipse" && live.pie && Math.abs(Math.abs(live.pie[1] - live.pie[0]) - 360) > EPS) return null;
      if (live.shape === "rectangle" && !redondas(live)) return null;
      t = descomponer(live.xf, [live.w / 2, live.h / 2]);
      if (!t) return null;
      var r = (live.radii || [0, 0, 0, 0]).slice();
      if (live.radii_relative) r = r.map(function (v) { return (v * Math.min(live.w, live.h)) / 2; });
      // Los radios que no caben se reducen en la misma proporción, como al dibujar.
      var cabe = Math.min(1, live.w / (r[0] + r[1] || EPS), live.w / (r[2] + r[3] || EPS), live.h / (r[1] + r[2] || EPS), live.h / (r[3] + r[0] || EPS));
      r = r.map(function (v) { return v * cabe; });
      if (t.reflejada) r = [r[1], r[0], r[3], r[2]];
      s = [t.sx, t.sy];
      var hayRadio = r.some(function (v) { return v > 0; });
      // Con esquinas redondas y escala desigual el tamaño no puede absorber la escala.
      var absorbe = live.shape === "ellipse" || !hayRadio || Math.abs(t.sx - t.sy) < 1e-4 * t.sx;
      g = { tipo: live.shape === "ellipse" ? "ellipse" : "rect", size: absorbe ? [live.w * s[0], live.h * s[1]] : [live.w, live.h] };
      if (g.tipo === "rect") g.esquinas = absorbe ? r.map(function (v) { return v * s[0]; }) : r;
      e = absorbe ? [100, 100] : [s[0] * 100, s[1] * 100];
    } else if (live.shape === "star" || live.shape === "polygon") {
      var pol = live.shape === "polygon", puntos = pol ? live.sides : live.points;
      var redondeada = (live.radii || []).some(function (v) { return v > 0; });
      if (puntos < 3) return null;
      t = descomponer(live.xf, [0, 0]);
      if (!t) return null;
      if (redondeada && !(opciones.estrellasRedondeadas && redondas(live))) {
        avisos.push(T("tiene puntas redondeadas y llega como trazado exacto"));
        return null;
      }
      var igual = Math.abs(t.sx - t.sy) < 1e-4 * t.sx, f = igual ? t.sx : 1, media = Math.sqrt(t.sx * t.sy);
      g = {
        tipo: "star", estrella: !pol, puntos: puntos,
        externo: (pol ? live.radius : live.r1) * f, interno: pol ? 0 : live.r2 * f,
        redondeoExterno: redondeada ? redondeo(live, 0, media) : 0,
        redondeoInterno: redondeada && !pol ? redondeo(live, 1, media) : 0,
      };
      if (redondeada) avisos.push(T("tiene puntas redondeadas: el redondeo es aproximado"));
      e = igual ? [100, 100] : [t.sx * 100, t.sy * 100];
      return { geometria: g, transform: { posicion: t.posicion, escala: e, rotacion: t.rotacion }, aproximada: redondeada };
    } else return null;
    return { geometria: g, transform: { posicion: t.posicion, escala: e, rotacion: t.rotacion } };
  }

  function recoger(nodo) {
    if (nodo.kind.type === "path") return trazados(nodo.kind.path);
    return (nodo.kind.children || []).reduce(function (a, h) { return a.concat(recoger(h)); }, []);
  }

  BridgeCraft.figura = function (nodo, opciones) {
    var avisos = [], geometrias = recoger(nodo), live = nodo.kind.type === "path" && nodo.kind.live;
    if (live && geometrias.length === 1) {
      var p = parametrica(live, opciones || {}, avisos);
      if (p && (p.aproximada || parecidos(contorno(p.geometria, p.transform), aplanar(geometrias[0]))))
        return { geometrias: [p.geometria], transform: p.transform, avisos: avisos };
      if (p) avisos.push(T("no coincide con sus parámetros y llega como trazado"));
    }
    return { geometrias: geometrias, transform: null, avisos: avisos };
  };
  // Límites visibles del trazado guardado, sin contar el trazo.
  BridgeCraft.limites = function (nodo) {
    return limites(recoger(nodo).reduce(function (a, g) { return a.concat(aplanar(g)); }, []));
  };
})();
