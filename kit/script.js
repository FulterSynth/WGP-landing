/* Замовлення футболки через той самий Make Webhook, що й AT-888.

   Сценарій Make «WGP» визначає товар у LP-CRM за назвою, а невідому
   назву записує як WGP (product_id 5). Тому, поки в LP-CRM і Make
   немає футболки, ORDERS_OPEN = false: форма працює, але нічого
   не надсилає. Після налаштування Make поставити true. */
(function () {
  'use strict';

  const ORDERS_OPEN = false;
  const MAKE_WEBHOOK_URL = 'https://hook.eu1.make.com/hmmvr88wndy4t4h026hmkkbwmene7bjk';
  const PRODUCT = 'Футболка «А в сусідів світло є»';
  const PRICE = 549;
  const SIZES = { S: [50, 68], M: [52, 70], L: [54, 72], XL: [56, 74], XXL: [58, 76], '3XL': [60, 78] };

  const $ = function (id) { return document.getElementById(id); };
  const form = $('orderForm');
  const submitBtn = $('submitBtn');
  const formNote = $('formNote');
  let checkoutTracked = false;

  function track(event) {
    if (!ORDERS_OPEN || typeof window.wgpTrack !== 'function') return;
    window.wgpTrack(event, {
      content_name: PRODUCT, content_ids: ['TSHIRT-KIT'], content_type: 'product',
      value: PRICE, currency: 'UAH'
    });
  }

  function showError(text) {
    formNote.textContent = text || '';
    formNote.hidden = !text;
  }

  function normalizePhone(raw) {
    let v = String(raw || '').replace(/[^\d+]/g, '');
    if (v.startsWith('0')) v = '+38' + v;
    if (v.startsWith('380')) v = '+' + v;
    return v;
  }

  form.addEventListener('change', function (e) {
    if (e.target.name !== 'size') return;
    const cm = SIZES[e.target.value];
    $('sizeHint').textContent = e.target.value + ': ширина ' + cm[0] + ' см, довжина ' + cm[1] + ' см.';
    showError('');
    if (!checkoutTracked) { checkoutTracked = true; track('InitiateCheckout'); }
  });

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const size = form.elements.size.value;
    const name = $('name').value.trim();
    const phone = normalizePhone($('phone').value);

    if (!size) { showError('Оберіть розмір.'); form.querySelector('[name=size]').focus(); return; }
    if (name.length < 2) { showError("Напишіть ваше ім'я."); $('name').focus(); return; }
    if (!/^\+380\d{9}$/.test(phone)) { showError('Перевірте телефон, має бути 10 цифр, наприклад 097 123 45 67.'); $('phone').focus(); return; }

    showError('');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Надсилаємо...';
    try {
      if (ORDERS_OPEN) {
        const res = await fetch(MAKE_WEBHOOK_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product: PRODUCT + ', розмір ' + size, price: PRICE, name: name, phone: phone })
        });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        track('Lead');
        $('doneText').textContent = 'Розмір ' + size + '. Зателефонуємо, щоб підтвердити замовлення й надіслати дані для передоплати.';
      } else {
        $('doneTitle').textContent = 'Продаж ще не відкрито';
        $('doneText').textContent = 'Це пробний перегляд сторінки. Замовлення нікуди не надіслано.';
      }
      $('orderBuild').hidden = true;
      $('orderDone').hidden = false;
      $('orderDone').focus();
    } catch (err) {
      console.error('[kit] Помилка:', err.message);
      showError('Не вдалося надіслати. Перевірте інтернет і натисніть ще раз.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Замовити за ' + PRICE + ' грн';
    }
  });

  if ('IntersectionObserver' in window) {
    const seen = new Set();
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { seen[entry.isIntersecting ? 'add' : 'delete'](entry.target); });
      $('stickyBuy').classList.toggle('hidden', seen.size > 0);
    });
    observer.observe($('order'));
    observer.observe(document.querySelector('.hero-buy .btn'));
  }
})();
