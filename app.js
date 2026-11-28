/* ORUX Parfums — tienda
   ============ CONFIGURACIÓN ============
   Cambia aquí el número de WhatsApp de ventas (con indicativo, sin + ni espacios). */
var CONFIG = {
  whatsapp: '573148280582',
  marca: 'ORUX'
};
/* ======================================= */

(function () {
  var DATA = window.ORUX_CATALOGO || { productos: [] };
  var P = DATA.productos;
  var CATS = [
    { id: '', label: 'Todos' },
    { id: 'arabes', label: 'Árabes' },
    { id: 'nicho', label: 'Nicho' },
    { id: 'disenador', label: 'Diseñador' },
    { id: 'sets', label: 'Sets' }
  ];
  var GEN = { H: 'Para él', M: 'Para ella', U: 'Unisex' };
  function dnTxt(v) { return v < 0.35 ? 'Más de día' : (v > 0.65 ? 'Más de noche' : 'De día y de noche'); }
  function dnBar(p) {
    if (p.dianoche == null) return '';
    return '<div class="dn" role="img" aria-label="' + dnTxt(p.dianoche) + '"><div class="l"><span>Día</span><span>Noche</span></div><div class="t"><i style="left:' + Math.round(p.dianoche * 100) + '%"></i></div></div>';
  }
  var state = { cat: '', q: '', gen: '', oc: '', casa: '', ord: '' };
  var $ = function (s) { return document.querySelector(s); };
  var WA_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z"></path><path d="M9 8.5c.3 2.8 2.7 5.3 5.5 5.6l1-1.4-1.8-.9-.8.8c-.9-.4-1.8-1.3-2.2-2.2l.8-.8-.9-1.8z"></path></svg>';

  function cop(n) { return '$' + Number(n).toLocaleString('es-CO', { maximumFractionDigits: 0 }).replace(/,/g, '.'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function wa(text) { return 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(text); }
  function link(p) { return location.origin + location.pathname + '#p-' + p.id; }
  function notas(p) {
    var s = (p.salida || '').split(' / ')[0].split(':').pop();
    return s.split('·').slice(0, 3).map(function (x) { return x.trim(); }).join(' · ');
  }

  /* general WhatsApp links */
  var hola = 'Hola ' + CONFIG.marca + ', quiero asesoría para elegir un perfume.';
  ['#waTop', '#waHero', '#waFab'].forEach(function (id) { $(id).href = wa(hola); });
  $('#waKit').href = wa('Hola ' + CONFIG.marca + ', quiero armar un kit de decants. Me gustan estos aromas: ');
  if (DATA.actualizado) $('#upd').textContent = 'Precios actualizados: ' + DATA.actualizado;

  /* tabs */
  var tabs = $('#tabs');
  CATS.forEach(function (c) {
    var n = c.id ? P.filter(function (p) { return p.categoria === c.id; }).length : P.length;
    var b = document.createElement('button');
    b.className = 'tab'; b.setAttribute('role', 'tab'); b.dataset.c = c.id;
    b.innerHTML = esc(c.label) + '<small>' + n + '</small>';
    b.onclick = function () { state.cat = c.id; render(); };
    tabs.appendChild(b);
  });
  document.querySelectorAll('[data-go]').forEach(function (a) {
    a.addEventListener('click', function () { state.cat = a.dataset.go; render(); });
  });

  /* selects */
  var ocs = {}, casas = {};
  P.forEach(function (p) { (p.ocasiones || []).forEach(function (o) { ocs[o] = 1; }); casas[p.casa] = 1; });
  Object.keys(ocs).sort().forEach(function (o) { $('#oc').insertAdjacentHTML('beforeend', '<option>' + esc(o) + '</option>'); });
  Object.keys(casas).sort().forEach(function (o) { $('#casa').insertAdjacentHTML('beforeend', '<option>' + esc(o) + '</option>'); });
  $('#oc').onchange = function (e) { state.oc = e.target.value; render(); };
  $('#casa').onchange = function (e) { state.casa = e.target.value; render(); };
  $('#ord').onchange = function (e) { state.ord = e.target.value; render(); };
  $('#q').oninput = function (e) { state.q = e.target.value; render(); };
  document.querySelectorAll('#gen .chip').forEach(function (b) {
    b.onclick = function () { state.gen = state.gen === b.dataset.g ? '' : b.dataset.g; render(); };
  });

  function filtered() {
    var q = norm(state.q);
    var r = P.filter(function (p) {
      if (state.cat && p.categoria !== state.cat) return false;
      if (state.gen && p.genero !== state.gen) return false;
      if (state.oc && (p.ocasiones || []).indexOf(state.oc) < 0) return false;
      if (state.casa && p.casa !== state.casa) return false;
      if (q) {
        var hay = norm([p.nombre, p.casa, p.salida, p.corazon, p.fondo, (p.ocasiones || []).join(' '), p.ref].join(' '));
        if (q.split(/\s+/).some(function (w) { return hay.indexOf(w) < 0; })) return false;
      }
      return true;
    });
    if (state.ord === 'asc') r.sort(function (a, b) { return a.precio - b.precio; });
    if (state.ord === 'desc') r.sort(function (a, b) { return b.precio - a.precio; });
    if (state.ord === 'az') r.sort(function (a, b) { return a.nombre.localeCompare(b.nombre); });
    return r;
  }

  function card(p) {
    var sub = p.categoria === 'sets' ? p.tipo : (p.ml ? p.ml + ' ml' : '');
    var mini = p.decant5 ? 'Decant desde ' + cop(p.decant5) : (p.categoria === 'sets' ? 'Set de regalo' : '');
    return '<article class="card" tabindex="0" role="button" data-id="' + p.id + '" aria-label="' + esc(p.nombre + ', ' + p.casa + ', ' + cop(p.precio)) + '">' +
      '<div class="ph"><img loading="lazy" src="' + p.img + '" alt="' + esc(p.nombre + ' de ' + p.casa) + '" width="800" height="1000"></div>' +
      '<div class="bd"><div class="casa">' + esc(p.casa) + (sub ? ' · ' + esc(sub) : '') + '</div>' +
      '<div class="gen gen-' + p.genero + '">' + GEN[p.genero] + '</div>' +
      '<h3>' + esc(p.nombre) + '</h3>' + dnBar(p) + '<div class="notas">' + esc(notas(p)) + '</div>' +
      '<div class="pie"><span class="precio">' + cop(p.precio) + '</span><span class="mini">' + esc(mini) + '</span></div>' +
      '<span class="btn btn-p lq">' + WA_ICON + 'Lo quiero</span></div></article>';
  }

  function render() {
    document.querySelectorAll('.tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.c === state.cat)); });
    document.querySelectorAll('#gen .chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.g === state.gen)); });
    var r = filtered();
    $('#count').textContent = r.length + (r.length === 1 ? ' perfume' : ' perfumes');
    $('#grid').innerHTML = r.length ? r.map(card).join('') :
      '<div class="empty" style="grid-column:1/-1">No encontramos ese perfume en el catálogo de este mes.<br><a class="btn btn-b" style="margin-top:20px" target="_blank" rel="noopener" href="' + wa('Hola ' + CONFIG.marca + ', estoy buscando: ' + state.q) + '">Pregúntanos por WhatsApp</a></div>';
  }

  $('#grid').addEventListener('click', function (e) {
    var c = e.target.closest('.card'); if (c) open(c.dataset.id);
  });
  $('#grid').addEventListener('keydown', function (e) {
    var c = e.target.closest('.card'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(c.dataset.id); }
  });

  /* detail */
  var dlg = $('#dlg');
  function open(id) {
    var p = P.filter(function (x) { return x.id === id; })[0]; if (!p) return;
    var opts = [];
    if (p.variantes) p.variantes.forEach(function (v) { opts.push({ k: 'Frasco ' + v.ml + ' ml', v: v.precio }); });
    else opts.push({ k: p.categoria === 'sets' ? 'Set completo' : 'Frasco ' + p.ml + ' ml', v: p.precio });
    if (p.decant5) opts.push({ k: 'Decant 5 ml', v: p.decant5 });
    if (p.decant10) opts.push({ k: 'Decant 10 ml', v: p.decant10 });
    var notesHtml = '<dl class="notes">' +
      (p.salida ? '<dt>Salida</dt><dd>' + esc(p.salida) + '</dd>' : '') +
      (p.corazon ? '<dt>Corazón</dt><dd>' + esc(p.corazon) + '</dd>' : '') +
      (p.fondo ? '<dt>Fondo</dt><dd>' + esc(p.fondo) + '</dd>' : '') + '</dl>';
    dlg.innerHTML = '<div class="m">' +
      '<div class="ph"><button class="close" aria-label="Cerrar" id="cls"><svg width="18" height="18" viewBox="0 0 24 24" stroke="#141414" stroke-width="1.6" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"></path></svg></button><img src="' + p.img + '" alt="' + esc(p.nombre) + '"></div>' +
      '<div class="bd"><div class="eyebrow">' + esc(p.casa) + '</div><h2 id="mTitle">' + esc(p.nombre) + '</h2>' +
      '<div class="tipo">' + esc(p.tipo) + (p.ml ? ' · ' + p.ml + ' ml' : '') + ' · ' + GEN[p.genero] + '</div>' +
      (p.dianoche != null ? '<div class="label" style="margin-top:16px">' + dnTxt(p.dianoche) + '</div>' + dnBar(p).replace('class="dn"', 'class="dn dn-lg"') : '') +
      '<hr class="filete">' +
      (p.incluye ? '<div class="label" style="margin-top:0">Incluye</div><ul class="incluye">' + p.incluye.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' : '') +
      '<div class="label"' + (p.incluye ? '' : ' style="margin-top:0"') + '>Notas</div>' + notesHtml +
      (p.ocasiones && p.ocasiones.length ? '<div class="label">Ideal para</div><div class="tags">' + p.ocasiones.map(function (o) { return '<span>' + esc(o) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="label">Presentación</div><div class="opts">' + opts.map(function (o, i) {
        return '<label class="opt"><span><input type="radio" name="pres" value="' + i + '"' + (i === 0 ? ' checked' : '') + '>' + esc(o.k) + '</span><b>' + cop(o.v) + '</b></label>';
      }).join('') + '</div>' +
      '<div class="buy"><div class="qty" aria-label="Cantidad"><button type="button" id="mn" aria-label="Menos">−</button><output id="qn">1</output><button type="button" id="mx" aria-label="Más">+</button></div>' +
      '<a class="btn btn-p" id="lq" target="_blank" rel="noopener" href="#">' + WA_ICON + 'Lo quiero</a></div>' +
      '<button class="share" id="shr">Copiar enlace de este perfume</button>' +
      '</div></div>';
    var qn = 1;
    function upd() {
      var sel = dlg.querySelector('input[name=pres]:checked'); var o = opts[sel ? +sel.value : 0];
      var msg = 'Hola ' + CONFIG.marca + ', quiero este perfume:\n' +
        '*' + p.nombre + '* · ' + p.casa + '\n' +
        'Presentación: ' + o.k + '\n' +
        'Precio: ' + cop(o.v) + ' · Cantidad: ' + qn + (qn > 1 ? ' (total ' + cop(o.v * qn) + ')' : '') + '\n' +
        'Ref: ' + p.ref + '\n' + link(p);
      dlg.querySelector('#lq').href = wa(msg);
      dlg.querySelector('#qn').textContent = qn;
    }
    dlg.querySelectorAll('input[name=pres]').forEach(function (r) { r.onchange = upd; });
    dlg.querySelector('#mn').onclick = function () { qn = Math.max(1, qn - 1); upd(); };
    dlg.querySelector('#mx').onclick = function () { qn = Math.min(20, qn + 1); upd(); };
    dlg.querySelector('#cls').onclick = function () { dlg.close(); };
    dlg.querySelector('#shr').onclick = function (e) {
      var b = e.target;
      try { navigator.clipboard.writeText(link(p)).then(function () { b.textContent = 'Enlace copiado'; }); } catch (err) { b.textContent = link(p); }
    };
    upd();
    if (location.hash !== '#p-' + p.id) history.replaceState(null, '', '#p-' + p.id);
    if (!dlg.open) dlg.showModal();
  }
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (/^#p-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); });

  render();
  function fromHash() { var m = location.hash.match(/^#p-(.+)$/); if (m) open(decodeURIComponent(m[1])); }
  fromHash(); window.addEventListener('hashchange', fromHash);
})();
