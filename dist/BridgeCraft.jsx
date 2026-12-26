// BridgeCraft 1.1.0 — trae capas de VectorCraft y PhotoCraft a EffectCraft. Generado por construir.mjs.
/*
MIT License

Copyright (c) 2026 Luis Sanchez

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
// Idioma de los textos: español (el del código) o inglés (el diccionario de abajo).
//
// Todo texto visible se escribe T("…", valores) o, si se traduce más tarde, precedido de /*T*/.
var BridgeCraft = BridgeCraft || {};
(function () {
  BridgeCraft.idioma = "es";
  BridgeCraft.T = function (texto) {
    var a = arguments, t = BridgeCraft.idioma === "en" ? BridgeCraft.INGLES[texto] || texto : texto;
    return t.replace(/\{(\d)\}/g, function (_, i) { return String(a[Number(i) + 1]); });
  };

  // El idioma en que se ve EffectCraft. Con "Match System" no lo dice, y `app.isoLanguage` responde
  // siempre inglés en la 0.27: se consulta por si una versión futura lo corrige.
  BridgeCraft.idiomaDelPrograma = function () {
    var v = "system";
    try { v = __call("prefs.get", { key: "general.language" }); } catch (e) {}
    if (v === "system") v = app.isoLanguage;
    return /^es/i.test(String(v)) ? "es" : "en";
  };
  // Lo elegido con el botón: "es", "en" o "auto" (seguir a EffectCraft).
  BridgeCraft.iniciarIdioma = function () {
    var v = "auto";
    try { if (app.settings.haveSetting("BridgeCraft", "idioma")) v = app.settings.getSetting("BridgeCraft", "idioma"); } catch (e) {}
    BridgeCraft.idioma = v === "es" || v === "en" ? v : BridgeCraft.idiomaDelPrograma();
  };
  BridgeCraft.cambiarIdioma = function () {
    var v = BridgeCraft.idioma === "es" ? "en" : "es";
    BridgeCraft.idioma = v;
    try { app.settings.saveSetting("BridgeCraft", "idioma", v === BridgeCraft.idiomaDelPrograma() ? "auto" : v); } catch (e) {}
  };

  BridgeCraft.INGLES = {
    // Panel
    "Ningún archivo elegido": "No file chosen",
    "Elige un archivo de VectorCraft o PhotoCraft.": "Choose a VectorCraft or PhotoCraft file.",
    "Traer todas": "Import all",
    "Traer todas: crea en EffectCraft todas las capas del archivo que aún no hayas traído.": "Import all: creates every layer from the file that you have not imported yet.",
    "Traer selección": "Import selection",
    "Traer selección: crea solo las capas que tengan la casilla marcada.": "Import selection: creates only the ticked layers.",
    "Actualizar": "Update",
    "Actualizar: vuelve a leer el archivo y pone al día los píxeles del documento, sin tocar tu animación.": "Update: reads the file again and refreshes the document's pixels, without touching your animation.",
    "Actualizar: vuelve a leer el archivo y pone al día la capa marcada que ya trajiste, sin tocar tu animación.": "Update: reads the file again and refreshes the ticked layer if you already imported it, without touching your animation.",
    "Actualizar: vuelve a leer el archivo y pone al día las {0} capas marcadas que ya trajiste, sin tocar tu animación.": "Update: reads the file again and refreshes the {0} ticked layers you already imported, without touching your animation.",
    "Actualizar: vuelve a leer el archivo y pone al día todas las capas que ya trajiste, sin tocar tu animación.": "Update: reads the file again and refreshes every layer you already imported, without touching your animation.",
    "Elegir archivo": "Choose file",
    "Elegir archivo: abre un documento guardado de VectorCraft o PhotoCraft.": "Choose file: opens a saved VectorCraft or PhotoCraft document.",
    "Recargar": "Reload",
    "Recargar la lista: vuelve a leer el archivo sin cambiar nada en tu composición.": "Reload the list: reads the file again without changing your composition.",
    "Estrellas redondeadas editables": "Editable rounded stars",
    "Estrellas redondeadas editables: si está encendido, llegan como estrella con puntas y radios editables, con un redondeo aproximado. Apagado, llegan como trazado exacto.": "Editable rounded stars: when on, they arrive as stars with editable points and radii, and approximate rounding. When off, they arrive as exact paths.",
    "Detalles de lo que llegó distinto o no se pudo traer.": "Details of anything that changed or could not be imported.",
    "Marcar todas": "Tick all",
    "Marcar o desmarcar todas las capas de la lista.": "Tick or untick every layer in the list.",
    "{0} de {1} marcadas": "{0} of {1} ticked",
    "{0} capas": "{0} layers",
    "nueva": "new",
    "traída": "added",
    "{0}: ya está en tu proyecto.": "{0}: already in your project.",
    "{0}: aún no está en tu proyecto.": "{0}: not in your project yet.",
    "Se importará el documento completo.": "The whole document will be imported.",
    "1 aviso": "1 warning",
    "{0} avisos": "{0} warnings",
    "1 capa lista": "1 layer ready",
    "{0} capas listas": "{0} layers ready",
    "1 capa traída": "1 layer imported",
    "{0} capas traídas": "{0} layers imported",
    "1 capa actualizada": "1 layer updated",
    "{0} capas actualizadas": "{0} layers updated",
    "Documento de PhotoCraft listo.": "PhotoCraft document ready.",
    "Documento importado como composición.": "Document imported as a composition.",
    "Píxeles recargados.": "Pixels reloaded.",
    "Las capas añadidas, quitadas o reordenadas en PhotoCraft no se reflejan: para eso, pulsa Traer todas e importa el documento otra vez.": "Layers added, removed or reordered in PhotoCraft are not picked up. For that, press Import all to import the document again.",
    "No se ha traído ninguna capa: ya estaban en el proyecto. Usa Actualizar.": "Nothing was imported: the layers were already in the project. Use Update.",
    "Elegir un archivo de VectorCraft o PhotoCraft": "Choose a VectorCraft or PhotoCraft file",
    "VectorCraft y PhotoCraft": "VectorCraft and PhotoCraft",
    // Errores
    "Elige un archivo primero.": "Choose a file first.",
    "Elige un archivo .vectorcraft o .pcraft.": "Choose a .vectorcraft or .pcraft file.",
    "No se encuentra el archivo o no hay permiso para leerlo. Vuelve a elegirlo.": "The file cannot be found or read. Choose it again.",
    "No se puede abrir el archivo.": "The file cannot be opened.",
    "Un documento de PhotoCraft se trae completo: usa Traer todas.": "A PhotoCraft document is imported whole: use Import all.",
    "Marca al menos una capa de la lista, o usa Traer todas.": "Tick at least one layer in the list, or use Import all.",
    "Ninguna de las capas marcadas está en el proyecto. Pulsa Traer selección primero.": "None of the ticked layers are in the project. Press Import selection first.",
    "Aún no hay capas de este archivo en el proyecto. Pulsa Traer todas primero.": "No layers from this file are in the project yet. Press Import all first.",
    "Este documento aún no está en el proyecto. Pulsa Traer todas primero.": "This document is not in the project yet. Press Import all first.",
    "Usa File ▸ Reload Footage sobre las capas del documento.": "Use File ▸ Reload Footage on the document's layers.",
    "Esta versión de EffectCraft no es compatible con BridgeCraft.": "This version of EffectCraft is not compatible with BridgeCraft.",
    "El archivo no es un archivo de VectorCraft válido o está dañado.": "The file is not a valid VectorCraft file, or it is damaged.",
    "El archivo está comprimido. Guárdalo en VectorCraft sin compresión e inténtalo de nuevo.": "The file is compressed. Save it in VectorCraft without compression and try again.",
    "El archivo usa la versión {0} del formato de VectorCraft; este panel admite hasta la {1}.": "The file uses version {0} of the VectorCraft format; this panel supports up to version {1}.",
    // Nombres que se escriben en el proyecto
    "BridgeCraft: Traer": "BridgeCraft: Import",
    "BridgeCraft: Actualizar": "BridgeCraft: Update",
    "Capa {0}": "Layer {0}",
    "Figura": "Shape",
    "Rectángulo": "Rectangle",
    "Elipse": "Ellipse",
    "Estrella": "Star",
    "Trazado": "Path",
    // Avisos
    "«{0}»: {1}.": "“{0}”: {1}.",
    "«{0}» › {1}: {2}.": "“{0}” › {1}: {2}.",
    "texto omitido": "text skipped",
    "imagen omitida": "image skipped",
    "símbolo omitido": "symbol skipped",
    "malla de degradado omitida": "gradient mesh skipped",
    "fusión de objetos omitida": "object blend skipped",
    "envolvente omitida": "envelope skipped",
    "gráfico omitido": "graph skipped",
    "{0} omitido": "{0} skipped",
    "objeto oculto omitido": "hidden object skipped",
    "objeto con máscara de opacidad omitido": "object with an opacity mask skipped",
    "grupo con máscara de recorte omitido": "group with a clipping mask skipped",
    "forma compuesta en vivo omitida; expándela en VectorCraft": "live compound shape skipped; expand it in VectorCraft",
    "efecto omitido": "effect skipped",
    "relleno o trazo aplicado al grupo omitido": "fill or stroke applied to the group skipped",
    "elemento fuera de una capa omitido": "item outside a layer skipped",
    "capa de plantilla omitida": "template layer skipped",
    "capa con máscara de recorte omitida": "layer with a clipping mask skipped",
    "capa con máscara de opacidad omitida": "layer with an opacity mask skipped",
    "apariencia aplicada a la capa omitida": "appearance applied to the layer skipped",
    "capa vacía o sin nada que traer": "empty layer, or nothing in it can be imported",
    "su modo de fusión ({0}) no tiene efecto en EffectCraft": "its blend mode ({0}) has no effect in EffectCraft",
    "su opacidad se aplica a cada relleno y trazo por separado; donde se solapan se verá distinto": "its opacity applies to each fill and stroke separately; it will look different where they overlap",
    "su modo de fusión solo mezcla dentro de esta capa": "its blend mode only blends inside this layer",
    "tiene puntas redondeadas y llega como trazado exacto": "has rounded points and arrives as an exact path",
    "tiene puntas redondeadas: el redondeo es aproximado": "has rounded points: the rounding is approximate",
    "no coincide con sus parámetros y llega como trazado": "does not match its parameters and arrives as a path",
    "color {0} convertido a RGB": "{0} color converted to RGB",
    "trazo alineado dentro centrado": "stroke aligned inside is now centered",
    "trazo alineado fuera centrado": "stroke aligned outside is now centered",
    "pincel omitido": "brush skipped",
    "perfil de anchura omitido": "width profile skipped",
    "puntas de flecha omitidas": "arrowheads skipped",
    "patrón de guiones recortado a tres pares": "dash pattern cut to three pairs",
    "patrón omitido": "pattern skipped",
    "efectos de relleno o trazo omitidos": "fill or stroke effects skipped",
    "degradado radial ovalado o descentrado convertido en circular": "oval or off-center radial gradient made circular",
    "repetición del degradado omitida": "gradient repeat skipped",
    "mezcla de color del degradado aproximada": "gradient color blending approximated",
    "degradado cónico sustituido por un color sólido": "conic gradient replaced with a solid color",
    "degradado de rombo sustituido por un color sólido": "diamond gradient replaced with a solid color",
    "degradado libre sustituido por un color sólido": "freeform gradient replaced with a solid color",
    "degradado de contorno sustituido por un color sólido": "contour gradient replaced with a solid color",
    "degradado {0} sustituido por un color sólido": "{0} gradient replaced with a solid color",
    "«{0}» de «{1}» está animada y no se ha cambiado": "“{0}” in “{1}” is animated and was not changed",
    "la visibilidad cambió en VectorCraft, pero la modificaste aquí; se conserva la tuya": "the visibility changed in VectorCraft, but you also changed it here; yours is kept",
    "el modo de fusión cambió en VectorCraft, pero lo modificaste aquí; se conserva el tuyo": "the blend mode changed in VectorCraft, but you also changed it here; yours is kept",
    "su opacidad pasó a {0} % en VectorCraft; la de la capa no se toca, ajústala tú": "its opacity changed to {0}% in VectorCraft; the layer's opacity is left alone, so adjust it yourself",
    "«{0}» ya no está en el archivo o quedó vacía; se conserva sin cambios.": "“{0}” is no longer in the file, or is now empty; it is kept unchanged.",
    "tiene formas añadidas, quitadas o reordenadas a mano y no se ha cambiado": "has shapes added, removed or reordered by hand and was not changed",
    "cambió de estructura y tiene animación dentro de las formas; no se ha cambiado": "its structure changed and it has animation inside its shapes; it was not changed",
  };
})();

