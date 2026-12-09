/*
 * Microapp base · RSA Design
 * Herramienta interna configurable (clientes, inventario, presupuestos, tareas…).
 * Sin dependencias ni servidor: los datos se guardan en este navegador (localStorage).
 * Se configura con un archivo de configs/ (campos, columnas, resumen y filtros).
 * URL: index.html?app=<nombre de la config>. Por defecto: window.MICROAPP_DEFAULT.
 */
(function () {
  'use strict';

  var CFGS = window.MICROAPP_CONFIGS || {};
  var param = new URLSearchParams(location.search).get('app');
  var NAME = param && CFGS[param] ? param : (window.MICROAPP_DEFAULT || Object.keys(CFGS)[0]);
  var C = CFGS[NAME];
  if (!C) { document.body.innerHTML = '<p style="padding:24px">Falta la configuración de la microapp (carpeta configs/).</p>'; return; }

  var KEY = 'microapp:' + (C.id || NAME);
  var LOCALE = C.locale || 'es';
  var MONEDA = C.moneda || 'EUR';
  var $ = function (sel) { return document.querySelector(sel); };
  var fields = C.campos;
  var editing = null;

  /* ---------- utilidades ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(n) {
    try { return new Intl.NumberFormat(LOCALE, { style: 'currency', currency: MONEDA }).format(n || 0); }
    catch (e) { return (n || 0).toFixed(2); }
  }
  function num(n) { return new Intl.NumberFormat(LOCALE).format(n || 0); }
  function valueOf(f, r) { return f.calcular ? f.calcular(r) : r[f.nombre]; }
  function show(f, r) {
    var v = valueOf(f, r);
    if (v === '' || v == null) return '';
    if (f.tipo === 'moneda') return money(Number(v));
    if (f.tipo === 'numero') return num(Number(v));
    if (f.tipo === 'fecha') { var d = new Date(v + 'T00:00:00'); return isNaN(d) ? v : d.toLocaleDateString(LOCALE); }
    return v;
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function status(msg) { var s = $('#estado'); s.textContent = msg; clearTimeout(status.t); status.t = setTimeout(function () { s.textContent = ''; }, 4000); }

  /* ---------- datos ---------- */
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return (C.ejemplo || []).map(function (r) { return Object.assign({ _id: uid() }, r); });
  }
  var rows = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(rows)); }
    catch (e) { status('No se han podido guardar los datos en este navegador.'); }
  }

  /* ---------- cabecera ---------- */
  document.title = C.titulo;
  $('#titulo').textContent = C.titulo;
  $('#subtitulo').textContent = C.subtitulo || '';
  if (C.demo) $('#demo').hidden = false;
  if (C.colores) Object.keys(C.colores).forEach(function (k) { document.documentElement.style.setProperty('--' + k, C.colores[k]); });
  var sel = $('#app-selector');
  var names = Object.keys(CFGS);
  if (names.length > 1 && C.demo) {
    sel.hidden = false;
    sel.innerHTML = names.map(function (n) { return '<option value="' + esc(n) + '"' + (n === NAME ? ' selected' : '') + '>' + esc(CFGS[n].titulo) + '</option>'; }).join('');
    sel.addEventListener('change', function () { location.search = '?app=' + encodeURIComponent(sel.value); });
  }

  /* ---------- formulario ---------- */
  var form = $('#form');
  $('#form-titulo').textContent = C.nuevo || 'Nuevo registro';
  form.querySelector('.campos').innerHTML = fields.filter(function (f) { return !f.calcular; }).map(function (f) {
    var id = 'f-' + f.nombre, req = f.obligatorio ? ' required' : '';
    var label = '<label for="' + id + '">' + esc(f.etiqueta) + (f.obligatorio ? ' <span aria-hidden="true">*</span>' : '') + '</label>';
    var input;
    if (f.tipo === 'opciones') {
      input = '<select id="' + id + '" name="' + f.nombre + '"' + req + '>' + (f.obligatorio ? '' : '<option value=""></option>') +
        f.opciones.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('') + '</select>';
    } else if (f.tipo === 'texto-largo') {
      input = '<textarea id="' + id + '" name="' + f.nombre + '" rows="3"' + req + '></textarea>';
    } else {
      var type = { numero: 'number', moneda: 'number', fecha: 'date', correo: 'email' }[f.tipo] || 'text';
      var step = f.tipo === 'moneda' ? ' step="0.01" min="0"' : f.tipo === 'numero' ? ' step="any"' : '';
      input = '<input id="' + id + '" name="' + f.nombre + '" type="' + type + '"' + step + req + '>';
    }
    return '<div class="campo' + (f.tipo === 'texto-largo' ? ' ancho' : '') + '">' + label + input + '</div>';
  }).join('');

  function readForm() {
    var r = {};
    fields.forEach(function (f) {
      if (f.calcular) return;
      var el = form.elements[f.nombre];
      var v = el.value.trim();
      r[f.nombre] = (f.tipo === 'numero' || f.tipo === 'moneda') ? (v === '' ? '' : Number(v)) : v;
    });
    return r;
  }
  function fillForm(r) {
    fields.forEach(function (f) { if (!f.calcular) form.elements[f.nombre].value = r ? (r[f.nombre] == null ? '' : r[f.nombre]) : ''; });
  }
  function resetForm() {
    editing = null; form.reset(); fillForm(null);
    if (C.porDefecto) Object.keys(C.porDefecto).forEach(function (k) { if (form.elements[k]) form.elements[k].value = C.porDefecto[k]; });
    $('#guardar').textContent = 'Añadir';
    $('#cancelar').hidden = true;
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    var r = readForm();
    if (editing) {
      var i = rows.findIndex(function (x) { return x._id === editing; });
      if (i > -1) rows[i] = Object.assign({ _id: editing }, r);
      status('Registro actualizado.');
    } else {
      rows.unshift(Object.assign({ _id: uid() }, r));
      status('Registro añadido.');
    }
    save(); resetForm(); render();
  });
  $('#cancelar').addEventListener('click', resetForm);

  /* ---------- filtros ---------- */
  var filtroCampo = C.filtro ? fields.find(function (f) { return f.nombre === C.filtro; }) : null;
  if (filtroCampo) {
    $('#filtro-wrap').hidden = false;
    $('#filtro-label').textContent = filtroCampo.etiqueta;
    $('#filtro').innerHTML = '<option value="">Todos</option>' + filtroCampo.opciones.map(function (o) { return '<option>' + esc(o) + '</option>'; }).join('');
    $('#filtro').addEventListener('change', render);
  }
  $('#buscar').addEventListener('input', render);

  /* ---------- tabla y resumen ---------- */
  var cols = fields.filter(function (f) { return f.columna !== false; });
  $('#thead').innerHTML = '<tr>' + cols.map(function (f) { return '<th scope="col"' + (f.tipo === 'moneda' || f.tipo === 'numero' ? ' class="num"' : '') + '>' + esc(f.etiqueta) + '</th>'; }).join('') + '<th scope="col"><span class="sr">Acciones</span></th></tr>';

  function visible() {
    var q = $('#buscar').value.trim().toLowerCase();
    var fv = filtroCampo ? $('#filtro').value : '';
    return rows.filter(function (r) {
      if (fv && r[filtroCampo.nombre] !== fv) return false;
      if (!q) return true;
      return fields.some(function (f) { return String(show(f, r)).toLowerCase().indexOf(q) > -1; });
    });
  }

  function render() {
    var list = visible();
    $('#tbody').innerHTML = list.length ? list.map(function (r) {
      return '<tr>' + cols.map(function (f) {
        var v = show(f, r), cls = f.tipo === 'moneda' || f.tipo === 'numero' ? ' class="num"' : '';
        if (f.etiquetaColor && v) v = '<span class="pill" data-v="' + esc(v) + '">' + esc(v) + '</span>'; else v = esc(v);
        if (f.alerta && f.alerta(r)) v += ' <span class="alerta" title="' + esc(f.alertaTexto || 'Revisar') + '">⚠ ' + esc(f.alertaTexto || 'Revisar') + '</span>';
        return '<td data-label="' + esc(f.etiqueta) + '"' + cls + '>' + v + '</td>';
      }).join('') + '<td class="acciones"><button type="button" data-edit="' + r._id + '">Editar</button> <button type="button" class="borrar" data-del="' + r._id + '">Borrar</button></td></tr>';
    }).join('') : '<tr><td colspan="' + (cols.length + 1) + '" class="vacio">No hay registros' + (rows.length ? ' con este filtro.' : '. Añade el primero con el formulario.') + '</td></tr>';

    var cards = [{ t: 'Registros', v: num(list.length) }];
    (C.resumen || []).forEach(function (s) {
      var f = fields.find(function (x) { return x.nombre === s.campo; });
      if (s.tipo === 'suma') {
        var total = list.reduce(function (a, r) { return a + (Number(valueOf(f, r)) || 0); }, 0);
        cards.push({ t: s.etiqueta, v: f.tipo === 'moneda' ? money(total) : num(total) });
      } else if (s.tipo === 'contar') {
        cards.push({ t: s.etiqueta, v: num(list.filter(function (r) { return valueOf(f, r) === s.valor; }).length) });
      } else if (s.tipo === 'alertas') {
        cards.push({ t: s.etiqueta, v: num(list.filter(function (r) { return f.alerta && f.alerta(r); }).length) });
      }
    });
    $('#resumen').innerHTML = cards.map(function (c) { return '<div class="card"><span>' + esc(c.t) + '</span><strong>' + esc(c.v) + '</strong></div>'; }).join('');
  }

  $('#tbody').addEventListener('click', function (e) {
    var ed = e.target.getAttribute('data-edit'), del = e.target.getAttribute('data-del');
    if (ed) {
      var r = rows.find(function (x) { return x._id === ed; });
      editing = ed; fillForm(r);
      $('#guardar').textContent = 'Guardar cambios'; $('#cancelar').hidden = false;
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
      form.querySelector('input,select,textarea').focus();
    }
    if (del && confirm('¿Borrar este registro? No se puede deshacer.')) {
      rows = rows.filter(function (x) { return x._id !== del; });
      save(); render(); status('Registro borrado.');
    }
  });

  /* ---------- exportar / importar ---------- */
  function download(name, text, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  var stamp = function () { return new Date().toISOString().slice(0, 10); };
  $('#csv').addEventListener('click', function () {
    var q = function (v) { v = String(v == null ? '' : v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [fields.map(function (f) { return q(f.etiqueta); }).join(';')].concat(visible().map(function (r) {
      return fields.map(function (f) { var v = valueOf(f, r); return q(typeof v === 'number' ? String(v).replace('.', ',') : v); }).join(';');
    }));
    download((C.id || NAME) + '-' + stamp() + '.csv', '﻿' + lines.join('\n'), 'text/csv;charset=utf-8');
    status('CSV descargado (se abre con Excel o Google Sheets).');
  });
  $('#backup').addEventListener('click', function () {
    download((C.id || NAME) + '-copia-' + stamp() + '.json', JSON.stringify({ app: C.id || NAME, fecha: stamp(), registros: rows }, null, 2), 'application/json');
    status('Copia de seguridad descargada.');
  });
  $('#restore').addEventListener('change', function (e) {
    var file = e.target.files[0]; if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(reader.result);
        if (!Array.isArray(data.registros)) throw new Error('formato');
        if (!confirm('Se sustituirán los ' + rows.length + ' registros actuales por los ' + data.registros.length + ' de la copia. ¿Continuar?')) return;
        rows = data.registros; save(); render(); status('Copia restaurada.');
      } catch (err) { status('El archivo no es una copia válida de esta microapp.'); }
      e.target.value = '';
    };
    reader.readAsText(file);
  });
  $('#vaciar').addEventListener('click', function () {
    if (!confirm('¿Borrar todos los datos de esta microapp en este navegador? Descarga antes una copia si la necesitas.')) return;
    rows = []; save(); render(); status('Datos borrados.');
  });

  resetForm();
  render();
})();
