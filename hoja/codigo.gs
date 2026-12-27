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
    var p = JSON.parse(e.postData.contents);
    // Un atajo o una app de Salud llevan la clave en la dirección: …/exec?clave=…
    if (!p.clave) p.clave = e.parameter && e.parameter.clave;
    return responder(sincronizar(p));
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
  var dada = p && typeof p.clave === 'string' ? p.clave : '';
  if (!/^[0-9a-f]{32,64}$/.test(dada)) return { error: 'clave' };
  var props = PropertiesService.getScriptProperties(), clave = props.getProperty('clave');
  if (clave ? clave !== dada : salud) return { error: 'clave' };
  if (!clave) props.setProperty('clave', dada);
  if (p.textos) props.setProperty('textos', JSON.stringify(p.textos));

  var libro = SpreadsheetApp.getActiveSpreadsheet(), t = abrirTabla(libro), hecho = '';
  if (salud) {
    var hoy = Utilities.formatDate(new Date(), libro.getSpreadsheetTimeZone(), 'yyyy-MM-dd');
    hecho = p.data ? apuntarExportacion(t, p.data) : apuntarDia(t, hoy, p);
    hecho = hecho ? 'Guardado: ' + hecho : 'No ha llegado ningún dato. Revisa los permisos de Salud.';
  }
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
  // Lo que llega de Salud no trae momento: siempre es posterior a lo que había
  t.apuntar = function (k, v) { t.poner(k, v, Math.max(Date.now(), t.fila(k) ? Number(t.fila(k)[2]) + 1 : 0)); };
  t.guardar = function () {
    hoja.getRange(2, 1, t.filas.length, 5).setNumberFormat('@').setValues(t.filas.map(function (f) { return f.map(String); }));
  };
  return t;
}

/* --- Salud de Apple ---
   Llega de dos maneras, con la clave en la dirección. Repetir un envío actualiza el día o el entreno, no lo duplica.
   Atajo del iPhone: {pasos, peso, pulso} de hoy.
   App Health Auto Export: {data: {metrics, workouts}}. Formato: https://help.healthyapps.dev */
function numero(v, entero) {
  var n = String(v === undefined || v === null ? '' : v).split('\n')[0].replace(/[^\d.,]/g, '');
  if (entero) n = n.replace(/[.,](?=\d{3}(\D|$))/g, ''); // 8.532 pasos son ocho mil
  return redondear(parseFloat(n.replace(',', '.')), 1);
}
function redondear(n, d) { var k = Math.pow(10, d); return Math.round(n * k) / k; }

function apuntarDia(t, dia, p) {
  var k = 's.' + dia, dicho = [];
  var viejo = t.fila(k) ? JSON.parse(t.fila(k)[1]) : {}, d = {}, x;
  for (x in viejo) d[x] = viejo[x];
  [['pasos', 0, 200000, true], ['peso', 30, 250, false], ['pulso', 20, 250, true]].forEach(function (c) {
    var n = numero(p[c[0]], c[3]);
    if (!(n >= c[1] && n <= c[2])) return;
    if (c[0] === 'pasos') n = Math.max(n, viejo.pasos || 0); // en un día los pasos solo suben: un envío a medias no los baja
    d[c[0]] = n;
    dicho.push(c[0] + ' ' + String(n).replace('.', ','));
  });
  if (dicho.length && JSON.stringify(d) !== JSON.stringify(viejo)) t.apuntar(k, d);

  // El peso llega también a la gráfica de la web, salvo que ese día lo hayas escrito o borrado tú
  var kp = 'p.' + dia, f = t.fila(kp);
  if (d.peso && d.peso !== viejo.peso && (!f || !f[4] && JSON.parse(f[1]) === viejo.peso)) t.apuntar(kp, d.peso);
  return dicho.join(', ');
}

/* La app da cada medida como {qty, units}, como número o como lista de muestras */
function cantidad(v) {
  if (Array.isArray(v)) {
    var l = v.map(cantidad).filter(function (n) { return n > 0; });
    return l.length ? l.reduce(function (a, b) { return a + b; }) / l.length : NaN;
  }
  if (v && typeof v === 'object') v = v.qty !== undefined ? v.qty : v.avg !== undefined ? cantidad(v.avg) : v.Avg;
  return v === null || v === undefined || v === '' ? NaN : Number(v);
}
var A_METRICO = { mi: 1.609344, m: .001, ft: .3048, kJ: 1 / 4.184, lb: .45359237 };
function convertir(v, cambia) {
  return cantidad(v) * (v && cambia.indexOf(v.units) >= 0 ? A_METRICO[v.units] : 1);
}
/* «2026-12-27 17:46:05 +0100» en milisegundos */
function instante(v) {
  var m = /^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d:\d\d)\S*? ?([+-]\d\d):?(\d\d)$/.exec(String(v));
  return m ? Date.parse(m[1] + 'T' + m[2] + m[3] + ':' + m[4]) : Date.parse(v);
}

