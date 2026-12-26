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
