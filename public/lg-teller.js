(function () {
  // LG teller (extern) voor tebrabar.com: telt WhatsApp-, bel-, mail-, route-, menu- en social-kliks.
  // Geen cookies, geen persoonsgegevens. Stuurt naar het conversiedashboard van lorenzodegraaff.nl.
  if (window.__lgTeller || navigator.webdriver) return;
  window.__lgTeller = 1;
  var E = 'https://lorenzodegraaff.nl/wp-json/lg-ext/v1/hit';
  function send(type, x) {
    try {
      x = x || {};
      x.type = type;
      x.page = location.pathname;
      var d = JSON.stringify(x);
      var ok = navigator.sendBeacon && navigator.sendBeacon(E, new Blob([d], { type: 'text/plain' }));
      if (!ok) fetch(E, { method: 'POST', body: d, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } });
    } catch (e) {}
  }
  function classify(h, label) {
    var x = { label: (label || '').trim().replace(/\s+/g, ' ').slice(0, 60) };
    if (/wa\.me\/|api\.whatsapp\.com|^whatsapp:/i.test(h)) {
      var m = h.match(/[?&]text=([^&]*)/);
      if (m) { try { x.wat = decodeURIComponent(m[1].replace(/\+/g, ' ')).slice(0, 220); } catch (e) {} }
      return ['whatsapp', x];
    }
    if (/^tel:/i.test(h)) return ['tel', x];
    if (/^mailto:/i.test(h)) return ['mail', x];
    if (/google\.[a-z.]+\/maps\/dir|[?&](daddr|destination)=|maps\.apple\.com/i.test(h)) return ['route', x];
    if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i.test(h)) { x.file = 'google maps'; return ['social', x]; }
    if (/\.pdf(\?|#|$)/i.test(h)) { x.file = h.split('?')[0].split('/').pop(); return ['download', x]; }
    var s = h.match(/^https?:\/\/(?:www\.)?(instagram\.com|facebook\.com|tripadvisor\.[a-z.]+|restaurantguru\.com|tiktok\.com)/i);
    if (s) { x.file = s[1].toLowerCase(); return ['social', x]; }
    return null;
  }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var c = classify(a.href || a.getAttribute('href') || '', a.innerText || a.getAttribute('aria-label') || '');
    if (c) send(c[0], c[1]);
  }, true);
  // Knoppen die WhatsApp of een kaart via window.open openen.
  var wo = window.open;
  window.open = function (u) {
    try { var c = classify(String(u || ''), 'window.open'); if (c) send(c[0], c[1]); } catch (e) {}
    return wo.apply(window, arguments);
  };
})();
