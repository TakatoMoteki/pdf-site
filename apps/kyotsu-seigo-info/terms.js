/* 情報Ⅰファイナルチェック：用語（問題カードの下の用語チップ・用語のシート・用語集・しおり）
   データは gloss.js（window.IFC_GLOSS・window.IFC_GLOSS_ORDER），問題ごとの用語は data.js の各問題の tm */
(function () {
  var G = window.IFC_GLOSS, ORDER = window.IFC_GLOSS_ORDER || [];
  if (!G || !window.CFC_DATA) return;
  var CH = ['情報社会の問題解決', 'コミュニケーションと情報デザイン', 'コンピュータとプログラミング', '情報通信ネットワークとデータの活用'];
  var BYID = {};
  window.CFC_DATA.forEach(function (it) { BYID[it.id] = it; });
  var KEY = 'ifc-tbm';
  var BM = [];
  try { BM = JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { BM = []; }
  function isBm(w) { return BM.indexOf(w) >= 0; }
  function toggleBm(w) {
    var i = BM.indexOf(w);
    if (i >= 0) BM.splice(i, 1); else BM.push(w);
    try { localStorage.setItem(KEY, JSON.stringify(BM)); } catch (e) { }
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function chLabel(w) { var c = G[w].c; return '第' + c + '章　' + CH[c - 1]; }
  // 教科書のページ・別名（さくいんの「→」など）
  function meta(w) {
    var g = G[w], h = '';
    if (g.p) h += '<span class="tpg">教科書 p.' + esc(g.p) + '</span>';
    if (g.a && g.a.length) h += '<span class="tal">別名：' + g.a.map(esc).join('，') + '</span>';
    return h ? '<div class="tmeta">' + h + '</div>' : '';
  }
  // 定義・補足・例・図（シートと用語集で共通）
  var NI = 0;
  function body(w) {
    var g = G[w], n = ++NI;
    // 図の中の矢印の id をそれぞれ別にする（同じ id があると，隠れた図の矢印を参照して消えてしまう）
    return '<p class="tdef">' + g.d + '</p><ul class="tul"><li>' + g.s + '</li><li class="tex">例：' + g.x + '</li></ul>' +
      (g.i ? '<div class="ill">' + g.i.replace(/id="ah"/g, 'id="ah' + n + '"').replace(/url\(#ah\)/g, 'url(#ah' + n + ')') + '</div>' : '');
  }

  // ---------------------------------------------------- 問題カードの下の用語チップ
  function addChips(card) {
    if (!card.id || card.id.indexOf('q-') !== 0) return;
    var it = BYID[card.id.slice(2)];
    if (!it || !it.tm || !it.tm.length) return;
    var nx = card.nextElementSibling;
    if (nx && nx.classList.contains('tchips')) return;
    var d = document.createElement('div');
    d.className = 'tchips';
    d.setAttribute('aria-label', '用語');
    d.innerHTML = it.tm.map(function (w) { return G[w] ? '<button type="button" class="tchip" data-term="' + esc(w) + '">' + esc(w) + '</button>' : ''; }).join('');
    card.parentNode.insertBefore(d, card.nextSibling);
  }
  function scan(root) {
    if (!root || root.nodeType !== 1) return;
    if (root.matches && root.matches('section.card')) addChips(root);
    Array.prototype.forEach.call(root.querySelectorAll ? root.querySelectorAll('section.card') : [], addChips);
  }
  var mo = new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, scan); });
  });
  mo.observe(document.body, { childList: true, subtree: true });
  scan(document.body);

  // ---------------------------------------------------- シート（下から出る）
  function sheet(id, label, inner) {
    var s = document.createElement('div');
    s.className = 'setup tsheet';
    s.id = id;
    s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', label);
    s.innerHTML = '<div class="sbox tsbox"><div class="tgrip"></div>' + inner + '</div>';
    document.body.appendChild(s);
    s.addEventListener('click', function (e) { if (e.target === s) close(s); });
    return s;
  }
  function open(s) { s.classList.add('on'); document.documentElement.classList.add('modal'); }
  function close(s) {
    s.classList.remove('on');
    if (!document.querySelector('.setup.on')) document.documentElement.classList.remove('modal');
  }

  // 用語のシート
  var ts = sheet('termSheet', '用語',
    '<div class="tshd"><h2 id="tsT"></h2><button type="button" class="tsx" id="tsX" aria-label="閉じる">×</button></div>' +
    '<div class="tsch" id="tsC"></div><div id="tsB"></div>' +
    '<div class="tsbtn"><button type="button" class="tbm2" id="tsBm"></button><button type="button" class="tgo" id="tsGo">用語集で読む</button></div>');
  var cur = null;
  function bmLabel() { document.getElementById('tsBm').textContent = isBm(cur) ? '★ しおりから外す' : 'しおりに追加'; document.getElementById('tsBm').classList.toggle('on', isBm(cur)); }
  function showTerm(w) {
    if (!G[w]) return;
    cur = w;
    document.getElementById('tsT').textContent = w;
    document.getElementById('tsC').textContent = chLabel(w);
    document.getElementById('tsB').innerHTML = meta(w) + body(w);
    bmLabel();
    ts.querySelector('.tsbox').scrollTop = 0;
    open(ts);
  }
  document.getElementById('tsX').onclick = function () { close(ts); };
  document.getElementById('tsBm').onclick = function () { toggleBm(cur); bmLabel(); if (gs.classList.contains('on')) renderG(); };
  document.getElementById('tsGo').onclick = function () { var w = cur; close(ts); openG(w); };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.tchip');
    if (b) { e.preventDefault(); showTerm(b.dataset.term); }
  });

  // ---------------------------------------------------- 用語集
  var gs = sheet('glossSheet', '用語集',
    '<div class="tshd"><h2>用語集</h2><button type="button" class="tsx" id="gsX" aria-label="閉じる">×</button></div>' +
    '<input type="search" id="gsQ" placeholder="用語・説明で探す　例：圧縮，DNS，グラデーション" autocomplete="off" enterkeyhint="search">' +
    '<div class="gsf" id="gsF"></div><p class="gsn" id="gsN"></p><div id="gsL"></div>');
  var gf = 'all';
  var fl = [['all', 'すべて'], ['1', '第1章'], ['2', '第2章'], ['3', '第3章'], ['4', '第4章'], ['bm', '★ しおり']];
  document.getElementById('gsF').innerHTML = fl.map(function (f) { return '<button type="button" data-f="' + f[0] + '"' + (f[0] === 'all' ? ' class="on"' : '') + '>' + f[1] + '</button>'; }).join('');
  document.getElementById('gsF').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    gf = b.dataset.f;
    Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); });
    renderG();
  };
  document.getElementById('gsQ').oninput = function () { renderG(); };
  document.getElementById('gsX').onclick = function () { close(gs); };
  function plain(h) { return String(h).replace(/<[^>]*>/g, ''); }
  function renderG() {
    var q = document.getElementById('gsQ').value.trim();
    var L = ORDER.filter(function (w) {
      var g = G[w];
      if (gf === 'bm' && !isBm(w)) return false;
      if (gf !== 'all' && gf !== 'bm' && String(g.c) !== gf) return false;
      if (q && (w + (g.a || []).join(' ') + plain(g.d) + plain(g.s) + plain(g.x)).toLowerCase().indexOf(q.toLowerCase()) < 0) return false;
      return true;
    });
    document.getElementById('gsN').textContent = L.length + ' 語' + (gf === 'bm' && !L.length ? '　用語のシートの「しおりに追加」で集められます' : '');
    var c = 0;
    document.getElementById('gsL').innerHTML = L.map(function (w) {
      var hd = '';
      if (G[w].c !== c && gf !== 'bm' && !q) { c = G[w].c; hd = '<div class="gsh">' + chLabel(w) + '</div>'; }
      return hd + '<article class="gcard" data-term="' + esc(w) + '"><button type="button" class="gbm' + (isBm(w) ? ' on' : '') + '" aria-label="しおり" aria-pressed="' + isBm(w) + '"></button>' +
        '<h3>' + esc(w) + '</h3>' + meta(w) + body(w) + '</article>';
    }).join('');
  }
  document.getElementById('gsL').onclick = function (e) {
    var b = e.target.closest('.gbm'); if (!b) return;
    var w = b.parentNode.dataset.term; toggleBm(w);
    b.classList.toggle('on', isBm(w)); b.setAttribute('aria-pressed', isBm(w));
  };
  function openG(w) {
    if (w) { gf = 'all'; document.getElementById('gsQ').value = ''; Array.prototype.forEach.call(document.getElementById('gsF').children, function (x) { x.classList.toggle('on', x.dataset.f === 'all'); }); }
    renderG(); open(gs);
    var box = gs.querySelector('.tsbox');
    if (w) {
      var el = gs.querySelector('.gcard[data-term="' + (window.CSS && CSS.escape ? CSS.escape(w) : w) + '"]');
      if (el) { var hd = gs.querySelector('.tshd'); box.scrollTop += el.getBoundingClientRect().top - box.getBoundingClientRect().top - (hd ? hd.offsetHeight : 0) - 12; el.classList.add('flash'); setTimeout(function () { el.classList.remove('flash'); }, 1600); }
    } else box.scrollTop = 0;
  }
  var go = document.getElementById('goGloss');
  if (go) {
    go.onclick = function () { openG(null); };
    var n = document.getElementById('glossN'); if (n) n.textContent = ORDER.length + ' 語';
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (ts.classList.contains('on')) close(ts); else if (gs.classList.contains('on')) close(gs);
  });
})();
