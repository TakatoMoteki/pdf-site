/* 情報Ⅰファイナルチェック：オフライン用 Service Worker（化学版 v56 から複製．キャッシュ名の接頭辞 ifc-） */
var V = 'ifc-202612181200', RT = 'ifc-rt-202612181200';
var PRE = ["./", "app.js?v=202612181200", "gloss.js?v=202612181200", "terms.js?v=202612181200", "data.js?v=202612181200", "qrcode.js?v=202612181200", "katex/katex.min.css?v=202612181200", "katex/katex.min.js?v=202612181200", "katex/mhchem.min.js?v=202612181200", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "katex/fonts/KaTeX_AMS-Regular.woff2", "katex/fonts/KaTeX_Caligraphic-Bold.woff2", "katex/fonts/KaTeX_Caligraphic-Regular.woff2", "katex/fonts/KaTeX_Fraktur-Bold.woff2", "katex/fonts/KaTeX_Fraktur-Regular.woff2", "katex/fonts/KaTeX_Main-Bold.woff2", "katex/fonts/KaTeX_Main-BoldItalic.woff2", "katex/fonts/KaTeX_Main-Italic.woff2", "katex/fonts/KaTeX_Main-Regular.woff2", "katex/fonts/KaTeX_Math-BoldItalic.woff2", "katex/fonts/KaTeX_Math-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Bold.woff2", "katex/fonts/KaTeX_SansSerif-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Regular.woff2", "katex/fonts/KaTeX_Script-Regular.woff2", "katex/fonts/KaTeX_Size1-Regular.woff2", "katex/fonts/KaTeX_Size2-Regular.woff2", "katex/fonts/KaTeX_Size3-Regular.woff2", "katex/fonts/KaTeX_Size4-Regular.woff2", "katex/fonts/KaTeX_Typewriter-Regular.woff2"];
var KEEP = [];   // この版で使う紙面画像・図（これ以外の古い保存は掃除する）
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(PRE); }).then(function () { return self.skipWaiting(); }));
});
// 古い版のキャッシュを掃除する．一度開いた紙面画像のうち，この版でも使うものだけは新しい保存先に引き継ぐ
// （解いた記録は localStorage にあり，ここでは一切さわらない）
self.addEventListener('activate', function (e) {
  var keep = {};
  KEEP.forEach(function (u) { keep[new URL(u, self.registration.scope).href] = 1; });
  e.waitUntil(caches.keys().then(function (ks) {
    var olds = ks.filter(function (k) { return k.indexOf('ifc-rt') === 0 && k !== RT; });
    return caches.open(RT).then(function (rt) {
      return Promise.all(olds.map(function (k) {
        return caches.open(k).then(function (c) {
          return c.keys().then(function (reqs) {
            return Promise.all(reqs.filter(function (r) { return keep[r.url]; }).map(function (r) {
              return c.match(r).then(function (res) { return res && rt.put(r, res); });
            }));
          });
        });
      }));
    }).then(function () {
      return Promise.all(ks.filter(function (k) { return k !== V && k !== RT && k.indexOf('ifc-') === 0; }).map(function (k) { return caches.delete(k); }));
    });
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;
  var base = self.registration.scope;
  if (r.url.indexOf(base) !== 0) return;
  // ページ本体：ネット優先（更新をすぐ反映），つながらなければ保存したもの
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(function (res) {
      if (res.ok) { var cp = res.clone(); caches.open(V).then(function (c) { c.put('./', cp); }); }
      return res;
    }).catch(function () {
      return caches.match('./', { cacheName: V }).then(function (m) { return m || caches.match(r, { ignoreSearch: true }); });
    }));
    return;
  }
  // そのほか：保存したものを優先．紙面画像などは一度開いたら保存
  e.respondWith(caches.match(r).then(function (m) {
    if (m) return m;
    return fetch(r).then(function (res) {
      if (res.ok && /\/(img|fig|katex)\//.test(u.pathname)) { var cp = res.clone(); caches.open(RT).then(function (c) { c.put(r, cp); }); }
      return res;
    });
  }));
});

// ---------------------------------------------------------------- 復習の通知
// サーバーからは「時間です」という合図だけが届く．中身はアプリが書き出した「間違えた記述」の一覧から選ぶ．
function idbGet(keys) {
  return new Promise(function (ok) {
    try {
      var rq = indexedDB.open('ifc-push', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
      rq.onerror = function () { ok({}); };
      rq.onsuccess = function () {
        var db = rq.result, tx = db.transaction('kv', 'readonly'), st = tx.objectStore('kv'), out = {};
        keys.forEach(function (k) { var g = st.get(k); g.onsuccess = function () { out[k] = g.result; }; });
        tx.oncomplete = function () { db.close(); ok(out); }; tx.onerror = function () { db.close(); ok(out); };
      };
    } catch (e) { ok({}); }
  });
}
function idbPut(k, v) {
  return new Promise(function (ok) {
    try {
      var rq = indexedDB.open('ifc-push', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
      rq.onerror = function () { ok(); };
      rq.onsuccess = function () { var db = rq.result, tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = tx.onerror = function () { db.close(); ok(); }; };
    } catch (e) { ok(); }
  });
}
function composeReview(test) {
  return idbGet(['list-kako', 'list-ens', 'titles', 'rot']).then(function (d) {
    var L = [];
    [['kako', d['list-kako']], ['ens', d['list-ens']]].forEach(function (x) {
      ((x[1] && x[1].items) || []).forEach(function (it) { L.push({ k: it.k, l: it.l, t: it.t, d: it.d, s: x[0] }); });
    });
    // 復習の日が来ている記述を先に，そのなかで毎日順番に
    var due = L.filter(function (x) { return x.d; }), pool = due.length ? due : L;
    var rot = (d.rot | 0), pick = pool.length ? pool[rot % pool.length] : null;
    var tl = d.titles && d.titles.length ? d.titles : null;
    var title = tl ? tl[Math.floor(Math.random() * tl.length)] : (pick ? '今日の復習：この記述は ○ か × か？' : '今日の 1 問');
    var n = due.length;
    var o = {
      body: pick ? (pick.l ? pick.l + ' ' : '') + pick.t + (n > 1 ? '\n（ほかにも復習が ' + (n - 1) + ' 個）' : '') : '間違えた記述はまだありません．今日も 1 問解いてみよう．',
      tag: 'ifc-review', renotify: true, icon: 'icon-192.png', badge: 'icon-192.png',
      data: { k: pick ? pick.k : '', s: pick ? pick.s : '' },
    };
    return idbPut('rot', rot + 1).then(function () { return self.registration.showNotification((test ? '（テスト）' : '') + title, o); });
  });
}
self.addEventListener('push', function (e) {
  var m = {}; try { m = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(composeReview(m.t === 'test'));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var d = e.notification.data || {}, base = self.registration.scope;
  var url = base + (d.k ? '?r=' + encodeURIComponent(d.k) + '&s=' + d.s : '?r=');
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].url.indexOf(base) === 0 && 'focus' in cs[i]) {
        cs[i].postMessage({ t: 'ifc-review', k: d.k, s: d.s });
        return cs[i].focus();
      }
    }
    return self.clients.openWindow(url);
  }));
});