function apuntarExportacion(t, data) {
  var dias = {}, entrenos = 0;
  (data.metrics || []).forEach(function (m) {
    var c = { step_count: 'pasos', weight_body_mass: 'peso', resting_heart_rate: 'pulso' }[m.name];
    if (c) (m.data || []).forEach(function (x) {
      var dia = String(x.date).slice(0, 10), n = cantidad(x) * (c === 'peso' && /^lb/.test(m.units) ? A_METRICO.lb : 1);
      if (!/^\d{4}-\d\d-\d\d$/.test(dia) || !(n > 0)) return;
      var d = dias[dia] = dias[dia] || {};
      d[c] = c === 'pasos' ? (d[c] || 0) + n : n;
    });
  });
  Object.keys(dias).forEach(function (dia) {
    var d = dias[dia];
    apuntarDia(t, dia, { pasos: d.pasos && Math.round(d.pasos), peso: d.peso && redondear(d.peso, 1), pulso: d.pulso && Math.round(d.pulso) });
  });
  (data.workouts || []).forEach(function (w) {
    var m = /^(\d{4}-\d\d-\d\d)[ T](\d\d:\d\d)/.exec(w.start);
    if (!m) return;
    var k = 'w.' + m[1] + 'T' + m[2], antes = t.fila(k), v = entreno(w), viejo = antes ? JSON.parse(antes[1]) : {}, x;
    for (x in viejo) if (!(x in v)) v[x] = viejo[x];
    if (!antes || Object.keys(v).some(function (y) { return JSON.stringify(v[y]) !== JSON.stringify(viejo[y]); })) t.apuntar(k, v);
    entrenos++;
  });
  var n = Object.keys(dias).length;
  return [n && 'días ' + n, entrenos && 'entrenos ' + entrenos].filter(Boolean).join(', ');
}

/* Solo guarda lo que llega. No se guarda el recorrido: si viene, sirve para calcular los parciales y se descarta */
function entreno(w) {
  var v = { tipo: String(w.name || '') };
  var poner = function (k, n, d) { if (n > 0) v[k] = redondear(n, d); };
  poner('seg', cantidad(w.duration) || (instante(w.end) - instante(w.start)) / 1000, 0);
  poner('km', convertir(w.distance, ['mi', 'm']), 2);
  poner('kcal', convertir(w.activeEnergyBurned || w.activeEnergy, ['kJ']), 0);
  poner('total', convertir(w.totalEnergy, ['kJ']), 0);
  poner('sube', convertir(w.elevationUp, ['ft']), 0);
  poner('vatios', cantidad(w.avgRunningPower || w.runningPower || w.cyclingPower), 0);
  poner('cadencia', cantidad(w.stepCadence), 0);
  poner('pulso', cantidad(w.avgHeartRate || w.heartRate || w.heartRateData), 0);
  poner('max', cantidad(w.maxHeartRate || w.heartRate && w.heartRate.max), 0);
  poner('esfuerzo', cantidad(w.effortScore) || cantidad(w.estimatedEffortScore), 0);
  var p = parciales(w, v.km);
  if (p.length) v.parciales = p;
  return v;
}

/* [segundos, pulso medio] de cada kilómetro completo, a partir del GPS. Aproximado: puede variar unos segundos respecto al reloj */
function parciales(w, km) {
  var r = (Array.isArray(w.route) ? w.route : []).map(function (p) {
    return { t: instante(p.timestamp), la: Number(p.latitude !== undefined ? p.latitude : p.lat) * Math.PI / 180, lo: Number(p.longitude !== undefined ? p.longitude : p.lon) * Math.PI / 180 };
  }).filter(function (p) { return p.t > 0 && isFinite(p.la) && isFinite(p.lo); });
  if (!(km >= 1) || r.length < 10) return [];
  var suma = [0];
  for (var i = 1; i < r.length; i++) {
    var a = r[i - 1], b = r[i], x = (b.lo - a.lo) * Math.cos((a.la + b.la) / 2), y = b.la - a.la;
    suma.push(suma[i - 1] + 6371 * Math.sqrt(x * x + y * y));
  }
  var escala = km / suma[suma.length - 1], salida = [], desde = r[0].t;
  if (!(escala > .8 && escala < 1.25)) return []; // el GPS no cuadra con la distancia del reloj
  for (var j = 1, n = 1; j < r.length; j++) {
    while (n <= km && suma[j] * escala >= n - 1e-9) {
      var d0 = suma[j - 1] * escala, d1 = suma[j] * escala, corte = r[j - 1].t + (r[j].t - r[j - 1].t) * (d1 > d0 ? (n - d0) / (d1 - d0) : 1);
      var pulso = cantidad((Array.isArray(w.heartRateData) ? w.heartRateData : []).filter(function (h) { var q = instante(h.date); return q >= desde && q < corte; }));
      salida.push([Math.round((corte - desde) / 1000), pulso > 0 ? Math.round(pulso) : 0]);
      desde = corte; n++;
    }
  }
  return salida;
}

function reloj(seg) {
  seg = Math.round(seg);
  return Math.floor(seg / 60) + ':' + ('0' + seg % 60).slice(-2);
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
  // Las duraciones van en días, que es como las entiende la hoja: así se pueden sumar y poner en gráficos
  escribir(libro, 'Entrenos del reloj', ['Fecha', 'Tipo', 'Duración', 'Km', 'Ritmo por km', 'Kcal activas', 'Kcal totales', 'Desnivel (m)',
    'Potencia (W)', 'Cadencia (ppm)', 'Pulso medio', 'Pulso máximo', 'Esfuerzo (1 a 10)', 'Parciales por km (aprox.)'],
    de('w').map(function (r) {
      var v = r[1], f = fecha(r[0].slice(0, 10)), hm = r[0].slice(11).split(':');
      f.setHours(hm[0], hm[1]);
      return [f, v.tipo || '', v.seg / 86400 || '', v.km || '', v.km && v.seg ? v.seg / v.km / 86400 : '', v.kcal || '', v.total || '', v.sube || '',
        v.vatios || '', v.cadencia || '', v.pulso || '', v.max || '', v.esfuerzo || '',
        (v.parciales || []).map(function (p, i) { return (i + 1) + ') ' + reloj(p[0]) + (p[1] ? ', ' + p[1] + ' lpm' : ''); }).join('   ')];
    }), ['dd/mm/yyyy hh:mm', '@', '[h]:mm:ss', '0.00', '[m]:ss', '0', '0', '0', '0', '0', '0', '0', '0', '@']);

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
