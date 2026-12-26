// Iconos y piezas visuales del panel, dibujados con trazos (sin imágenes externas).
var BridgeCraft = BridgeCraft || {};
(function () {
  var T = BridgeCraft.T;
  var VIOLETA = [0.49, 0.36, 0.98], VERDE = [0.06, 0.65, 0.53], AMBAR = [0.96, 0.62, 0.12], ROJO = [0.9, 0.3, 0.32], BLANCO = [1, 1, 1, 1], GRIS = [0.5, 0.5, 0.5];
  function alfa(c, a) { return [c[0], c[1], c[2], a]; }
  function mezcla(c, d, t) { return [0, 1, 2].map(function (i) { return c[i] + (d[i] - c[i]) * t; }).concat(1); }
  function brocha(g, c) { return g.newBrush(g.BrushType.SOLID_COLOR, c); }
  function pluma(g, c, w) { return g.newPen(g.PenType.SOLID_COLOR, c, w); }

  function arco(cx, cy, r, de, a) { // grados, 0 = derecha, sentido horario
    var p = [], n = Math.max(2, Math.ceil(Math.abs(a - de) / 15));
    for (var i = 0; i <= n; i++) { var t = ((de + ((a - de) * i) / n) * Math.PI) / 180; p.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
    return p;
  }
  function trazar(g, puntos, cerrar) {
    g.newPath();
    puntos.forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); });
    if (cerrar) g.closePath();
  }
  // Las formas se repiten en cada fila y en cada redibujado: se calculan una vez.
  var formas = {};
  function redondeado(g, x, y, w, h, r) {
    var clave = [x, y, w, h, r].join();
    if (formas[clave]) return formas[clave];
    r = Math.min(r, w / 2, h / 2);
    var d = r * 0.29; // esquinas pequeñas: un solo punto intermedio
    trazar(g, r > 6 ? arco(x + r, y + r, r, 180, 270).concat(arco(x + w - r, y + r, r, 270, 360), arco(x + w - r, y + h - r, r, 0, 90), arco(x + r, y + h - r, r, 90, 180)) :
      [[x, y + r], [x + d, y + d], [x + r, y], [x + w - r, y], [x + w - d, y + d], [x + w, y + r], [x + w, y + h - r], [x + w - d, y + h - d], [x + w - r, y + h], [x + r, y + h], [x + d, y + h - d], [x, y + h - r]], true);
    return (formas[clave] = g.currentPath);
  }
  function caja(g, x, y, w, h, r, fondo, borde) {
    if (fondo) g.fillPath(brocha(g, fondo), redondeado(g, x, y, w, h, r));
    if (borde) g.strokePath(pluma(g, borde, 1), redondeado(g, x + 0.5, y + 0.5, w - 1, h - 1, r));
  }

  // Cada icono es una lista de líneas en un cuadro de 24 × 24; `true` al final cierra la línea.
  var CHECK = [[4, 12.5], [9.5, 18], [20, 6.5]];
  var ESTRELLA = [];
  for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + (Math.PI * i) / 5, r = i % 2 ? 4.4 : 10; ESTRELLA.push([12 + r * Math.cos(a), 12.8 + r * Math.sin(a)]); }
  var ICONOS = {
    elegir: [[[2.5, 19.5], [2.5, 5], [9, 5], [11.5, 8], [21.5, 8], [21.5, 19.5], true], [[2.5, 12], [21.5, 12]]],
    recargar: [arco(12, 12, 8, -40, 260), [[18.8, 1.8], [18.4, 7.2], [13, 6.6]]],
    estrella: [ESTRELLA.concat([true])],
    // Una flecha que baja sobre una pila de capas.
    todas: [[[12, 1], [12, 9.5]], [[8, 5.8], [12, 9.8], [16, 5.8]], [[7, 10.6], [2.5, 13], [12, 18], [21.5, 13], [17, 10.6]], [[2.5, 17.6], [12, 22.6], [21.5, 17.6]]],
    // Una casilla marcada y la flecha que la trae.
    seleccion: [[[13, 7], [2.5, 7], [2.5, 21.5], [17, 21.5], [17, 15]], [[5.8, 14], [9, 17.2], [14, 11.6]], [[19.5, 1.5], [19.5, 10.5]], [[16, 7.2], [19.5, 10.8], [23, 7.2]]],
    actualizar: [arco(12, 12, 8.5, 190, 325), arco(12, 12, 8.5, 10, 145), [[19.6, 2.2], [19.2, 7.4], [14, 7]], [[4.4, 21.8], [4.8, 16.6], [10, 17]]],
    // Un globo terráqueo.
    idioma: [arco(12, 12, 9.5, 0, 360), [[2.5, 12], [21.5, 12]], arco(12, 12, 9.5, 0, 360).map(function (p) { return [12 + (p[0] - 12) * 0.42, p[1]]; })],
    check: [CHECK],
    info: [[[12, 10.5], [12, 18]], [[12, 5.4], [12, 7]]],
    alerta: [[[12, 5], [12, 13.5]], [[12, 17], [12, 18.6]]],
  };
  function icono(g, nombre, x, y, lado, color, grosor) {
    var k = lado / 24;
    ICONOS[nombre].forEach(function (l) {
      var cerrar = l[l.length - 1] === true, p = (cerrar ? l.slice(0, -1) : l).map(function (q) { return [x + q[0] * k, y + q[1] * k]; });
      trazar(g, p, cerrar);
      g.strokePath(pluma(g, color, grosor || 1.8));
    });
  }

  function recortar(g, texto, ancho) {
    if (g.measureString(texto).width <= ancho) return texto;
    while (texto.length > 1 && g.measureString(texto + "…").width > ancho) texto = texto.slice(0, -1);
    return texto + "…";
  }
  function lineas(g, texto, ancho) {
    var r = [], l = "";
    texto.split(" ").forEach(function (p) {
      if (l && g.measureString(l + " " + p).width > ancho) { r.push(l); l = p; } else l = l ? l + " " + p : p;
    });
    return r.concat(l);
  }

  // Botón de icono. `estilo()` devuelve {icono, fondo, borde, color, cuenta, letras}; se consulta al dibujar.
  function boton(b, estilo) {
    b.addEventListener("mouseover", function () { b.encima = true; });
    b.addEventListener("mouseout", function () { b.encima = false; });
    b.onDraw = function () {
      var g = this.graphics, w = this.size.width, h = this.size.height, e = estilo(), fondo = e.fondo;
      if (b.encima) fondo = fondo && (fondo[3] === undefined || fondo[3] === 1) ? mezcla(fondo, [1, 1, 1], 0.18) : alfa(e.borde || GRIS, 0.32);
      caja(g, 0, 0, w, h, 9, fondo, e.borde && alfa(e.borde, b.encima ? 1 : 0.7));
      var lado = h >= 40 ? 26 : 18, x = (w - lado) / 2 - (e.cuenta ? 9 : e.letras ? 10 : 0);
      icono(g, e.icono, x, (h - lado) / 2, lado, e.color, h >= 40 ? 2 : 1.6);
      if (e.letras) g.drawString(e.letras, pluma(g, e.color, 1), x + lado + 5, h / 2 - 7, { size: 11 });
      if (e.cuenta) {
        var t = String(e.cuenta), a = 12 + t.length * 7;
        caja(g, x + lado + 6, h / 2 - 9, a, 18, 9, alfa(VIOLETA, 1));
        g.drawString(t, pluma(g, BLANCO, 1), x + lado + 12, h / 2 - 7, { size: 11 });
      }
    };
  }

  function casilla(g, x, y, valor) { // true, false o "parte"
    caja(g, x, y, 16, 16, 4, valor ? alfa(VIOLETA, 1) : alfa(GRIS, 0.15), valor ? null : alfa(GRIS, 0.9));
    if (valor === true) icono(g, "check", x + 2, y + 2, 12, BLANCO, 2);
    if (valor === "parte") { trazar(g, [[x + 4, y + 8], [x + 12, y + 8]]); g.strokePath(pluma(g, BLANCO, 2)); }
  }
  // Fila de la lista: casilla, muestra de color, nombre y situación. `f`: {nombre, colores, traida}.
  function fila(c, f) {
    var corto, medido;
    c.onDraw = function () {
      var g = this.graphics, w = this.size.width, h = this.size.height, pildora = f.traida ? T("traída") : T("nueva"), color = f.traida ? VERDE : AMBAR;
      caja(g, 0, 0, w, h, 6, c.value ? alfa(VIOLETA, 0.22) : alfa(GRIS, 0.08));
      casilla(g, 8, h / 2 - 8, c.value);
      f.colores.forEach(function (k, i) {
        var a = 14 / f.colores.length;
        g.newPath(); g.rectPath(33 + a * i, h / 2 - 7, a, 14); g.fillPath(brocha(g, k));
      });
      g.newPath(); g.rectPath(33, h / 2 - 7, 14, 14); g.strokePath(pluma(g, alfa(GRIS, 0.8), 1));
      if (medido !== w) { corto = recortar(g, f.nombre, w - 125); medido = w; }
      g.drawString(corto, pluma(g, null, 1), 56, h / 2 - 8);
      caja(g, w - 60, h / 2 - 9, 53, 18, 6, alfa(color, 0.2));
      g.drawString(pildora, pluma(g, alfa(color, 1), 1), w - 51, h / 2 - 7, { size: 11 });
    };
  }

  // Cabecera: un puente y el archivo elegido.
  function cabecera(c) {
    c.onDraw = function () {
      var g = this.graphics, w = this.size.width, h = this.size.height, i;
      caja(g, 0, 0, w, h, 10, [0.2, 0.14, 0.42, 1]);
      g.newPath(); g.ellipsePath(w - 72, 6, 38, 38); g.fillPath(brocha(g, alfa(VIOLETA, 0.4)));
      g.newPath(); g.ellipsePath(w - 40, 20, 30, 30); g.fillPath(brocha(g, alfa(VERDE, 0.55)));
      var y = h / 2 + 9;
      trazar(g, [[10, y], [46, y]]); g.strokePath(pluma(g, BLANCO, 2.5));
      trazar(g, arco(28, y + 1, 16, 180, 360)); g.strokePath(pluma(g, [0.72, 0.64, 1, 1], 2.5));
      for (i = -1; i <= 1; i++) { trazar(g, [[28 + i * 8, y], [28 + i * 8, y - (i ? 13 : 15)]]); g.strokePath(pluma(g, [0.72, 0.64, 1, 1], 1.4)); }
      g.drawString("BridgeCraft", pluma(g, BLANCO, 1), 56, h / 2 - 19, { size: 15 });
      g.drawString(recortar(g, this.text, w - 66), pluma(g, [0.85, 0.82, 1, 1], 1), 56, h / 2 + 3);
    };
  }

  var CLASES = { info: [VIOLETA, "info"], bien: [VERDE, "check"], error: [ROJO, "alerta"] };
  function mensaje(c) {
    c.clase = "info";
    c.alto = function (ancho) { return 14 + 16 * lineas(c.graphics, c.text, ancho - 44).length; };
    c.onDraw = function () {
      var g = this.graphics, w = this.size.width, h = this.size.height, k = CLASES[c.clase];
      caja(g, 0, 0, w, h, 8, alfa(k[0], 0.16));
      caja(g, 8, 6, 18, 18, 9, alfa(k[0], 1));
      icono(g, k[1], 11, 9, 12, BLANCO, 2);
      lineas(g, c.text, w - 44).forEach(function (l, i) { g.drawString(l, pluma(g, null, 1), 34, 7 + 16 * i); });
    };
  }
  function altoTexto(c, ancho) { // EffectCraft no lo dibuja más bajo de 72
    var n = c.text.split("\n").reduce(function (s, l) { return s + lineas(c.graphics, l, ancho - 24).length; }, 0);
    return Math.max(72, 12 + 16 * Math.min(6, n));
  }
  // Encabezado de la lista: una casilla para todas. `cuenta()` devuelve [marcadas, total].
  function todas(c, cuenta) {
    c.onDraw = function () {
      var g = this.graphics, h = this.size.height, n = cuenta();
      casilla(g, 8, h / 2 - 8, n[0] === 0 ? false : n[0] === n[1] ? true : "parte");
      g.drawString(n[0] ? T("{0} de {1} marcadas", n[0], n[1]) : T("{0} capas", n[1]), pluma(g, null, 1), 33, h / 2 - 8);
    };
  }

  BridgeCraft.dibujo = { boton: boton, fila: fila, cabecera: cabecera, mensaje: mensaje, todas: todas, altoTexto: altoTexto, VIOLETA: VIOLETA, VERDE: VERDE, AMBAR: AMBAR, GRIS: GRIS, BLANCO: BLANCO };
})();
