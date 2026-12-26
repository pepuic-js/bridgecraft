// Ventana y acciones.
(function (anfitrion) {
  var D = BridgeCraft.dibujo, MARGEN = 10, HUECO = 6, FILA = 28;
  var acoplado = anfitrion instanceof Panel;
  var ui = acoplado ? anfitrion : new Window("palette", "BridgeCraft", undefined, { resizeable: true });
  ui.orientation = "column";
  ui.alignChildren = ["left", "top"]; // anchos explícitos en ajustar()
  ui.margins = MARGEN;
  ui.spacing = HUECO;

  var archivo = null, conv = null, foto = false; // `foto`: el archivo elegido es de PhotoCraft
  var marcadas = {}, traidas = {}, zona = [300, 0]; // `zona`: tamaño que da EffectCraft al panel

  var nombre = ui.add("statictext", undefined, "Ningún archivo elegido", { name: "archivo" });
  D.cabecera(nombre);
  nombre.alto = function () { return 56; };

  function barra(alto) {
    var g = ui.add("group");
    g.alignChildren = ["fill", "fill"];
    g.spacing = HUECO;
    g.alto = function () { return alto; };
    return g;
  }
  function boton(barra, tipo, clave, titulo, ayuda, f, estilo) {
    var b = barra.add(tipo, undefined, titulo, { name: clave });
    b.helpTip = ayuda;
    b.onClick = accion(f);
    D.boton(b, estilo);
    return b;
  }
  function sobrio(icono) { return function () { return { icono: icono, fondo: null, borde: D.GRIS, color: null }; }; }

  var principal = barra(46);
  boton(principal, "button", "traerTodas", "Traer todas", "Traer todas: crea en EffectCraft todas las capas del archivo que aún no hayas traído.", function () { traer(null); },
    function () { return { icono: "todas", fondo: D.VIOLETA, color: D.BLANCO }; });
  boton(principal, "button", "traerSeleccion", "Traer selección", "Traer selección: crea solo las capas que tengan la casilla marcada.", function () { traer(elegidas()); },
    function () { var n = cuenta()[0]; return { icono: "seleccion", borde: n ? D.VIOLETA : D.GRIS, color: null, cuenta: n }; });
  var bActualizar = boton(principal, "button", "actualizar", "Actualizar", "", actualizar,
    function () { return { icono: "actualizar", fondo: D.VERDE, color: D.BLANCO }; });

  var menor = barra(30);
  boton(menor, "button", "elegir", "Elegir archivo", "Elegir archivo: abre un documento guardado de VectorCraft o PhotoCraft.", elegir, sobrio("elegir"));
  boton(menor, "button", "recargar", "Recargar", "Recargar la lista: vuelve a leer el archivo sin cambiar nada en tu composición.", function () { exigirArchivo(); cargar(); listo(); }, sobrio("recargar"));
  var redondeadas = boton(menor, "checkbox", "redondeadas", "Estrellas redondeadas editables",
    "Estrellas redondeadas editables: si está encendido, llegan como estrella con puntas y radios editables, con un redondeo aproximado. Apagado, llegan como trazado exacto.",
    function () { if (archivo && !foto) { cargar(); listo(); } },
    function () { return redondeadas.value ? { icono: "estrella", fondo: D.AMBAR, color: D.BLANCO } : sobrio("estrella")(); });

  var estado = ui.add("statictext", undefined, "Elige un archivo de VectorCraft o PhotoCraft.", { name: "estado" });
  D.mensaje(estado);
  var avisos = ui.add("edittext", undefined, "", { name: "avisos", multiline: true, readonly: true });
  avisos.helpTip = "Detalles de lo que llegó distinto o no se pudo traer.";
  avisos.alto = function (ancho) { return D.altoTexto(avisos, ancho); };
  avisos.visible = false;
  var cabeza = ui.add("button", undefined, "Marcar todas", { name: "todas" });
  cabeza.helpTip = "Marcar o desmarcar todas las capas de la lista.";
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
  function capas(n, uno, varias) { return n + " " + (n === 1 ? "capa " + uno : "capas " + varias); }
  function decir(clase, texto, notas) {
    estado.clase = clase;
    estado.text = texto + (notas.length ? " · " + notas.length + (notas.length === 1 ? " aviso" : " avisos") : "");
    avisos.text = notas.join("\n");
    avisos.visible = notas.length > 0;
  }
  function ayudas() {
    var n = cuenta()[0];
    bActualizar.helpTip = "Actualizar: vuelve a leer el archivo y pone al día " + (foto ? "los píxeles del documento" : n ? (n === 1 ? "la capa marcada" : "las " + n + " capas marcadas") + " que ya trajiste" : "todas las capas que ya trajiste") + ", sin tocar tu animación.";
  }
  function exigirArchivo() { if (!archivo) throw new Error("Elige un archivo primero."); }

  // --- Archivo y lista -------------------------------------------------------------------------
  function elegir() {
    var f = File.openDialog("Elegir un archivo de VectorCraft o PhotoCraft", "VectorCraft y PhotoCraft:*.vectorcraft;*.pcraft");
    if (!f) return;
    archivo = null; conv = null; marcadas = {}; vaciar(); nombre.text = f.name;
    if (!/\.(vectorcraft|pcraft)$/i.test(f.name)) throw new Error("Elige un archivo .vectorcraft o .pcraft.");
    foto = /\.pcraft$/i.test(f.name);
    archivo = f;
    try { cargar(); } catch (e) { archivo = null; throw e; }
    listo();
  }
  function existe() {
    var hay = false;
    try { hay = archivo.exists; } catch (e) {}
    if (!hay) throw new Error("No se encuentra el archivo o no hay permiso para leerlo. Vuelve a elegirlo.");
  }
  // Lee y convierte todo antes de cambiar nada: si falla, se conserva lo que ya había.
  function cargar() {
    existe();
    if (!foto) {
      archivo.encoding = "BINARY";
      if (!archivo.open("r")) throw new Error("No se puede abrir el archivo.");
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
      lista.add("statictext", undefined, "Se importará el documento completo.");
      return;
    }
    traidas = BridgeCraft.traidas(archivo.fsName);
    conv.capas.forEach(function (c) {
      var ya = !!traidas[c.id], f = lista.add("checkbox", undefined, c.nombre + "  —  " + (ya ? "traída" : "nueva"));
      f.idCapa = c.id;
      f.value = !!marcadas[c.id];
      f.helpTip = c.nombre + (ya ? ": ya está en tu proyecto." : ": aún no está en tu proyecto.");
      f.onClick = function () { marcadas[c.id] = f.value; ayudas(); };
      D.fila(f, { nombre: c.nombre, colores: colores(c.grupos), traida: ya });
    });
    cabeza.visible = conv.capas.length > 0;
  }
  function listo() {
    if (foto) decir("info", "Documento de PhotoCraft listo.", []);
    else decir("info", capas(conv.capas.length, "lista", "listas"), conv.avisos);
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
      if (ids) throw new Error("Un documento de PhotoCraft se trae completo: usa Traer todas.");
      return importar();
    }
    if (ids && !ids.length) throw new Error("Marca al menos una capa de la lista, o usa Traer todas.");
    cargar();
    var r = BridgeCraft.traer(conv, archivo.fsName, ids);
    pintar();
    if (!r.creadas) decir("info", "No se ha traído ninguna capa: ya estaban en el proyecto. Usa Actualizar.", []);
    else decir("bien", capas(r.creadas, "traída", "traídas"), r.avisos.concat(avisosDe(ids)));
  }
  function actualizar() {
    exigirArchivo();
    if (foto) return recargarFoto();
    var ids = elegidas(), ya = BridgeCraft.traidas(archivo.fsName), hay = false;
    if (!ids.length) ids = null;
    for (var id in ya) if (!ids || ids.indexOf(Number(id)) >= 0) hay = true;
    if (!hay) throw new Error(ids ? "Ninguna de las capas marcadas está en el proyecto. Pulsa Traer selección primero." : "Aún no hay capas de este archivo en el proyecto. Pulsa Traer todas primero.");
    cargar();
    var r = BridgeCraft.actualizar(conv, archivo.fsName, ids);
    pintar();
    decir("bien", capas(r.actualizadas, "actualizada", "actualizadas"), r.avisos.concat(avisosDe(ids)));
  }

  // --- PhotoCraft: el importador propio de EffectCraft -----------------------------------------
  function importar() {
    existe();
    var notas = BridgeCraft.enUnPaso("BridgeCraft: Traer", function () {
      // La orden interna da también los avisos del importador.
      var r = __call("file.import", { paths: [archivo.fsName], importAs: "composition", sequence: false });
      if (r.errors && r.errors.length) throw new Error(r.errors.join("; "));
      app.project.itemByID(r.comps[0]).openInViewer();
      return r.warnings || [];
    });
    decir("bien", "Documento importado como composición.", notas);
  }
  function recargarFoto() {
    var items = [], pr = app.project;
    for (var i = 1; i <= pr.numItems; i++) {
      var it = pr.item(i);
      if (it instanceof FootageItem && it.file && it.file.fsName === archivo.fsName) items.push(it.__id);
    }
    if (!items.length) throw new Error("Este documento aún no está en el proyecto. Pulsa Traer todas primero.");
    existe();
    if (typeof __call !== "function") throw new Error("Usa File ▸ Reload Footage sobre las capas del documento.");
    __call("file.reloadFootage", { items: items });
    decir("bien", "Píxeles recargados.", ["Las capas añadidas, quitadas o reordenadas en PhotoCraft no se reflejan: para eso, pulsa Traer todas e importa el documento otra vez."]);
  }

  ayudas();
  ajustar();
  if (!acoplado) { ui.center(); ui.show(); }
})(this);
