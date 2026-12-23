// Türkçe / İngilizce dil seçeneği. <head> içinde, diğer dosyalardan önce yüklenir.
// Sayfa metinleri kendi dilinde yazılır; sözlük (dil-en.js ya da data-sozluk) diğer dile çevirir.
// [data-dil] olan her buton dili değiştirir. ?dil=en ya da ?dil=tr ile doğrudan o dilde açılır.
(function () {
  var script = document.currentScript || {};
  var data = script.dataset || {};
  var source = data.kaynak || 'tr';
  var KEY = 'portfoy-dil';
  var lang = '';

  var asked = /[?&]dil=(tr|en)\b/.exec(location.search);
  try {
    if (asked) localStorage.setItem(KEY, asked[1]);
    lang = localStorage.getItem(KEY) || '';
  } catch (e) {}
  if (asked) {
    lang = asked[1];
    // adres çubuğunda kalmasın, yoksa düğme çalışmaz
    try {
      var rest = location.search.replace(/([?&])dil=(tr|en)&?/, '$1').replace(/[?&]$/, '');
      history.replaceState(null, '', location.pathname + rest + location.hash);
    } catch (e) {}
  }
  if (lang !== 'en') lang = 'tr';

  var active = lang !== source;
  var root = document.documentElement;
  root.lang = lang;

  var ATTRS = ['aria-label', 'alt', 'title', 'placeholder', 'data-title'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CANVAS: 1 };
  var OWN = { dialogText: 1, typed: 1 };   // harf harf yazılanlar kendi kodunda çevrilir

  function lookup(key) {
    var dict = window.DIL_SOZLUK || {};
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    var rules = window.DIL_KURAL || [];
    for (var i = 0; i < rules.length; i++) {
      var m = rules[i][0].exec(key);
      if (m) return rules[i][1](m, t);
    }
    var parts = key.split(/( · | — )/);
    if (parts.length > 1) {
      return parts.map(function (p) { return Object.prototype.hasOwnProperty.call(dict, p) ? dict[p] : p; }).join('');
    }
    return key;
  }

  function t(text) {
    if (!active || text == null) return text;
    text = String(text);
    var key = text.replace(/\s+/g, ' ').trim();
    if (!key) return text;
    var out = lookup(key);
    if (out === key) return text;
    return (/^[.,]/.test(out) ? '' : /^\s*/.exec(text)[0]) + out + /\s*$/.exec(text)[0];
  }

  function walk(node) {
    if (node.nodeType === 3) {
      var p = node.parentNode;
      if (!p || SKIP[p.nodeName] || OWN[p.id]) return;
      var next = t(node.nodeValue);
      if (next !== node.nodeValue) node.nodeValue = next;
      return;
    }
    if (node.nodeType !== 1 || SKIP[node.nodeName] === 1 && node.nodeName !== 'TEXTAREA') return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = node.getAttribute(ATTRS[i]);
      if (v) { var n = t(v); if (n !== v) node.setAttribute(ATTRS[i], n); }
    }
    if (node.nodeName === 'TEXTAREA' || OWN[node.id]) return;
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  function apply() { if (active) walk(root); }

  window.DIL = { lang: lang, locale: lang === 'en' ? 'en-GB' : 'tr-TR', t: t, uygula: apply };

  if (active) {
    var base = (script.src || '').replace(/[^\/]*$/, '');
    var ver = (/\?.*$/.exec(script.src || '') || [''])[0];
    document.write('<script src="' + (data.sozluk || base + 'dil-en.js' + ver) + '"><\/script>');
    if (window.MutationObserver) {
      new MutationObserver(function (list) {
        list.forEach(function (m) {
          if (m.type === 'attributes') {
            var v = m.target.getAttribute(m.attributeName), n = v && t(v);
            if (n !== v) m.target.setAttribute(m.attributeName, n);
          } else {
            Array.prototype.forEach.call(m.addedNodes, walk);
          }
        });
      }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
    }
  }

  /* --- düğme --- */
  var css = document.createElement('style');
  css.textContent =
    '[data-dil]{display:inline-flex;align-items:center;gap:2px;flex-shrink:0;padding:3px;box-sizing:border-box;height:36px;border:1px solid rgba(108,99,255,.35);border-radius:8px;background:rgba(108,99,255,.12);color:#b9b9d4;font:600 12px/1 inherit;font-family:inherit;letter-spacing:.5px;cursor:pointer;transition:border-color .2s}' +
    '[data-dil]:hover{border-color:#6c63ff}[data-dil]:focus-visible{outline:2px solid #fff;outline-offset:3px}' +
    '[data-dil] span{display:flex;align-items:center;height:100%;padding:0 8px;border-radius:5px;font-size:12px;line-height:1}' +
    '[data-dil] span.on{background:#6c63ff;color:#fff}' +
    '[data-dil="oyun"]{height:40px;border:2px solid #ffb547;border-radius:10px;background:rgba(27,21,38,.85);color:#ffcf6b;box-shadow:0 4px 0 #7a4f16;font-family:"Pixelify Sans",monospace}' +
    '[data-dil="oyun"] span{font-size:15px;font-weight:400}[data-dil="oyun"] span.on{background:#ffb547;color:#1b1526}' +
    '[data-dil="giris"]{position:fixed;z-index:20;top:max(18px,env(safe-area-inset-top));right:18px;background:rgba(13,13,22,.82)}' +
    '[data-dil="altin"]{border-color:rgba(192,125,62,.5);background:rgba(192,125,62,.12);color:#e8e2da}[data-dil="altin"] span.on{background:#c07d3e;color:#fff}' +
    '[data-dil="davet"]{position:absolute;z-index:60;top:max(14px,env(safe-area-inset-top));right:14px;height:34px;border-color:rgba(190,205,255,.45);background:rgba(12,24,84,.6);color:#d5defc}[data-dil="davet"] span.on{background:#d5defc;color:#14246e}' +
    '@media(max-width:760px){[data-dil="nav"],[data-dil="oyun"],[data-dil="altin"]{padding:2px;height:36px}[data-dil="nav"] span,[data-dil="oyun"] span,[data-dil="altin"] span{padding:0 9px}[data-dil="nav"] .on,[data-dil="oyun"] .on,[data-dil="altin"] .on{display:none}}' +
    '@media(max-width:350px){[data-dil] span{padding:0 5px!important}.adv-left,.adv-top{gap:5px!important}.px-btn{padding:0 8px!important}.px-btn--icon{width:31px!important;padding:0!important}.nav-giris,.nav-cta{padding-left:.5rem!important;padding-right:.5rem!important}.top-actions button:not([data-dil]){padding:8px 2px!important;letter-spacing:0!important}}';
  (document.head || root).appendChild(css);

  function buttons() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-dil]'), function (b) {
      b.type = 'button';
      b.setAttribute('aria-label', lang === 'en' ? 'Türkçeye geç' : 'Switch to English');
      b.innerHTML = '<span' + (lang === 'tr' ? ' class="on"' : '') + '>TR</span><span' + (lang === 'en' ? ' class="on"' : '') + '>EN</span>';
    });
  }

  document.addEventListener('click', function (e) {
    var el = e.target;
    while (el && el !== document && !(el.hasAttribute && el.hasAttribute('data-dil'))) el = el.parentNode;
    if (!el || el === document) return;
    e.preventDefault();
    e.stopPropagation();
    try {
      localStorage.setItem(KEY, lang === 'en' ? 'tr' : 'en');
      sessionStorage.setItem('dil-degisti', '1');
      location.reload();
    } catch (err) {
      location.href = location.pathname + '?dil=' + (lang === 'en' ? 'tr' : 'en');
    }
  }, true);

  // başka sayfada dil değiştiyse geri tuşuyla dönünce eski dilde kalmasın
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    try { if ((localStorage.getItem(KEY) || 'tr') !== lang) location.reload(); } catch (err) {}
  });

  document.addEventListener('DOMContentLoaded', function () { apply(); buttons(); });
})();
