/**
 * Entreno 15: guarda los datos de la web en esta hoja de cálculo.
 * Se pega en Extensiones > Apps Script y se implementa como aplicación web. Los pasos están en hoja/LEEME.md.
 * Aquí no hay ninguna clave: la crea el primer dispositivo que se conecta y se queda en tu cuenta.
 *
 * @OnlyCurrentDoc
 */

// «Datos» es la que lee la web: una fila por dato. Las demás pestañas son para leerlas tú y se rehacen solas.
var DATOS = 'Datos (no tocar)';
var CABECERA = ['dato', 'valor', 'cuando', 'cambio', 'borrado'];

function doGet() {
  return ContentService.createTextOutput('La hoja de Entreno 15 funciona. Copia la dirección de esta página y pégala en la web, en Ajustes.');
}

/* Recibe {clave, desde, cambios: {dato: [valor, cuando]}, textos} y devuelve lo que ha cambiado después de `desde`.
   Si un dato ya estaba, se queda el más reciente. Un valor null es un borrado: la fila se conserva marcada. */
function doPost(e) {
  var candado = LockService.getScriptLock();
  try {
    candado.waitLock(20000);
    return responder(sincronizar(JSON.parse(e.postData.contents)));
  } catch (error) {
    return responder({ error: 'fallo', detalle: String(error) });
  } finally {
    candado.releaseLock();
  }
}