// Bytes de un .vectorcraft (un carácter por byte) → documento validado.
var BridgeCraft = BridgeCraft || {};
(function () {
  var T = BridgeCraft.T;
  var VERSION_MAXIMA = 5;
  var SEPARADOR = "\n\0VCBLOBS\0"; // lo que VectorCraft escribe entre el JSON y los datos binarios
  var INVALIDO = /*T*/ "El archivo no es un archivo de VectorCraft válido o está dañado.";

  function utf8(b) {
    var trozos = [], s = "", i = 0, n = b.length;
    while (i < n) {
      var c = b.charCodeAt(i++);
      if (c >= 0xf0) c = ((c & 7) << 18) | ((b.charCodeAt(i++) & 63) << 12) | ((b.charCodeAt(i++) & 63) << 6) | (b.charCodeAt(i++) & 63);
      else if (c >= 0xe0) c = ((c & 15) << 12) | ((b.charCodeAt(i++) & 63) << 6) | (b.charCodeAt(i++) & 63);
      else if (c >= 0xc0) c = ((c & 31) << 6) | (b.charCodeAt(i++) & 63);
      s += String.fromCodePoint(c);
      if (s.length > 8192) { trozos.push(s); s = ""; }
    }
    trozos.push(s);
    return trozos.join("");
  }

  BridgeCraft.leer = function (binario) {
    if (binario.charCodeAt(0) === 0x1f && binario.charCodeAt(1) === 0x8b)
      throw new Error(T("El archivo está comprimido. Guárdalo en VectorCraft sin compresión e inténtalo de nuevo."));
    var corte = binario.indexOf(SEPARADOR);
    var json = corte < 0 ? binario : binario.slice(0, corte);
    var d;
    // El recorrido byte a byte solo hace falta si hay caracteres fuera de ASCII.
    try { d = JSON.parse(/[\x80-\xff]/.test(json) ? utf8(json) : json); } catch (e) { throw new Error(T(INVALIDO)); }
    if (!d || (d.format !== "vectorcraft" && d.format !== "drawcraft") || typeof d.version !== "number") throw new Error(T(INVALIDO));
    if (d.version > VERSION_MAXIMA)
      throw new Error(T("El archivo usa la versión {0} del formato de VectorCraft; este panel admite hasta la {1}.", d.version, VERSION_MAXIMA));
    if (!d.document || !Array.isArray(d.document.layers)) throw new Error(T(INVALIDO));
    return { version: d.version, documento: d.document };
  };
})();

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

