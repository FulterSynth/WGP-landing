/* =========================================================
   Meta Pixel (Facebook/Instagram) для сторінки футболки (той самий піксель, що й AT-888).
   Щоб увімкнути: встав ID свого пікселя в META_PIXEL_ID
   (Events Manager → Джерела даних → твій піксель → ID).
   Поки ID порожній, нічого не завантажується.
   Події: PageView, ViewContent (вхід на сторінку),
   InitiateCheckout (почали заповнювати форму),
   Lead (замовлення успішно відправлене, з ціною в UAH).
   ========================================================= */
(function () {
  'use strict';

  var META_PIXEL_ID = '2703356980180763';

  window.wgpTrack = function () {};
  if (!META_PIXEL_ID) return;

  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0';
    n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t, s);
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

  window.fbq('init', META_PIXEL_ID);
  window.fbq('track', 'PageView');
  window.fbq('track', 'ViewContent', {
    content_name: 'Футболка «А в сусідів світло є»', content_ids: ['TSHIRT-KIT'], content_type: 'product',
    value: 549, currency: 'UAH'
  });

  window.wgpTrack = function (event, params) {
    try {
      var eventId = event + '-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
      window.fbq('track', event, params || {}, { eventID: eventId });
    } catch (e) { /* аналітика не повинна ламати замовлення */ }
  };
})();
