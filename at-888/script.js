/* =========================================================
   AT-888 / AT-9022 — script.js (замовлення через Make Webhook)
   Сценарій Make «WGP» визначає товар у LP-CRM за назвою:
   назва містить "AT-9022" → product_id 8, "AT-888" → product_id 7,
   інакше → 5 (WGP). Ціна береться з поля price.
   «Збери свою акцію»: доповнення додається до назви
   "... + Доповнення: <назва>", а price лишається ціною комплекту.
   Make додає другий товар за ADDON_PRICE (200 грн):
   "гірлянд" → 9, "ліхтарик" → 10, "лампа E27" → 11.
   ========================================================= */

(function () {
  'use strict';

  const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/hmmvr88wndy4t4h026hmkkbwmene7bjk';

  const VARIANTS = {
    'AT-888': { product: 'Сонячна станція AT-888', price: 1490 },
    'AT-9022': { product: 'Сонячна станція AT-9022', price: 1690 }
  };

  const ADDON_PRICE = 200; // має збігатися з ціною доповнення в сценарії Make

  const GIFTS = {
    garland: 'USB-гірлянда «Роса» 3 м',
    flashlight: 'кишеньковий ліхтарик MX511S',
    bulb: 'лампа E27 з акумулятором'
  };

  const form = document.getElementById('orderForm');
  const submitBtn = document.getElementById('submitBtn');
  const formNote = document.getElementById('formNote');
  const stickyBuy = document.getElementById('stickyBuy');
  const stickyModel = document.getElementById('stickyModel');
  const stickyPrice = document.getElementById('stickyPrice');
  const orderPrice = document.getElementById('orderPrice');
  const orderSection = document.getElementById('order');
  const radios = document.querySelectorAll('input[name="variant"]');

  function selectedKey() {
    const checked = document.querySelector('input[name="variant"]:checked');
    return checked && VARIANTS[checked.value] ? checked.value : 'AT-888';
  }

  function selectedGift() {
    const checked = document.querySelector('input[name="gift"]:checked');
    return checked && GIFTS[checked.value] ? GIFTS[checked.value] : null;
  }

  function productName() {
    const name = VARIANTS[selectedKey()].product;
    const gift = selectedGift();
    return gift ? name + ' + Доповнення: ' + gift : name;
  }

  function totalPrice() {
    return VARIANTS[selectedKey()].price + (selectedGift() ? ADDON_PRICE : 0);
  }

  function renderVariant() {
    const key = selectedKey();
    const v = VARIANTS[key];
    const total = totalPrice();
    if (orderPrice) orderPrice.innerHTML = total + '<span> грн</span>';
    if (stickyModel) stickyModel.textContent = selectedGift() ? key + ' + доповнення' : key;
    if (stickyPrice) stickyPrice.textContent = total + ' грн';
    document.querySelectorAll('.variant input, .gift input, .addon-none input').forEach(function (r) {
      const label = r.closest('label');
      if (label) label.classList.toggle('is-checked', r.checked);
    });
  }

  function pickVariant(key) {
    radios.forEach(function (r) { r.checked = (r.value === key); });
    renderVariant();
  }

  document.querySelectorAll('input[name="variant"], input[name="gift"]').forEach(function (r) {
    r.addEventListener('change', renderVariant);
  });

  document.querySelectorAll('[data-pick]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      pickVariant(btn.getAttribute('data-pick'));
      if (orderSection) orderSection.scrollIntoView({ behavior: 'smooth' });
    });
  });

  function showNote(text, type) {
    if (!formNote) return;
    formNote.textContent = text;
    formNote.classList.remove('error', 'success');
    if (type) formNote.classList.add(type);
  }

  function normalizePhone(raw) {
    let v = String(raw || '').trim().replace(/[\s\-()]/g, '');
    if (v.startsWith('0')) v = '+38' + v;
    if (v.startsWith('380')) v = '+' + v;
    if (!v.startsWith('+')) v = '+' + v;
    return v;
  }

  function isValidPhone(phone) {
    return /^\+380\d{9}$/.test(phone);
  }

  function validate(data) {
    if (!data.name || data.name.length < 2) {
      return 'Вкажіть ім’я (мінімум 2 символи)';
    }
    if (!isValidPhone(normalizePhone(data.phone))) {
      return 'Вкажіть телефон у форматі +380XXXXXXXXX';
    }
    return null;
  }

  async function submitOrder(data) {
    const v = VARIANTS[selectedKey()];

    const payload = {
      product: productName(),
      price: v.price,
      name: data.name,
      phone: normalizePhone(data.phone)
    };

    const res = await fetch(MAKE_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error('HTTP ' + res.status);
    }
  }

  function track(event, params) {
    if (typeof window.wgpTrack === 'function') window.wgpTrack(event, params);
  }

  function productParams() {
    const key = selectedKey();
    return {
      content_name: key, content_ids: [key], content_type: 'product',
      value: totalPrice(), currency: 'UAH'
    };
  }

  if (form) {
    let checkoutTracked = false;
    form.addEventListener('focusin', function () {
      if (checkoutTracked) return;
      checkoutTracked = true;
      track('InitiateCheckout', productParams());
    });

    form.addEventListener('submit', async function (e) {
      e.preventDefault();

      const data = {
        name: document.getElementById('name').value.trim(),
        phone: document.getElementById('phone').value.trim()
      };

      const error = validate(data);
      if (error) {
        showNote(error, 'error');
        return;
      }

      submitBtn.disabled = true;
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = 'Відправляємо...';
      showNote('Обробка замовлення…', null);

      try {
        await submitOrder(data);
        track('Lead', productParams());
        showNote('Дякуємо! Ми зателефонуємо, щоб підтвердити замовлення.', 'success');
        form.reset();
        renderVariant();
        submitBtn.innerHTML = 'Замовлення прийнято ✓';
        setTimeout(function () {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalText;
        }, 3000);
      } catch (err) {
        console.error('[AT-888] Помилка:', err.message);
        showNote('Помилка відправки. Спробуйте ще раз.', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    });
  }

  if (stickyBuy && orderSection && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          stickyBuy.classList.toggle('hidden', entry.isIntersecting);
        });
      },
      { threshold: 0.15 }
    );
    observer.observe(orderSection);
  }

  renderVariant();
})();
