/* =========================================================
   Компресор для шин LY-1096 — script.js (замовлення через Make Webhook)

   ЧЕРНЕТКА. Перед запуском у сценарій Make «WGP» треба додати:
   "LY-1096"  → новий товар у LP-CRM (зараз замовлення потрапило б у товар 5);
   "проколів" → нове доповнення за 179 грн (ліхтарик за 200 уже є).
   Ціна (price) — ціна компресора без доповнення. Доповнення додається
   до назви: "... + Доповнення: <назва>".
   ========================================================= */

(function () {
  'use strict';

  const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/hmmvr88wndy4t4h026hmkkbwmene7bjk';

  const VARIANTS = {
    'LY-1096': { title: 'Компресор для шин', product: 'Компресор для шин LY-1096', price: 899, img: 'img/kompresor.webp' }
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
  const confetti = $('confetti');
  const stickyBuy = $('stickyBuy');
  const orderSection = $('order');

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
      slotAddon.innerHTML = '<span>✅ ' + a.short + '</span><small>змінити</small>';
    } else {
      slotMainNote.textContent = 'чохол і насадки в комплекті';
      slotAddon.className = 'addon-row';
      slotAddon.innerHTML = '<span>🔧 Додати набір від проколів, +' + ADDONS.repair.price + '\u00a0грн</span><small>або інше</small>';
    }
    priceEl.textContent = totalPrice() + ' грн';
    submitBtn.textContent = '✅ Замовити за ' + totalPrice() + '\u00a0грн';
    picker.querySelectorAll('[data-addon]').forEach(function (b) {
      b.classList.toggle('is-picked', b.getAttribute('data-addon') === (state.addon || 'none'));
    });
  }

  function burst(count) {
    if (reduceMotion || !confetti) return;
    const colors = ['#23d75f', '#a9ff36', '#ffd23f', '#ffffff', '#5ce1ff'];
    for (let i = 0; i < count; i++) {
      const p = document.createElement('i');
      p.style.left = (35 + Math.random() * 30) + '%';
      p.style.background = colors[i % colors.length];
      p.style.setProperty('--dx', (Math.random() * 360 - 180) + 'px');
      p.style.setProperty('--dy', (Math.random() * -260 - 140) + 'px');
      p.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      p.style.animationDelay = (Math.random() * 0.12) + 's';
      confetti.appendChild(p);
      setTimeout(function () { p.remove(); }, 1600);
    }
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
    document.body.classList.add('no-scroll');
    requestAnimationFrame(function () { bundle.classList.add('open'); });
    track('InitiateCheckout', productParams());
  }

  function closeBundle() {
    bundle.classList.remove('open');
    document.body.classList.remove('no-scroll');
    setTimeout(function () { bundle.hidden = true; }, reduceMotion ? 0 : 220);
  }

  // BuyClick показує, яку саме кнопку «Купити» натискають (верхню, в картці чи нижню).
  document.querySelectorAll('[data-buy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (typeof window.wgpTrackCustom === 'function') {
        window.wgpTrackCustom('BuyClick', { place: btn.getAttribute('data-place') });
      }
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
      if (state.addon && !had) burst(36);
    });
  });

  function showNote(text, type) {
    formNote.textContent = text;
    formNote.classList.remove('error', 'success');
    if (type) formNote.classList.add(type);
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
    if (error) { showNote(error.text, 'error'); $(error.field).focus(); return; }

    submitBtn.disabled = true;
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = 'Відправляємо...';
    showNote('Обробка замовлення…', null);

    try {
      await submitOrder(data);
      track('Lead', productParams());
      $('doneText').textContent = productName() + ' · ' + totalPrice() +
        ' грн + доставка, оплата при отриманні. Ми зателефонуємо, щоб підтвердити замовлення.';
      form.reset();
      build.hidden = true;
      done.hidden = false;
      burst(60);
    } catch (err) {
      console.error('[LY-1096] Помилка:', err.message);
      showNote('Помилка відправки. Спробуйте ще раз.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalText;
    }
  });

  if (stickyBuy && orderSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { stickyBuy.classList.toggle('hidden', entry.isIntersecting); });
    }, { threshold: 0.15 });
    observer.observe(orderSection);
  }
})();
