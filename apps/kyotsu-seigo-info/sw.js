/* 情報Ⅰファイナルチェック：オフライン用 Service Worker（化学版 v56 から複製．キャッシュ名の接頭辞 ifc-） */
var V = 'ifc-202612061100', RT = 'ifc-rt-202612061100';
var PRE = ["./", "app.js?v=202612061100", "gloss.js?v=202612061100", "terms.js?v=202612061100", "data.js?v=202612061100", "qrcode.js?v=202612061100", "katex/katex.min.css?v=202612061100", "katex/katex.min.js?v=202612061100", "katex/mhchem.min.js?v=202612061100", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "katex/fonts/KaTeX_AMS-Regular.woff2", "katex/fonts/KaTeX_Caligraphic-Bold.woff2", "katex/fonts/KaTeX_Caligraphic-Regular.woff2", "katex/fonts/KaTeX_Fraktur-Bold.woff2", "katex/fonts/KaTeX_Fraktur-Regular.woff2", "katex/fonts/KaTeX_Main-Bold.woff2", "katex/fonts/KaTeX_Main-BoldItalic.woff2", "katex/fonts/KaTeX_Main-Italic.woff2", "katex/fonts/KaTeX_Main-Regular.woff2", "katex/fonts/KaTeX_Math-BoldItalic.woff2", "katex/fonts/KaTeX_Math-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Bold.woff2", "katex/fonts/KaTeX_SansSerif-Italic.woff2", "katex/fonts/KaTeX_SansSerif-Regular.woff2", "katex/fonts/KaTeX_Script-Regular.woff2", "katex/fonts/KaTeX_Size1-Regular.woff2", "katex/fonts/KaTeX_Size2-Regular.woff2", "katex/fonts/KaTeX_Size3-Regular.woff2", "katex/fonts/KaTeX_Size4-Regular.woff2", "katex/fonts/KaTeX_Typewriter-Regular.woff2", "fig/e000.png?h=4660c57a", "fig/e001.png?h=c61bf322", "fig/e002.png?h=60c6e994", "fig/e003.png?h=e6123888", "fig/e004.png?h=968317fb", "fig/e005.png?h=e85ca992", "fig/e006.png?h=d8423956", "fig/e007.png?h=a6a886b0", "fig/e008.png?h=86393d68", "fig/e009.png?h=1f43c9c7", "fig/e010.png?h=b0e7a979", "fig/e011.png?h=b80e93d1", "fig/e012.png?h=d36f79ef", "fig/e013.png?h=965c24e7", "fig/e014.png?h=7039a820", "fig/e015.png?h=9a1bcbeb", "fig/e016.png?h=974df547", "fig/e017.png?h=4df65001", "fig/e018.png?h=c19d0c4d", "fig/e019.png?h=ffb37140", "fig/e020.png?h=401928e6", "fig/e021.png?h=c3a7266a", "fig/e022.png?h=180720bb", "fig/e023.png?h=cbd46b14", "fig/e024.png?h=936de386", "fig/e025.png?h=96361336", "fig/e026.png?h=7832c17f", "fig/e027.png?h=14de98d3", "fig/e028.png?h=8a7f393f", "fig/e029.png?h=32497871", "fig/e030.png?h=9071b527", "fig/f000.png?h=c0aa221a", "fig/f001.png?h=c0aa221a", "fig/f002.png?h=5e30f80f", "fig/f003.png?h=ea09716d", "fig/f004.png?h=4ba756a7", "fig/f005.png?h=6763ff1c", "fig/f006.png?h=e05d43b4", "fig/f007.png?h=63d2b712", "fig/f008.png?h=094870b9", "fig/f009.png?h=54d5e9cb", "fig/f010.png?h=9d90f954", "fig/f011.png?h=5c86230b", "fig/f012.png?h=3942ae6b", "fig/f013.png?h=9d4b4252", "fig/f014.png?h=bd97fd14", "fig/f015.png?h=f83973d8", "fig/f016.png?h=48bf3733", "fig/f017.png?h=23e92fc0", "fig/f018.png?h=04a2d93f", "fig/f019.png?h=f05bf423", "fig/f020.png?h=18566386", "fig/f021.png?h=70ba249b", "fig/f022.png?h=db039fe4", "fig/f023.png?h=9c052001", "fig/f024.png?h=c198d2c6", "fig/f025.png?h=cdcf565f", "fig/f026.png?h=21ea0c36", "fig/f027.png?h=b090622d", "fig/f028.png?h=7e25276b", "fig/f029.png?h=d87b9bef", "fig/f030.png?h=d2a1aba6", "fig/f031.png?h=c8ff7841", "fig/f032.png?h=f634220a", "fig/f033.png?h=9ac43253", "fig/f034.png?h=933010e2", "fig/f035.png?h=4c4342eb", "fig/f036.png?h=7dc5b4e6", "fig/f037.png?h=d97625f1", "fig/f038.png?h=18878a85", "fig/f039.png?h=81c5680f", "fig/f040.png?h=cc597ccd", "fig/f041.png?h=d203af0d", "fig/f042.png?h=c8f0ce95", "fig/f043.png?h=309cba37", "fig/f044.png?h=951c92b0", "fig/f045.png?h=24683d4c", "fig/f046.png?h=b50dd65f", "fig/f047.png?h=57d6b9e9", "fig/f048.png?h=9eef3ca8", "fig/f049.png?h=b1aca2e6", "fig/f050.png?h=24207369", "fig/f051.png?h=9f9b97e1", "fig/f052.png?h=06f11d92", "fig/f053.png?h=348de12d", "fig/f054.png?h=33296981", "fig/f055.png?h=d5b86134", "fig/f056.png?h=959cc85c", "fig/f057.png?h=f424df89", "fig/f058.png?h=c5dfff99", "fig/f059.png?h=549cbffd", "fig/f060.png?h=f5bf5e2b", "fig/f061.png?h=c610ddb0"];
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
