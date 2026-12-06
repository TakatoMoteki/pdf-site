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
  // ---------------------------------------------------- 用語ごとの成績
  // 問題の記述の成績（app.js の ifc-st：'id#s' → [正解, 誤答, 日]）を，その記述に出てくる用語に割り当てる．
  // 記述と解説のどちらにも問題の用語が出てこないときは，その問題の用語すべてに割り当てる．暗記モードの成績は ifc-tq．
  function plainT(h) { return String(h || '').replace(/<[^>]*>/g, ''); }
  var ATTR = {}, REL = {};
  window.CFC_DATA.forEach(function (it) {
    var tm = (it.tm || []).filter(function (w) { return G[w]; });
    tm.forEach(function (w) { (REL[w] = REL[w] || []).push(it.id); });
    var P = it.P || [], K = it.K || [];
    var L = P.length && P[P.length - 1].t === 'list' ? P[P.length - 1].items : [];
    var H = K.length && K[K.length - 1].t === 'hantei' ? K[K.length - 1].items : [];
    L.forEach(function (x, i) {
      if (x.s === undefined) return;
      var t = plainT((x.b || []).map(function (b) { return b.h; }).join(' ')) + ' ' + plainT(H[i] ? (H[i].b || []).map(function (b) { return b.h; }).join(' ') : '');
      var m = tm.filter(function (w) { return [w].concat(G[w].a || []).some(function (a) { return t.indexOf(a) >= 0; }); });
      (m.length ? m : tm).forEach(function (w) { (ATTR[w] = ATTR[w] || []).push(it.id + '#' + x.s); });
    });
  });
  function ldj(k) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  var TQ = ldj('ifc-tq');   // 暗記モード：用語 → [正解, 誤答]
  var STC = null;
  function stats(w) {
    if (!STC) STC = ldj('ifc-st');
    var r = 0, x = 0;
    (ATTR[w] || []).forEach(function (k) { var v = STC[k]; if (v) { r += v[0] || 0; x += v[1] || 0; } });
    if (TQ[w]) { r += TQ[w][0] || 0; x += TQ[w][1] || 0; }
    return [r, x];
  }
  function weak(w) { var s = stats(w); return s[1] > 0 && s[0] / (s[0] + s[1]) < 0.7; }
  function fresh() { STC = null; TQ = ldj('ifc-tq'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function chLabel(w) { var c = G[w].c; return '第' + c + '章　' + CH[c - 1]; }
  // 教科書のページ・別名（さくいんの「→」など）
  function meta(w) {
    var g = G[w], h = '';
    if (g.p) h += '<span class="tpg">教科書 p.' + esc(g.p) + '</span>';
    if (g.a && g.a.length) h += '<span class="tal">別名：' + g.a.map(esc).join('，') + '</span>';
    var st = stats(w);
    if (st[0] + st[1]) h += '<span class="tst' + (weak(w) ? ' weak' : '') + '">' + (weak(w) ? '苦手　' : '') + '正解 ' + st[0] + '／' + (st[0] + st[1]) + '</span>';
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
  function open(s) { document.body.appendChild(s); s.classList.add('on'); document.documentElement.classList.add('modal'); }
  function close(s) {
    s.classList.remove('on');
    if (!document.querySelector('.setup.on')) document.documentElement.classList.remove('modal');
  }

  // 用語のシート
  var ts = sheet('termSheet', '用語',
    '<div class="tshd"><h2 id="tsT"></h2><button type="button" class="tsx" id="tsX" aria-label="閉じる">×</button></div>' +
    '<div class="tsch" id="tsC"></div><div id="tsB"></div><div class="trel" id="tsR"></div>' +
    '<div class="tsbtn"><button type="button" class="tbm2" id="tsBm"></button><button type="button" class="tgo" id="tsGo">用語集で読む</button></div>');
  var cur = null;
  function bmLabel() { document.getElementById('tsBm').textContent = isBm(cur) ? '★ しおりから外す' : 'しおりに追加'; document.getElementById('tsBm').classList.toggle('on', isBm(cur)); }
  function showTerm(w) {
    if (!G[w]) return;
    cur = w;
    document.getElementById('tsT').textContent = w;
    document.getElementById('tsC').textContent = chLabel(w);
    fresh();
    document.getElementById('tsB').innerHTML = meta(w) + body(w);
    document.getElementById('tsR').innerHTML = relHTML(w);
    bmLabel();
    ts.querySelector('.tsbox').scrollTop = 0;
    open(ts);
  }
  // この用語が出る問題
  function qlbl(it) { return it.e ? it.q : it.y + '年度 ' + it.ex; }
  function relHTML(w) {
    var ids = REL[w] || [];
    if (!ids.length) return '<p class="trn">この用語が出る問題はまだありません．</p>';
    return '<h4>この用語が出る問題（' + ids.length + '）</h4><ul class="trl">' + ids.map(function (id) {
      var it = BYID[id];
      return '<li><button type="button" data-id="' + id + '"><b>' + it.ch + '–' + it.n + '</b><span class="trb' + (it.e ? ' e' : '') + '">' + (it.e ? '予想' : '過去問') + '</span>' + esc(qlbl(it)) + '</button></li>';
    }).join('') + '</ul>' + (ids.length > 1 ? '<button type="button" class="trrun" data-term="' + esc(w) + '">この ' + ids.length + ' 問を演習モードで解く</button>' : '');
  }
  function closeAll() { [ts, gs, qs].forEach(function (x) { if (x) close(x); }); }
  function goQ(id) {
    closeAll();
    if (!window.CFC_goTo) return;
    window.CFC_goTo(id);
    var el = document.getElementById('q-' + id);
    if (el) { var nav = document.getElementById('nav'); window.scrollTo(0, el.getBoundingClientRect().top + window.pageYOffset - (nav ? nav.offsetHeight : 0) - 8); }
  }
  document.getElementById('tsR').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.id) goQ(b.dataset.id);
    else if (b.classList.contains('trrun') && window.CFC_run) { var ids = (REL[b.dataset.term] || []).slice(); closeAll(); window.CFC_run(ids); window.scrollTo(0, 0); }
  };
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
    '<div class="gsf" id="gsF"></div><div class="gsq"><p class="gsn" id="gsN"></p><button type="button" id="gsQz">暗記モード（4択）</button></div><div id="gsL"></div>');
  var gf = 'all';
  var fl = [['all', 'すべて'], ['1', '第1章'], ['2', '第2章'], ['3', '第3章'], ['4', '第4章'], ['bm', '★ しおり'], ['weak', '苦手']];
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
  var GL = [];
  function renderG() {
    fresh();
    var q = document.getElementById('gsQ').value.trim();
    var L = ORDER.filter(function (w) {
      var g = G[w];
      if (gf === 'bm' && !isBm(w)) return false;
      if (gf === 'weak' && !weak(w)) return false;
      if (/^\d$/.test(gf) && String(g.c) !== gf) return false;
      if (q && (w + (g.a || []).join(' ') + plain(g.d) + plain(g.s) + plain(g.x)).toLowerCase().indexOf(q.toLowerCase()) < 0) return false;
      return true;
    });
    document.getElementById('gsN').textContent = L.length + ' 語' + (gf === 'bm' && !L.length ? '　用語のシートの「しおりに追加」で集められます' : '') +
      (gf === 'weak' && !L.length ? '　問題や暗記モードで間違えた用語（正解率70％未満）が集まります' : '');
    GL = L;
    var c = 0;
    document.getElementById('gsL').innerHTML = L.map(function (w) {
      var hd = '';
      if (G[w].c !== c && /^(all|\d)$/.test(gf) && !q) { c = G[w].c; hd = '<div class="gsh">' + chLabel(w) + '</div>'; }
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
  // ---------------------------------------------------- 暗記モード：定義を見て用語を4択で答える
  var qs = sheet('quizSheet', '暗記モード',
    '<div class="tshd"><h2>暗記モード</h2><button type="button" class="tsx" id="qzX" aria-label="閉じる">×</button></div><div id="qzB"></div>');
  var QZ = null;
  function shuf(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function mask(w, h) {
    var t = h;
    [w].concat(G[w].a || []).sort(function (a, b) { return b.length - a.length; }).forEach(function (a) { if (a.length > 1) t = t.split(a).join('〔　　〕'); });
    return t;
  }
  function startQz(pool, title) {
    if (pool.length < 1) return;
    var Q = shuf(pool).slice(0, 10).map(function (w) {
      var same = ORDER.filter(function (x) { return x !== w && G[x].c === G[w].c && G[x].d !== G[w].d; });
      if (same.length < 3) same = ORDER.filter(function (x) { return x !== w; });
      return { w: w, ch: shuf([w].concat(shuf(same).slice(0, 3))) };
    });
    QZ = { Q: Q, k: 0, ok: 0, miss: [], title: title, pool: pool, ans: null };
    showQz(); open(qs);
  }
  function showQz() {
    var b = document.getElementById('qzB');
    if (QZ.k >= QZ.Q.length) {
      b.innerHTML = '<p class="qzh">' + esc(QZ.title) + '　おわり</p><p class="qzs"><b>' + QZ.ok + '</b> ／ ' + QZ.Q.length + ' 問正解</p>' +
        (QZ.miss.length ? '<h4>間違えた用語</h4><div class="qzm">' + QZ.miss.map(function (w) { return '<button type="button" class="tchip" data-term="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div>' : '<p class="qzp">全問正解！</p>') +
        '<div class="tsbtn"><button type="button" class="tbm2" id="qzEnd">用語集へ</button><button type="button" class="tgo" id="qzAgain">もう10問</button></div>';
      document.getElementById('qzEnd').onclick = function () { close(qs); openG(null); };
      document.getElementById('qzAgain').onclick = function () { startQz(QZ.pool, QZ.title); };
      return;
    }
    var q = QZ.Q[QZ.k], g = G[q.w];
    QZ.ans = null;
    b.innerHTML = '<p class="qzh">' + esc(QZ.title) + '　' + (QZ.k + 1) + ' ／ ' + QZ.Q.length + '</p>' +
      '<p class="qzq">' + mask(q.w, g.d) + '</p><p class="qzl">この説明にあてはまる用語は？</p>' +
      '<div class="qzc">' + q.ch.map(function (w) { return '<button type="button" data-term="' + esc(w) + '">' + esc(w) + '</button>'; }).join('') + '</div><div id="qzF"></div>';
  }
  document.getElementById('qzB').onclick = function (e) {
    var b = e.target.closest('.qzc button');
    if (b && QZ && QZ.ans === null) {
      var q = QZ.Q[QZ.k], ok = b.dataset.term === q.w;
      QZ.ans = b.dataset.term;
      if (ok) QZ.ok++; else QZ.miss.push(q.w);
      var r = TQ[q.w] || [0, 0]; r[ok ? 0 : 1]++; TQ[q.w] = r;
      try { localStorage.setItem('ifc-tq', JSON.stringify(TQ)); } catch (er) { }
      Array.prototype.forEach.call(this.querySelectorAll('.qzc button'), function (x) {
        x.disabled = true;
        if (x.dataset.term === q.w) x.classList.add('ok'); else if (x === b) x.classList.add('ng');
      });
      document.getElementById('qzF').innerHTML = '<p class="qzr ' + (ok ? 'ok' : 'ng') + '">' + (ok ? '正解' : '正解は「' + esc(q.w) + '」') + '</p>' +
        '<p class="qzx">' + G[q.w].s + '</p><div class="tsbtn"><button type="button" class="tbm2" data-more="' + esc(q.w) + '">くわしく</button><button type="button" class="tgo" id="qzN">' + (QZ.k + 1 < QZ.Q.length ? '次へ' : '結果を見る') + '</button></div>';
      return;
    }
    if (e.target.id === 'qzN') { QZ.k++; showQz(); this.parentNode.scrollTop = 0; return; }
    var m = e.target.closest('[data-more]'); if (m) showTerm(m.dataset.more);
  };
  document.getElementById('qzX').onclick = function () { close(qs); };
  document.getElementById('gsQz').onclick = function () {
    var pool = GL.length >= 4 ? GL : ORDER;
    var name = { all: 'すべての用語', bm: 'しおりの用語', weak: '苦手な用語' }[gf] || ('第' + gf + '章');
    if (document.getElementById('gsQ').value.trim() && GL.length >= 4) name = '検索した用語';
    if (GL.length < 4) name = 'すべての用語';
    close(gs); startQz(pool, name);
  };
  var go = document.getElementById('goGloss');
  if (go) {
    go.onclick = function () { openG(null); };
    var n = document.getElementById('glossN'); if (n) n.textContent = ORDER.length + ' 語';
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (ts.classList.contains('on')) close(ts); else if (qs.classList.contains('on')) close(qs); else if (gs.classList.contains('on')) close(gs);
  });
})();
