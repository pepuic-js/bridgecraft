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
