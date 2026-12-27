/* =========================================================
   Теплий матрац — script.js
   Замовлення йде у Make, звідти в LP-CRM (товар 15) і Telegram.
   Make впізнає товар за словом «матрац» у назві.
   ========================================================= */

(function () {
  'use strict';

  const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/hmmvr88wndy4t4h026hmkkbwmene7bjk';

  const SIZES = {
    '150': { label: '150×200 см', price: 1790 },
    '180': { label: '180×200 см', price: 2190 }
  };
  let size = '150';

  const $ = function (id) { return document.getElementById(id); };
  const bundle = $('bundle');
  const form = $('orderForm');
  const submitBtn = $('submitBtn');
  const formNote = $('formNote');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function render() {
    const s = SIZES[size];
    $('sizeNote').textContent = s.label;
    $('bundlePrice').textContent = s.price + ' грн';
    submitBtn.textContent = '✅ Замовити за ' + s.price + '\u00a0грн';
    document.querySelectorAll('[data-size]').forEach(function (b) {
      const picked = b.getAttribute('data-size') === size;
      b.classList.toggle('is-picked', picked);
      b.setAttribute('aria-pressed', String(picked));
    });
  }

  function showNote(text, type) {
    formNote.textContent = text;
    formNote.classList.remove('error', 'success');
    if (type) formNote.classList.add(type);
  }

  function track(event) {
    if (typeof window.wgpTrack !== 'function') return;
    window.wgpTrack(event, {
      content_name: 'Теплий матрац ' + SIZES[size].label, content_ids: ['MATRAC-4387'],
      content_type: 'product', value: SIZES[size].price, currency: 'UAH'
    });
  }

  function openBundle(key) {
    size = SIZES[key] ? key : '150';
    $('bundleBuild').hidden = false;
    $('bundleDone').hidden = true;
    showNote('Оплата при отриманні, після огляду.', null);
    render();
    bundle.hidden = false;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(function () { bundle.classList.add('open'); });
    track('InitiateCheckout');
  }

  function closeBundle() {
    bundle.classList.remove('open');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { bundle.hidden = true; }, reduceMotion ? 0 : 220);
  }

  document.querySelectorAll('[data-buy]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (typeof window.wgpTrackCustom === 'function') {
        window.wgpTrackCustom('BuyClick', { place: b.getAttribute('data-place') });
      }
      openBundle(b.getAttribute('data-buy'));
    });
  });
  document.querySelectorAll('[data-size]').forEach(function (b) {
    b.addEventListener('click', function () { size = b.getAttribute('data-size'); render(); });
  });
  bundle.querySelectorAll('[data-close]').forEach(function (el) { el.addEventListener('click', closeBundle); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !bundle.hidden) closeBundle();
  });

  // Приймає номер у будь-якому звичному вигляді: 097…, 97…, 8 097…, 380…, +380…
  // Повертає +380XXXXXXXXX або null, якщо це не український номер.
  function normalizePhone(raw) {
    let d = String(raw || '').replace(/\D/g, '').replace(/^00/, '');
    if (d.length === 13 && d.startsWith('3800')) d = '380' + d.slice(4); // +380 097…
    const m = d.match(/^(?:380|80|0)?([1-9]\d{8})$/);
    return m ? '+380' + m[1] : null;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const name = $('name').value.trim();
    const phone = normalizePhone($('phone').value);
    if (name.length < 2) { showNote('Напишіть ваше ім’я', 'error'); $('name').focus(); return; }
    if (!phone) { showNote('Перевірте номер. Приклад: 097\u00a0123\u00a045\u00a067', 'error'); $('phone').focus(); return; }

    const s = SIZES[size];
    submitBtn.disabled = true;
    showNote('Обробка замовлення…', null);
    try {
      const res = await fetch(MAKE_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: 'Теплий матрац ' + s.label, price: s.price, name: name, phone: phone })
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      track('Lead');
      $('doneText').textContent = 'Теплий матрац ' + s.label + ' · ' + s.price + ' грн при отриманні. Ми зателефонуємо, щоб підтвердити.';
      form.reset();
      $('bundleBuild').hidden = true;
      $('bundleDone').hidden = false;
    } catch (err) {
      showNote('Помилка відправки. Спробуйте ще раз.', 'error');
    } finally {
      submitBtn.disabled = false;
    }
  });

  const orderSection = $('order');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { $('stickyBuy').classList.toggle('hidden', en.isIntersecting); });
    }, { threshold: 0.15 }).observe(orderSection);
  }
})();