// Ventana y acciones.
(function (anfitrion) {
  BridgeCraft.iniciarIdioma();
  var T = BridgeCraft.T, D = BridgeCraft.dibujo, MARGEN = 10, HUECO = 6, FILA = 28;
  var acoplado = anfitrion instanceof Panel;
  var ui = acoplado ? anfitrion : new Window("palette", "BridgeCraft", undefined, { resizeable: true });
  ui.orientation = "column";
  ui.alignChildren = ["left", "top"]; // anchos explícitos en ajustar()
  ui.margins = MARGEN;
  ui.spacing = HUECO;

  var titulo = "", archivo = null, conv = null, foto = false; // `foto`: el archivo elegido es de PhotoCraft
  var marcadas = {}, traidas = {}, zona = [300, 0]; // `zona`: tamaño que da EffectCraft al panel

  var nombre = ui.add("statictext", undefined, "", { name: "archivo" });
  D.cabecera(nombre);
  nombre.alto = function () { return 56; };

  var rotulos = []; // [control, título, descripción] sin traducir: textos() los pone en el idioma actual
  function barra(alto) {
    var g = ui.add("group");
    g.alignChildren = ["fill", "fill"];
    g.spacing = HUECO;
    g.alto = function () { return alto; };
    return g;
  }
  function boton(barra, tipo, clave, titulo, ayuda, f, estilo) {
    var b = barra.add(tipo, undefined, "", { name: clave });
    rotulos.push([b, titulo, ayuda]);
    b.onClick = accion(f);
    D.boton(b, estilo);
    return b;
  }
  function sobrio(icono) { return function () { return { icono: icono, fondo: null, borde: D.GRIS, color: null }; }; }

  var principal = barra(46);
  boton(principal, "button", "traerTodas", /*T*/ "Traer todas", /*T*/ "Traer todas: crea en EffectCraft todas las capas del archivo que aún no hayas traído.", function () { traer(null); },
    function () { return { icono: "todas", fondo: D.VIOLETA, color: D.BLANCO }; });
  boton(principal, "button", "traerSeleccion", /*T*/ "Traer selección", /*T*/ "Traer selección: crea solo las capas que tengan la casilla marcada.", function () { traer(elegidas()); },
    function () { var n = cuenta()[0]; return { icono: "seleccion", borde: n ? D.VIOLETA : D.GRIS, color: null, cuenta: n }; });
  var bActualizar = boton(principal, "button", "actualizar", /*T*/ "Actualizar", "", actualizar,
    function () { return { icono: "actualizar", fondo: D.VERDE, color: D.BLANCO }; });

  var menor = barra(30);
  boton(menor, "button", "elegir", /*T*/ "Elegir archivo", /*T*/ "Elegir archivo: abre un documento guardado de VectorCraft o PhotoCraft.", elegir, sobrio("elegir"));
  boton(menor, "button", "recargar", /*T*/ "Recargar", /*T*/ "Recargar la lista: vuelve a leer el archivo sin cambiar nada en tu composición.", function () { exigirArchivo(); cargar(); listo(); }, sobrio("recargar"));
  var redondeadas = boton(menor, "checkbox", "redondeadas", /*T*/ "Estrellas redondeadas editables",
    /*T*/ "Estrellas redondeadas editables: si está encendido, llegan como estrella con puntas y radios editables, con un redondeo aproximado. Apagado, llegan como trazado exacto.",
    function () { if (archivo && !foto) { cargar(); listo(); } },
    function () { return redondeadas.value ? { icono: "estrella", fondo: D.AMBAR, color: D.BLANCO } : sobrio("estrella")(); });
  // Muestra el idioma actual; la descripción va en los dos, para quien no entienda el que hay.
  var bIdioma = boton(menor, "button", "idioma", "", "", cambiarIdioma, function () { return { icono: "idioma", borde: D.GRIS, color: null, letras: BridgeCraft.idioma.toUpperCase() }; });

  var estado = ui.add("statictext", undefined, "", { name: "estado" });
  D.mensaje(estado);
  var avisos = ui.add("edittext", undefined, "", { name: "avisos", multiline: true, readonly: true });
  avisos.alto = function (ancho) { return D.altoTexto(avisos, ancho); };
  avisos.visible = false;
  var cabeza = ui.add("button", undefined, "", { name: "todas" });
  rotulos.push([cabeza, /*T*/ "Marcar todas", /*T*/ "Marcar o desmarcar todas las capas de la lista."]);
  cabeza.alto = function () { return 24; };
  cabeza.visible = false;
  D.todas(cabeza, cuenta);
  cabeza.onClick = function () {
    var n = cuenta(), v = n[0] < n[1];
    lista.children.forEach(function (c) { c.value = v; marcadas[c.idCapa] = v; });
    ayudas();
  };
  var lista = ui.add("group", undefined, "", { name: "lista" });
  lista.orientation = "column";
  lista.alignChildren = ["fill", "top"];
  lista.spacing = 2;
  lista.alto = function () { return Math.max(1, lista.children.length * (FILA + 2) - 2); };

  // --- Tamaño ----------------------------------------------------------------------------------
  // EffectCraft solo ofrece desplazamiento si la ventana declara más alto del que tiene su hueco.
  function ajustar() {
    var visibles = ui.children.filter(function (c) { return c.visible !== false; });
    function medir(w) {
      var ancho = w - 2 * MARGEN;
      return visibles.reduce(function (s, c) {
        var h = c.alto(ancho), hijos = c.children || [], fila = c.orientation === "row";
        // El ancho siempre explícito: si no, EffectCraft lo calcula con el texto, que aquí no se dibuja.
        hijos.forEach(function (b) { b.preferredSize = fila ? [Math.floor((ancho - HUECO * (hijos.length - 1)) / hijos.length), h] : [ancho, FILA]; });
        c.preferredSize = [ancho, h];
        return s + h + HUECO;
      }, 2 * MARGEN - HUECO);
    }
    var w = zona[0], alto = medir(w);
    if (acoplado && alto > zona[1]) { w = Math.max(200, w - 12); alto = medir(w); } // sitio para la barra
    ui.size = [w, Math.max(alto, zona[1])];
    ui.layout.layout(true);
  }
  ui.onResize = function () {
    var s = this.size;
    zona = [Math.max(200, s.width), acoplado ? s.height : 0];
    ajustar();
  };

  // --- Mensajes --------------------------------------------------------------------------------
  function accion(f) {
    return function () {
      try { f(); } catch (e) { decir("error", e && e.message ? e.message : String(e), []); }
      ayudas();
      ajustar();
    };
  }
  function textos() {
    rotulos.forEach(function (r) { r[0].text = r[1] && T(r[1]); r[0].helpTip = r[2] && T(r[2]); });
    bIdioma.helpTip = BridgeCraft.idioma === "es" ? "Switch to English / Cambiar a inglés" : "Cambiar a español / Switch to Spanish"; /* en los dos idiomas */
    avisos.helpTip = T("Detalles de lo que llegó distinto o no se pudo traer.");
    nombre.text = titulo || T("Ningún archivo elegido");
    if (!archivo) decir("info", T("Elige un archivo de VectorCraft o PhotoCraft."), []);
    ayudas();
  }
  function cambiarIdioma() {
    BridgeCraft.cambiarIdioma();
    textos();
    if (archivo) { cargar(); listo(); }
  }
  function decir(clase, texto, notas) {
    estado.clase = clase;
    estado.text = texto + (notas.length ? " · " + (notas.length === 1 ? T("1 aviso") : T("{0} avisos", notas.length)) : "");
    avisos.text = notas.join("\n");
    avisos.visible = notas.length > 0;
  }
  function ayudas() {
    var n = cuenta()[0];
    bActualizar.helpTip = foto ? T("Actualizar: vuelve a leer el archivo y pone al día los píxeles del documento, sin tocar tu animación.") :
      n > 1 ? T("Actualizar: vuelve a leer el archivo y pone al día las {0} capas marcadas que ya trajiste, sin tocar tu animación.", n) :
      n ? T("Actualizar: vuelve a leer el archivo y pone al día la capa marcada que ya trajiste, sin tocar tu animación.") :
      T("Actualizar: vuelve a leer el archivo y pone al día todas las capas que ya trajiste, sin tocar tu animación.");
  }
  function exigirArchivo() { if (!archivo) throw new Error(T("Elige un archivo primero.")); }

  // --- Archivo y lista -------------------------------------------------------------------------
  function elegir() {
    var f = File.openDialog(T("Elegir un archivo de VectorCraft o PhotoCraft"), T("VectorCraft y PhotoCraft") + ":*.vectorcraft;*.pcraft");
    if (!f) return;
    archivo = null; conv = null; marcadas = {}; vaciar(); nombre.text = titulo = f.name;
    if (!/\.(vectorcraft|pcraft)$/i.test(f.name)) throw new Error(T("Elige un archivo .vectorcraft o .pcraft."));
    foto = /\.pcraft$/i.test(f.name);
    archivo = f;
    try { cargar(); } catch (e) { archivo = null; throw e; }
    listo();
  }
  function existe() {
    var hay = false;
    try { hay = archivo.exists; } catch (e) {}
    if (!hay) throw new Error(T("No se encuentra el archivo o no hay permiso para leerlo. Vuelve a elegirlo."));
  }
  // Lee y convierte todo antes de cambiar nada: si falla, se conserva lo que ya había.
  function cargar() {
    existe();
    if (!foto) {
      archivo.encoding = "BINARY";
      if (!archivo.open("r")) throw new Error(T("No se puede abrir el archivo."));
      var datos;
      try { datos = archivo.read(); } finally { archivo.close(); }
      conv = BridgeCraft.convertir(BridgeCraft.leer(datos).documento, BridgeCraft.opciones(archivo.fsName, redondeadas.value));
    }
    pintar();
  }
  function vaciar() { lista.children = []; cabeza.visible = false; }
  function colores(grupos) { // los de la primera pintura, como muestra
    for (var i = 0; i < grupos.length; i++) {
      var p = grupos[i].pinturas[0];
      if (p) return p.color ? [p.color.concat(1)] : p.colores.colors.slice(0, 4).map(function (c) { return c[1]; });
      var h = colores(grupos[i].hijos);
      if (h.length) return h;
    }
    return [];
  }
  function pintar() {
    vaciar();
    if (foto) {
      lista.add("statictext", undefined, T("Se importará el documento completo."));
      return;
    }
    traidas = BridgeCraft.traidas(archivo.fsName);
    conv.capas.forEach(function (c) {
      var ya = !!traidas[c.id], f = lista.add("checkbox", undefined, c.nombre + "  —  " + (ya ? T("traída") : T("nueva")));
      f.idCapa = c.id;
      f.value = !!marcadas[c.id];
      f.helpTip = ya ? T("{0}: ya está en tu proyecto.", c.nombre) : T("{0}: aún no está en tu proyecto.", c.nombre);
      f.onClick = function () { marcadas[c.id] = f.value; ayudas(); };
      D.fila(f, { nombre: c.nombre, colores: colores(c.grupos), traida: ya });
    });
    cabeza.visible = conv.capas.length > 0;
  }
  function listo() {
    if (foto) decir("info", T("Documento de PhotoCraft listo."), []);
    else decir("info", conv.capas.length === 1 ? T("1 capa lista") : T("{0} capas listas", conv.capas.length), conv.avisos);
  }
  function filas() { return lista.children.filter(function (c) { return c.type === "checkbox"; }); }
  function cuenta() { var f = filas(); return [f.filter(function (c) { return c.value; }).length, f.length]; }
  function elegidas() { return filas().filter(function (c) { return c.value; }).map(function (c) { return c.idCapa; }); }
  function avisosDe(ids) {
    return conv.capas.reduce(function (a, c) { return !ids || ids.indexOf(c.id) >= 0 ? a.concat(c.avisos) : a; }, []);
  }

  // --- Acciones --------------------------------------------------------------------------------
  function traer(ids) {
    exigirArchivo();
    if (foto) {
      if (ids) throw new Error(T("Un documento de PhotoCraft se trae completo: usa Traer todas."));
      return importar();
    }
    if (ids && !ids.length) throw new Error(T("Marca al menos una capa de la lista, o usa Traer todas."));
    cargar();
    var r = BridgeCraft.traer(conv, archivo.fsName, ids);
    pintar();
    if (!r.creadas) decir("info", T("No se ha traído ninguna capa: ya estaban en el proyecto. Usa Actualizar."), []);
    else decir("bien", r.creadas === 1 ? T("1 capa traída") : T("{0} capas traídas", r.creadas), r.avisos.concat(avisosDe(ids)));
  }
  function actualizar() {
    exigirArchivo();
    if (foto) return recargarFoto();
    var ids = elegidas(), ya = BridgeCraft.traidas(archivo.fsName), hay = false;
    if (!ids.length) ids = null;
    for (var id in ya) if (!ids || ids.indexOf(Number(id)) >= 0) hay = true;
    if (!hay) throw new Error(ids ? T("Ninguna de las capas marcadas está en el proyecto. Pulsa Traer selección primero.") : T("Aún no hay capas de este archivo en el proyecto. Pulsa Traer todas primero."));
    cargar();
    var r = BridgeCraft.actualizar(conv, archivo.fsName, ids);
    pintar();
    decir("bien", r.actualizadas === 1 ? T("1 capa actualizada") : T("{0} capas actualizadas", r.actualizadas), r.avisos.concat(avisosDe(ids)));
  }

  // --- PhotoCraft: el importador propio de EffectCraft -----------------------------------------
  function importar() {
    existe();
    var notas = BridgeCraft.enUnPaso(T("BridgeCraft: Traer"), function () {
      // La orden interna da también los avisos del importador.
      var r = __call("file.import", { paths: [archivo.fsName], importAs: "composition", sequence: false });
      if (r.errors && r.errors.length) throw new Error(r.errors.join("; "));
      app.project.itemByID(r.comps[0]).openInViewer();
      return r.warnings || [];
    });
    decir("bien", T("Documento importado como composición."), notas);
  }
  function recargarFoto() {
    var items = [], pr = app.project;
    for (var i = 1; i <= pr.numItems; i++) {
      var it = pr.item(i);
      if (it instanceof FootageItem && it.file && it.file.fsName === archivo.fsName) items.push(it.__id);
    }
    if (!items.length) throw new Error(T("Este documento aún no está en el proyecto. Pulsa Traer todas primero."));
    existe();
    if (typeof __call !== "function") throw new Error(T("Usa File ▸ Reload Footage sobre las capas del documento."));
    __call("file.reloadFootage", { items: items });
    decir("bien", T("Píxeles recargados."), [T("Las capas añadidas, quitadas o reordenadas en PhotoCraft no se reflejan: para eso, pulsa Traer todas e importa el documento otra vez.")]);
  }

  textos();
  ajustar();
  if (!acoplado) { ui.center(); ui.show(); }
})(this);