function responder(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function sincronizar(p) {
  var salud = !!p && !p.cambios;
  // El atajo manda el código entero, dirección#clave
  var dada = p && typeof p.clave === 'string' ? p.clave.trim().split('#').pop() : '';
  if (!/^[0-9a-f]{32,64}$/.test(dada)) return { error: 'clave' };
  var props = PropertiesService.getScriptProperties(), clave = props.getProperty('clave');
  if (clave ? clave !== dada : salud) return { error: 'clave' };
  if (!clave) props.setProperty('clave', dada);
  if (p.textos) props.setProperty('textos', JSON.stringify(p.textos));

  var libro = SpreadsheetApp.getActiveSpreadsheet(), t = abrirTabla(libro), hecho = '';
  if (salud) hecho = apuntarSalud(t, p, libro.getSpreadsheetTimeZone());
  else Object.keys(p.cambios || {}).forEach(function (k) { t.poner(k, p.cambios[k][0], Number(p.cambios[k][1])); });
  if (t.nuevos) {
    t.guardar();
    pintarPestanas(libro, t.filas, JSON.parse(props.getProperty('textos') || '{}'));
  }
  if (salud) return { ok: true, mensaje: hecho };

  var id = String(t.hoja.getRange(1, 6).getValue()), desde = p.hoja === id ? Number(p.desde) || 0 : 0, salida = {};
  t.filas.forEach(function (f) {
    if (Number(f[3]) > desde) salida[f[0]] = [f[4] ? null : JSON.parse(f[1]), Number(f[2])];
  });
  return { ok: true, hoja: id, hasta: t.ultimo, cambios: salida };
}

function abrirTabla(libro) {
  var hoja = abrirDatos(libro), donde = {};
  var t = { hoja: hoja, nuevos: 0, ultimo: 0, filas: hoja.getLastRow() > 1 ? hoja.getRange(2, 1, hoja.getLastRow() - 1, 5).getValues() : [] };
  t.filas.forEach(function (f, i) { donde['$' + f[0]] = i; t.ultimo = Math.max(t.ultimo, Number(f[3])); });
  t.fila = function (k) { return t.filas[donde['$' + k]]; };
  t.poner = function (k, v, cuando) {
    var f = t.fila(k);
    if (!/^[a-z]\.[^\s]{1,200}$/.test(k) || !(cuando >= 0) || f && cuando <= Number(f[2])) return;
    if (!f) { donde['$' + k] = t.filas.length; t.filas.push(f = [k, 'null', 0, 0, '']); }
    if (v !== null) f[1] = JSON.stringify(v);
    f[2] = cuando; f[3] = ++t.ultimo; f[4] = v === null ? 'sí' : '';
    t.nuevos++;
  };
  t.guardar = function () {
    hoja.getRange(2, 1, t.filas.length, 5).setNumberFormat('@').setValues(t.filas.map(function (f) { return f.map(String); }));
  };
  return t;
}

/* --- Salud de Apple, desde un atajo del iPhone: {clave, pasos, peso, pulso, entrenos} ---
   Todo es opcional menos la clave. Hay un registro por día y otro por entreno: repetir el atajo los actualiza, no los duplica.
   entrenos es un texto con una línea por entreno: comienzo en ISO 8601; tipo; duración */
function numero(v, entero) {
  var n = String(v === undefined || v === null ? '' : v).split('\n')[0].replace(/[^\d.,]/g, '');
  if (entero) n = n.replace(/[.,](?=\d{3}(\D|$))/g, ''); // 8.532 pasos son ocho mil
  return Math.round(parseFloat(n.replace(',', '.')) * 10) / 10;
}

/* «0:32:10», «32:10», «45 min» o «1 h 5 min» en minutos. Un número suelto no dice la unidad: se deja como texto */
function minutos(v) {
  var p = /^(?:(\d+):)?(\d+):(\d+)$/.exec(v), q = /^(?:(\d+)\s*h\D*)?(?:(\d+)\s*min\D*)?(?:\d+\s*s\D*)?$/i.exec(v);
  if (p) return Math.round((p[1] || 0) * 60 + Number(p[2]) + p[3] / 60);
  return q && (q[1] || q[2]) ? (q[1] || 0) * 60 + Number(q[2] || 0) : v;
}

function apuntarSalud(t, p, zona) {
  var ahora = Date.now(), hoy = Utilities.formatDate(new Date(ahora), zona, 'yyyy-MM-dd'), k = 's.' + hoy, dicho = [];
  var viejo = t.fila(k) ? JSON.parse(t.fila(k)[1]) : {}, d = {}, x;
  for (x in viejo) d[x] = viejo[x];
  [['pasos', 0, 200000, true], ['peso', 30, 250, false], ['pulso', 20, 250, true]].forEach(function (c) {
    var n = numero(p[c[0]], c[3]);
    if (n >= c[1] && n <= c[2]) { d[c[0]] = n; dicho.push(c[0] + ' ' + String(n).replace('.', ',')); }
  });
  if (dicho.length && JSON.stringify(d) !== JSON.stringify(viejo)) t.poner(k, d, ahora);

  // El peso llega también a la gráfica de la web, salvo que ese día lo hayas escrito o borrado tú
  var kp = 'p.' + hoy, f = t.fila(kp);
  if (d.peso && d.peso !== viejo.peso && (!f || !f[4] && JSON.parse(f[1]) === viejo.peso)) t.poner(kp, d.peso, ahora);

  var entrenos = 0;
  String(p.entrenos || '').split('\n').forEach(function (l) {
    var c = l.split(';').map(function (y) { return y.trim(); }), m = /^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/.exec(c[0]);
    if (!m) return;
    var clave = 'w.' + m[1] + 'T' + m[2], v = { tipo: c[1] || '', min: minutos(c[2] || '') }, antes = t.fila(clave);
    if (!antes || antes[1] !== JSON.stringify(v)) t.poner(clave, v, ahora);
    entrenos++;
  });
  if (entrenos) dicho.push('entrenos ' + entrenos);
  return dicho.length ? 'Guardado: ' + dicho.join(', ') : 'No ha llegado ningún dato. Revisa los permisos de Salud del atajo.';
}

function abrirDatos(libro) {
  var hoja = libro.getSheetByName(DATOS);
  if (!hoja) {
    hoja = libro.insertSheet(DATOS);
    hoja.getRange(1, 1, 1, 6).setNumberFormat('@').setValues([CABECERA.concat(Utilities.getUuid())]);
    hoja.setFrozenRows(1);
    hoja.hideSheet();
  }
  return hoja;
}

/* --- Pestañas para leer --- */

/* Un texto que empieza por = se ejecutaría como fórmula. Con el apóstrofo se queda en texto. */
function seguro(v) {
  return typeof v === 'string' && /^[=+\-@']/.test(v) ? "'" + v : v;
}

function escribir(libro, nombre, cabecera, filas, formatos) {
  var hoja = libro.getSheetByName(nombre) || libro.insertSheet(nombre), n = cabecera.length;
  // Solo toca sus columnas: lo que añadas a la derecha y tus gráficos se quedan
  if (hoja.getLastRow() > 1) hoja.getRange(2, 1, hoja.getLastRow() - 1, n).clearContent();
  hoja.getRange(1, 1, 1, n).setValues([cabecera]).setFontWeight('bold');
  hoja.setFrozenRows(1);
  if (!filas.length) return;
  formatos.forEach(function (f, i) { hoja.getRange(2, i + 1, filas.length, 1).setNumberFormat(f); });
  hoja.getRange(2, 1, filas.length, n).setValues(filas.map(function (f) { return f.map(seguro); }));
}

function fecha(d) {
  var p = d.split('-');
  return new Date(p[0], p[1] - 1, p[2]);
}

function pintarPestanas(libro, filas, textos) {
  var tipo = {};
  filas.forEach(function (f) {
    if (f[4]) return;
    var k = f[0];
    (tipo[k[0]] = tipo[k[0]] || []).push([k.slice(2), JSON.parse(f[1])]);
  });
  var de = function (c) { return (tipo[c] || []).sort(function (a, b) { return a[0] < b[0] ? 1 : -1; }); };
  var ritmos = textos.ritmos || {}, habitos = textos.habitos || [], nombres = textos.ajustes || {};

  escribir(libro, 'Entrenos', ['Fecha', 'Ritmo', 'Minutos', 'Ejercicios', 'De', 'Cómo fue'],
    de('e').map(function (r) { return r[1]; }).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); }).map(function (h) {
      return [h.ts ? new Date(h.ts) : String(h.txt || ''), ritmos[h.mode] || String(h.mode || ''), Math.round(h.ms / 6000) / 10,
        h.n || '', h.N || '', ['', 'Fácil', 'Bien', 'Muy duro'][h.rpe] || ''];
    }), ['dd/mm/yyyy hh:mm', '@', '0.0', '0', '0', '@']);

  escribir(libro, 'Peso', ['Fecha', 'Kilos'],
    de('p').map(function (r) { return [fecha(r[0]), r[1]]; }), ['dd/mm/yyyy', '0.0']);

  escribir(libro, 'Hábitos', ['Fecha', 'Cumplidos'].concat(habitos),
    de('h').map(function (r) {
      return [fecha(r[0]), r[1].length].concat(habitos.map(function (_, i) { return r[1].indexOf(i) >= 0 ? 'Sí' : ''; }));
    }), ['dd/mm/yyyy', '0'].concat(habitos.map(function () { return '@'; })));

  var dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'], menus = [];
  de('m').forEach(function (r) {
    dias.forEach(function (d, i) {
      var f = fecha(r[0]), n = r[1].n || [];
      f.setDate(f.getDate() + i);
      menus.push([f, d, String(n[i * 2] || ''), String(n[i * 2 + 1] || ''), r[1].ok ? 'Sí' : 'No']);
    });
  });
  escribir(libro, 'Menús', ['Fecha', 'Día', 'Comida', 'Cena', 'Confirmado'], menus, ['dd/mm/yyyy', '@', '@', '@', '@']);

  escribir(libro, 'Salud', ['Fecha', 'Pasos', 'Peso', 'Pulso'],
    de('s').map(function (r) { return [fecha(r[0]), r[1].pasos || '', r[1].peso || '', r[1].pulso || '']; }),
    ['dd/mm/yyyy', '#,##0', '0.0', '0']);
  escribir(libro, 'Entrenos de Salud', ['Fecha', 'Hora', 'Tipo', 'Minutos'],
    de('w').map(function (r) { return [fecha(r[0].slice(0, 10)), r[0].slice(11), String(r[1].tipo), r[1].min]; }),
    ['dd/mm/yyyy', '@', '@', '0']);

  escribir(libro, 'Medidas', ['Dato', 'Valor'],
    Object.keys(nombres).map(function (k) {
      var r = de('a').filter(function (x) { return x[0] === k; })[0];
      return [nombres[k], r ? String(r[1]) : ''];
    }), ['@', '@']);
}

/* --- Menú «Entreno 15» de la hoja --- */
function onOpen() {
  SpreadsheetApp.getUi().createMenu('Entreno 15').addItem('Desconectar todos los dispositivos', 'desconectar').addToUi();
}

/* Después, el primer dispositivo que se conecte con la dirección pone una clave nueva. Los datos no se borran. */
function desconectar() {
  PropertiesService.getScriptProperties().deleteProperty('clave');
  SpreadsheetApp.getUi().alert('Hecho. Conecta ahora mismo tu dispositivo desde Ajustes, con la dirección de la aplicación web.');
}
