/* Aviso de cookies y medición (Google Analytics 4).
   Nada de Google Analytics se carga hasta que la persona pulsa "Aceptar".
   Con GA_ID vacío no hay medición y tampoco sale el aviso. */
(() => {
  const GA_ID = 'G-MRZRVXZ7ZK'; // formato G-XXXXXXXXXX
  if (!GA_ID) return;

  const KEY = 'omf-cookies';
  const VALID_MS = 365 * 864e5; // al año se vuelve a preguntar
  const COOKIE_SECONDS = 395 * 86400; // 13 meses

  const read = () => {
    try {
      const c = JSON.parse(localStorage.getItem(KEY));
      return c && Date.now() - c.t < VALID_MS ? c.v : null;
    } catch (_) { return null; }
  };
  const save = v => { try { localStorage.setItem(KEY, JSON.stringify({ v, t: Date.now() })); } catch (_) {} };

  let started = false;
  const start = () => {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    gtag('js', new Date());
    gtag('config', GA_ID, { cookie_expires: COOKIE_SECONDS, allow_google_signals: false });
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
  };

  const clear = () => {
    const root = location.hostname.replace(/^www\./, '');
    document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga/.test(n)).forEach(n => {
      ['', ';domain=' + location.hostname, ';domain=.' + root].forEach(d => { document.cookie = n + '=;path=/;max-age=0' + d; });
    });
  };

  // Clics que llevan a pedir
  document.addEventListener('click', e => {
    if (!started) return;
    const a = e.target.closest('a[href]');
    if (!a) return;
    const canal = /pedidos\.ohmyfood/.test(a.href) ? 'web' : /glovoapp/.test(a.href) ? 'glovo' : /apps\.apple/.test(a.href) ? 'app' : '';
    if (canal) gtag('event', 'clic_pedir', { canal, boton: a.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) });
  });

  const css = `.ck{position:fixed;left:20px;bottom:20px;z-index:45;width:min(430px,calc(100vw - 24px));background:#fff;color:#201460;border:3px solid #FA8CDB;border-radius:24px;padding:20px 22px;box-shadow:0 18px 50px #20146066;font:16px/1.45 Outfit,system-ui,sans-serif}
.ck strong{display:block;font-size:20px;font-weight:900;margin-bottom:4px}
.ck p{margin:0 0 14px}
.ck a{color:inherit;font-weight:700}
.ck div{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ck button{min-height:48px;border:0;border-radius:999px;background:#201460;color:#fff;font:800 16px Outfit,system-ui,sans-serif;cursor:pointer}
.ck button:focus-visible{outline:3px solid #F9527B;outline-offset:3px}
@media(max-width:700px){.ck{left:12px;bottom:calc(84px + env(safe-area-inset-bottom));padding:16px 18px}}`;

  let box;
  const ask = () => {
    if (box) return;
    if (!document.getElementById('ck-css')) {
      const st = document.createElement('style');
      st.id = 'ck-css';
      st.textContent = css;
      document.head.appendChild(st);
    }
    box = document.createElement('section');
    box.className = 'ck';
    box.setAttribute('aria-label', 'Aviso de cookies');
    box.innerHTML = '<strong>¿Nos dejas contar visitas?</strong><p>Usamos cookies de Google Analytics para saber cuánta gente entra y qué mira. Sin publicidad. <a href="legal.html#cookies">Más información</a></p><div><button type="button" data-v="no">Rechazar</button><button type="button" data-v="si">Aceptar</button></div>';
    box.addEventListener('click', e => {
      const v = e.target.dataset.v;
      if (!v) return;
      const wasOn = started;
      save(v);
      box.remove();
      box = null;
      if (v === 'si') start();
      else { clear(); if (wasOn) location.reload(); }
    });
    document.body.appendChild(box);
  };

  document.querySelectorAll('[data-cookies]').forEach(b => {
    b.hidden = false;
    b.addEventListener('click', e => { e.preventDefault(); ask(); });
  });

  const v = read();
  if (v === 'si') start();
  else if (!v) ask();
})();
