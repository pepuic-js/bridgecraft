// Apariencia de VectorCraft → rellenos, trazos y degradados de EffectCraft.
var BridgeCraft = BridgeCraft || {};
(function () {
  var T = BridgeCraft.T;
  var SIN_EQUIVALENTE = {
    conic: /*T*/ "degradado cónico sustituido por un color sólido", diamond: /*T*/ "degradado de rombo sustituido por un color sólido",
    freeform: /*T*/ "degradado libre sustituido por un color sólido", contour: /*T*/ "degradado de contorno sustituido por un color sólido",
  };
  function un(v) { return Math.min(1, Math.max(0, v)); }
  function num(v, def) { return typeof v === "number" ? v : def; }
  function redondo(v) { return Math.round(v * 1e6) / 1e6; }

  function aRgb(c, avisar) {
    if (c.model === "rgb") return [c.r, c.g, c.b];
    avisar(T("color {0} convertido a RGB", String(c.model).toUpperCase()));
    if (c.model === "gray") { var g = un(1 - c.k); return [g, g, g]; }
    if (c.model === "cmyk") return [c.c, c.m, c.y].map(function (v) { return un((1 - v) * (1 - c.k)); });
    // CIE Lab D50 → sRGB (matriz adaptada con Bradford).
    var y = (c.l + 16) / 116, x = y + c.a / 500, z = y - c.b / 200;
    function f(t) { return t > 6 / 29 ? t * t * t : 3 * (6 / 29) * (6 / 29) * (t - 4 / 29); }
    x = 0.96422 * f(x); y = f(y); z = 0.82521 * f(z);
    return [3.1338561 * x - 1.6168667 * y - 0.4906146 * z, -0.9787684 * x + 1.9161415 * y + 0.033454 * z, 0.0719453 * x - 0.2289914 * y + 1.4052427 * z]
      .map(function (v) { return un(v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055); });
  }

  function paradas(lista, avisar) {
    var colors = [], opacities = [];
    lista = lista.slice().sort(function (a, b) { return a.offset - b.offset; });
    lista.forEach(function (p, i) {
      var c = aRgb(p.color, avisar), o = num(p.opacity, 1), q = lista[i + 1], m = num(p.midpoint, 0.5);
      colors.push([redondo(p.offset), [c[0], c[1], c[2], 1]]);
      opacities.push([redondo(p.offset), o]);
      if (!q || Math.abs(m - 0.5) < 1e-3) return;
      var d = aRgb(q.color, avisar), en = redondo(p.offset + (q.offset - p.offset) * m);
      colors.push([en, [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2, (c[2] + d[2]) / 2, 1]]);
      opacities.push([en, (o + num(q.opacity, 1)) / 2]);
    });
    return { colors: colors, opacities: opacities };
  }

  function punto(p) { return Array.isArray(p) ? [p[0], p[1]] : [p.x, p.y]; }
  // Colocación de un degradado sin vector propio, como la calcula VectorCraft.
  function colocar(radial, b, angulo) {
    var a = (angulo * Math.PI) / 180, d = [Math.cos(a), -Math.sin(a)], w = b[2] - b[0], h = b[3] - b[1], c = [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2];
    var r = radial ? Math.max(w, h) / 2 : (w * Math.abs(d[0]) + h * Math.abs(d[1])) / 2;
    var fin = [c[0] + d[0] * r, c[1] + d[1] * r];
    return radial ? [c, fin] : [[c[0] - d[0] * r, c[1] - d[1] * r], fin];
  }

  var UNION = { Miter: 0, Round: 1, Bevel: 2 }, EXTREMO = { Butt: 0, Round: 1, Square: 2 };

  function trazo(it, p, avisar) {
    p.grosor = it.width;
    p.extremo = EXTREMO[it.cap] || 0;
    p.union = UNION[it.join] || 0;
    p.limite = num(it.miter_limit, 10);
    p.guiones = []; p.desfase = 0;
    if (it.align && it.align !== "Center") avisar(it.align === "Inside" ? T("trazo alineado dentro centrado") : T("trazo alineado fuera centrado"));
    if (it.brush) avisar(T("pincel omitido"));
    if (it.profile) avisar(T("perfil de anchura omitido"));
    if (it.start_arrow || it.end_arrow) avisar(T("puntas de flecha omitidas"));
    var d = it.dash && it.dash.pattern;
    if (d && d.length && d.every(function (v) { return v >= 0; }) && d.some(function (v) { return v > 0; })) {
      p.guiones = (d.length % 2 ? d.concat(d) : d).slice(0, 6);
      // EffectCraft toma un primer guion de 0 como «sin guiones»; con extremos redondos son puntos.
      p.guiones = p.guiones.map(function (v, i) { return i % 2 || v > 0 ? v : 0.01; });
      p.desfase = num(it.dash.offset, 0);
      if (d.length > 6 || (d.length % 2 && d.length > 3)) avisar(T("patrón de guiones recortado a tres pares"));
    }
  }

  BridgeCraft.pintura = function (apariencia, limites) {
    var out = [], avisos = [];
    function avisar(t) { if (avisos.indexOf(t) < 0) avisos.push(t); }
    ((apariencia && apariencia.items) || []).forEach(function (it) {
      var q = it.paint || { type: "none" }, esTrazo = it.kind === "stroke";
      if (it.visible === false || q.type === "none" || (esTrazo && !(it.width > 0))) return;
      if (q.type === "pattern") { avisar(T("patrón omitido")); return; }
      if (it.effects && it.effects.length) avisar(T("efectos de relleno o trazo omitidos"));
      var p = { tipo: esTrazo ? "stroke" : "fill" };
      if (q.type === "solid") p.color = aRgb(q.color, avisar);
      else {
        var g = q.gradient, clase = String(g.kind).toLowerCase();
        if (!g.stops.length) return;
        if (clase === "linear" || clase === "radial") {
          var radial = clase === "radial", v = q.geom ? [punto(q.geom.start), punto(q.geom.end)] : colocar(radial, limites, num(q.angle, 0));
          p.tipo = esTrazo ? "gstroke" : "gfill";
          p.radial = radial; p.inicio = v[0]; p.fin = v[1];
          p.colores = paradas(g.stops, avisar);
          if (radial && q.geom && (Math.abs(num(q.geom.aspect, 1) - 1) > 1e-3 || q.geom.focal)) avisar(T("degradado radial ovalado o descentrado convertido en circular"));
          if (g.spread && g.spread !== "Pad") avisar(T("repetición del degradado omitida"));
          if (g.method && g.method !== "Classic") avisar(T("mezcla de color del degradado aproximada"));
        } else {
          p.color = aRgb(g.stops[0].color, avisar);
          avisar(T(SIN_EQUIVALENTE[clase] || /*T*/ "degradado {0} sustituido por un color sólido", clase));
        }
      }
      p.opacidad = num(it.opacity, 1) * 100;
      p.fusion = it.blend || "Normal";
      if (esTrazo) trazo(it, p, avisar);
      out.push(p);
    });
    return { pinturas: out.reverse(), avisos: avisos }; // la primera es la de encima
  };
})();
