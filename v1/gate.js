/* FPV course — access to the private course content.
   Lessons, questions, pictures and videos are not in this public site: they live in a private bucket
   behind a Cloudflare Worker (window.COURSE_GATE). After sign-in an approved learner gets a short-lived
   pass from the Worker; every content address carries it (?p=…). The service worker keeps copies on the
   device keyed without the pass, so the course still works offline. */
var GATE = (function () {
  'use strict';
  var BASE = window.COURSE_GATE, FILE = window.COURSE_CONTENT;
  var G = { enabled: !!(BASE && FILE), loaded: false, error: null };
  if (!G.enabled) return G;
  var KEY = 'vdc.pass', CACHE = 'gate-v1', st = null, loading = null, failAt = 0;
  try { st = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}

  function fresh(min) { return !!(st && st.pass && st.exp * 1000 > Date.now() + (min || 10) * 60000); }
  G.q = function () { return 'p=' + encodeURIComponent((st && st.pass) || '0'); };
  G.key = function (kind, path) { return BASE + '/' + kind + '/' + path; };          // cache key: no pass
  G.url = function (kind, path) { return G.key(kind, path) + '?' + G.q(); };
  G.fresh = function () { return fresh(); };
  G.ready = function () { return G.loaded && (fresh() || !navigator.onLine || Date.now() - failAt < 300000); };
  G.clear = function () { st = null; try { localStorage.removeItem(KEY); } catch (e) {} };

  // a new pass when the old one is close to expiry (needs the network and a signed-in, approved account)
  G.ensurePass = function () {
    if (fresh() || !navigator.onLine) return Promise.resolve();
    return BACKEND.accessToken().then(function (tok) {
      if (!tok) throw { code: 'session' };
      return fetch(BASE + '/pass', { method: 'POST', headers: { Authorization: 'Bearer ' + tok }, cache: 'no-store' });
    }).then(function (r) {
      if (r.status === 403) throw { code: 'denied' };
      if (!r.ok) throw { code: 'http', status: r.status };
      return r.json();
    }).then(function (d) {
      st = { pass: d.pass, exp: d.exp };
      try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    });
  };

  // load the content bundle once (from the device copy when offline)
  G.load = function () {
    if (G.loaded) return G.ensurePass().catch(function (e) { failAt = Date.now(); console.warn(e); });
    if (loading) return loading;
    loading = G.ensurePass().catch(function (e) { if (!st || (e && e.code === 'denied')) throw e; }).then(function () {
      return new Promise(function (ok, bad) {
        var s = document.createElement('script');
        s.src = G.url('c', FILE);
        s.onload = function () { G.loaded = true; G.error = null; ok(); setTimeout(warm, 4000); };
        s.onerror = function () { s.remove(); bad({ code: navigator.onLine ? 'load' : 'offline' }); };
        document.head.appendChild(s);
      });
    }).then(function () { loading = null; }, function (e) { loading = null; G.error = e; throw e; });
    return loading;
  };

  // keep every lesson picture on the device for reading offline; drop old content bundles
  function warm() {
    if (!('caches' in window) || !navigator.onLine || !fresh(30)) return;
    var list = (window.COURSE_IMAGES || []).map(function (p) { return ['i', p + '.webp']; }).concat([['c', FILE]]);
    caches.open(CACHE).then(function (c) {
      return c.keys().then(function (ks) {
        var have = {};
        ks.forEach(function (r) { have[r.url] = 1; if (/\/c\/content-/.test(r.url) && r.url !== G.key('c', FILE)) c.delete(r); });
        var todo = list.filter(function (x) { return !have[G.key(x[0], x[1])]; }), i = 0;
        function one() {
          if (i >= todo.length || !navigator.onLine) return Promise.resolve();
          var x = todo[i++];
          return fetch(G.url(x[0], x[1]), { mode: 'cors', credentials: 'omit' }).then(function (r) {
            if (r.ok) return c.put(G.key(x[0], x[1]), r);
          }).catch(function () {}).then(one);
        }
        return Promise.all([one(), one(), one()]);
      });
    }).catch(function (e) { console.warn(e); });
  }

  G.errorView = function (view, e) {
    var off = e && e.code === 'offline', denied = e && e.code === 'denied';
    view.innerHTML = '<h2 class="page">' + (off ? 'Немає інтернету' : denied ? 'Доступ до курсу закрито' : 'Не вдалося завантажити курс') + '</h2>' +
      '<p class="lede">' + (off ? 'Матеріали курсу ще не збережені на цьому пристрої. Відкрийте курс, коли буде зв’язок, — після цього він працюватиме й без інтернету.'
        : denied ? 'Ваш акаунт зараз не має доступу до матеріалів. Зверніться до адміністратора групи.'
        : 'Перевірте зв’язок і спробуйте ще раз. Якщо помилка повторюється — повідомте адміністратора.') + '</p>' +
      '<button class="btn" type="button" id="gretry">Спробувати ще раз</button>';
    var b = document.getElementById('gretry'); if (b) b.onclick = function () { location.reload(); };
  };
  return G;
})();
