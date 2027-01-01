/* =========================================================
   Компресор для шин LY-1096 — script.js (замовлення через Make Webhook)

   Сценарій Make «WGP» визначає товар у LP-CRM за назвою: "LY-1096".
   Доповнення: "проколів" (179 грн) і "ліхтарик" (200 грн).
   Ціна (price) — ціна компресора без доповнення. Доповнення додається
   до назви: "... + Доповнення: <назва>".
   ========================================================= */

(function () {
  'use strict';

  const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/hmmvr88wndy4t4h026hmkkbwmene7bjk';

  const VARIANTS = {
    'LY-1096': { title: 'Компресор для шин', product: 'Компресор для шин LY-1096', price: 849, img: 'img/mini.webp' }
  };

  // Ціни мають збігатися з цінами доповнень у сценарії Make
  const ADDONS = {
    repair: { name: 'набір для ремонту проколів', short: 'Набір від проколів', price: 179, img: 'img/nabir-prokoly.webp' },
    flashlight: { name: 'кишеньковий ліхтарик MX511S', short: 'Ліхтарик', price: 200, img: '../at-888/img/gift-flashlight.webp' }
  };

  const NOTE = 'Плюс доставка Новою Поштою, від 90\u00a0грн. Оплата при отриманні.';

  const state = { key: 'LY-1096', addon: null };

  const $ = function (id) { return document.getElementById(id); };
  const bundle = $('bundle');
  const build = $('bundleBuild');
  const done = $('bundleDone');
  const slotMainImg = $('slotMainImg');
  const slotMainName = $('slotMainName');
  const slotAddon = $('slotAddon');
  const picker = $('picker');
  const slotMainNote = $('slotMainNote');
  const priceEl = $('bundlePrice');
  const form = $('orderForm');
  const submitBtn = $('submitBtn');
  const formNote = $('formNote');
  const stickyBuy = $('stickyBuy');
  const page = $('page');
  const sheet = $('bundleSheet');
  let opener = null;

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function totalPrice() {
    return VARIANTS[state.key].price + (state.addon ? ADDONS[state.addon].price : 0);
  }

  function productName() {
    const name = VARIANTS[state.key].product;
    return state.addon ? name + ' + Доповнення: ' + ADDONS[state.addon].name : name;
  }

  function bumpPrice() {
    priceEl.classList.remove('bump');
    void priceEl.offsetWidth; // перезапуск анімації
    priceEl.classList.add('bump');
  }

  function render() {
    const v = VARIANTS[state.key];
    slotMainImg.src = v.img;
    slotMainName.textContent = v.title;

    if (state.addon) {
      const a = ADDONS[state.addon];
      slotMainNote.textContent = '+ ' + a.short;
      slotAddon.className = 'addon-row is-added';
      slotAddon.innerHTML = '<span>Додано: ' + a.short + '</span><small>Змінити</small>';
    } else {
      slotMainNote.textContent = 'чохол і насадки в комплекті';
      slotAddon.className = 'addon-row';
      slotAddon.innerHTML = '<span>Додати набір від проколів або ліхтарик</span><small>від ' + ADDONS.repair.price + '\u00a0грн</small>';
    }
    priceEl.textContent = totalPrice() + ' грн';
    submitBtn.textContent = 'Замовити за ' + totalPrice() + '\u00a0грн';
    picker.querySelectorAll('[data-addon]').forEach(function (b) {
      const picked = b.getAttribute('data-addon') === (state.addon || 'none');
      b.classList.toggle('is-picked', picked);
      b.setAttribute('aria-pressed', String(picked));
    });
  }

  function track(event, params) {
    if (typeof window.wgpTrack === 'function') window.wgpTrack(event, params);
  }

  function productParams() {
    return {
      content_name: state.key, content_ids: [state.key], content_type: 'product',
      value: totalPrice(), currency: 'UAH'
    };
  }

  function openBundle(key) {
    state.key = VARIANTS[key] ? key : 'LY-1096';
    state.addon = null;
    picker.hidden = true;
    slotAddon.setAttribute('aria-expanded', 'false');
    build.hidden = false;
    done.hidden = true;
    showNote(NOTE, null);
    render();
    bundle.hidden = false;
    page.inert = true;
    document.body.classList.add('no-scroll');
    requestAnimationFrame(function () { bundle.classList.add('open'); });
    sheet.scrollTop = 0;
    sheet.focus({ preventScroll: true });
    track('InitiateCheckout', productParams());
  }

  function closeBundle() {
    bundle.classList.remove('open');
    document.body.classList.remove('no-scroll');
    page.inert = false;
    if (opener) opener.focus({ preventScroll: true });
    setTimeout(function () { bundle.hidden = true; }, reduceMotion ? 0 : 320);
  }

  // BuyClick показує, яку саме кнопку «Купити» натискають (верхню, в картці чи нижню).
  document.querySelectorAll('[data-buy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (typeof window.wgpTrackCustom === 'function') {
        window.wgpTrackCustom('BuyClick', { place: btn.getAttribute('data-place') });
      }
      opener = btn;
      openBundle(btn.getAttribute('data-buy'));
    });
  });

  bundle.querySelectorAll('[data-close]').forEach(function (el) {
    el.addEventListener('click', closeBundle);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !bundle.hidden) closeBundle();
  });

  slotAddon.addEventListener('click', function () {
    picker.hidden = !picker.hidden;
    slotAddon.setAttribute('aria-expanded', String(!picker.hidden));
    if (!picker.hidden) picker.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
  });

  picker.querySelectorAll('[data-addon]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const val = btn.getAttribute('data-addon');
      const had = state.addon;
      state.addon = ADDONS[val] ? val : null;
      picker.hidden = true;
      slotAddon.setAttribute('aria-expanded', 'false');
      render();
      if (state.addon !== had) bumpPrice();
    });
  });

  function showNote(text, type) {
    formNote.textContent = text;
    formNote.classList.remove('error', 'success');
    if (type) formNote.classList.add(type);
    ['name', 'phone'].forEach(function (id) { $(id).removeAttribute('aria-invalid'); });
  }

  // Приймає номер у будь-якому звичному вигляді: 097…, 97…, 8 097…, 380…, +380…
  // Повертає +380XXXXXXXXX або null, якщо це не український номер.
  function normalizePhone(raw) {
    let d = String(raw || '').replace(/\D/g, '').replace(/^00/, '');
    if (d.length === 13 && d.startsWith('3800')) d = '380' + d.slice(4); // +380 097…
    const m = d.match(/^(?:380|80|0)?([1-9]\d{8})$/);
    return m ? '+380' + m[1] : null;
  }

  function validate(data) {
    if (!data.name || data.name.length < 2) return { field: 'name', text: 'Напишіть ваше ім’я' };
    if (!normalizePhone(data.phone)) return { field: 'phone', text: 'Перевірте номер. Приклад: 097\u00a0123\u00a045\u00a067' };
    return null;
  }

  async function submitOrder(data) {
    const payload = {
      product: productName(),
      price: VARIANTS[state.key].price,
      name: data.name,
      phone: normalizePhone(data.phone)
    };
    const res = await fetch(MAKE_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const data = { name: $('name').value.trim(), phone: $('phone').value.trim() };
    const error = validate(data);
    if (error) { showNote(error.text, 'error'); $(error.field).setAttribute('aria-invalid', 'true'); $(error.field).focus(); return; }

    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = 'Відправляємо…';
    showNote(NOTE, null);

    try {
      await submitOrder(data);
      track('Lead', productParams());
      $('doneText').textContent = VARIANTS[state.key].title + (state.addon ? ' + ' + ADDONS[state.addon].short.toLowerCase() : '') +
        ': ' + totalPrice() + '\u00a0грн і доставка, оплата при отриманні. Ми зателефонуємо, щоб підтвердити замовлення.';
      form.reset();
      build.hidden = true;
      done.hidden = false;
      sheet.focus();
    } catch (err) {
      console.error('[LY-1096] Помилка:', err.message);
      showNote('Замовлення не відправилося. Перевірте інтернет і натисніть ще раз.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  // Нижня смужка з'являється лише тоді, коли на екрані немає іншої кнопки «Купити»
  if (stickyBuy && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.isIntersecting ? 'add' : 'delete'](e.target); });
      stickyBuy.hidden = visible.size > 0;
    }, { threshold: 0.6 });
    document.querySelectorAll('main [data-buy]').forEach(function (b) { observer.observe(b); });
  }
})();
