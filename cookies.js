/* Aviso de cookies y medición (Google Analytics 4).
   Nada de Google Analytics se carga hasta que la persona pulsa "Aceptar".
   Con GA_ID vacío no hay medición y tampoco sale el aviso.
   Lo usan www.ohmyfood.online y la zona de pedidos de UpMenu (pedidos.ohmyfood.online):
   la respuesta se guarda en una cookie del dominio, así solo se pregunta una vez. */
(() => {
  if (window.omfCookies) return;
  window.omfCookies = true;
  const GA_ID = 'G-MRZRVXZ7ZK'; // formato G-XXXXXXXXXX
  if (!GA_ID) return;

  const KEY = 'omf-cookies';
  const VALID_SECONDS = 365 * 86400; // al año se vuelve a preguntar
  const COOKIE_SECONDS = 395 * 86400; // 13 meses

  const DOMAIN = /(^|\.)ohmyfood\.online$/.test(location.hostname) ? ';domain=.ohmyfood.online' : '';

  const read = () => (document.cookie.match(/(?:^|; )omf-cookies=(si|no)/) || [])[1];
  const save = v => { document.cookie = KEY + '=' + v + ';path=/;max-age=' + VALID_SECONDS + ';samesite=lax' + DOMAIN; };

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
    // UpMenu envía carrito, pago y compra a Google Analytics si esto está activo
    if (window.com && com.upmenu && com.upmenu.GA4) com.upmenu.GA4.enabled = true;
  };

  const clear = () => {
    document.cookie.split('; ').map(c => c.split('=')[0]).filter(n => /^_ga/.test(n)).forEach(n => {
      ['', ';domain=' + location.hostname, DOMAIN].forEach(d => { document.cookie = n + '=;path=/;max-age=0' + d; });
    });
  };

  // Clics que llevan a pedir
  document.addEventListener('click', e => {
    if (!started) return;
    const a = e.target.closest('a[href]');
    if (!a || a.hostname === location.hostname) return;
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
    box.innerHTML = '<strong>¿Nos dejas contar visitas?</strong><p>Usamos cookies de Google Analytics para saber cuánta gente entra y qué mira. Sin publicidad. <a href="https://www.ohmyfood.online/legal.html#cookies">Más información</a></p><div><button type="button" data-v="no">Rechazar</button><button type="button" data-v="si">Aceptar</button></div>';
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

  const init = () => {
    document.querySelectorAll('[data-cookies]').forEach(b => {
      b.hidden = false;
      b.addEventListener('click', e => { e.preventDefault(); ask(); });
    });
    if (!read()) ask();
  };

  if (read() === 'si') start();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
