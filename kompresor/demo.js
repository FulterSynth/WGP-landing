/* Живий екран компресора: показує, як він сам зупиняється на виставленому тиску.
   Сегменти лежать у SVG поверх зображення img/ekran.webp. Замовлення це не чіпає. */
(function () {
  'use strict';

  const $ = function (id) { return document.getElementById(id); };
  const device = $('device');
  if (!device) return;

  const DIGITS = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgecd', 'abc', 'abcdefg', 'abcdfg'];
  const MIN = 20, MAX = 50;
  const segments = device.querySelectorAll('[data-d]');
  const status = $('demoStatus');
  const start = $('btnStart');

  /* Звук: запис справжнього автокомпресора 12 В, zvuk/kompresor.mp3.
     Portable Compressor, автор Benboncan, freesound.org/s/64099, CC BY 4.0 (обрізано).
     У файлі 0–5,2 с: увімкнення й робота; з 5,5 с: робота і справжня зупинка на 5,95 с. */
  const motor = (function () {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const LEVEL = 0.8, STOP_AT = 5.85, FADE = 0.03;
    let ctx = null, data = null, buffer = null, node = null, wanted = false, muted = false;

    function preload() {
      if (data || !Ctx || !window.fetch) return;
      data = fetch('zvuk/kompresor.mp3?v=1').then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.arrayBuffer();
      });
      data.catch(function () { data = null; });
    }

    function piece(offset, loop) {
      const t = ctx.currentTime;
      const src = ctx.createBufferSource();
      const gain = ctx.createGain();
      src.buffer = buffer;
      if (loop) { src.loop = true; src.loopStart = 1.5; src.loopEnd = 4.9; }
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(LEVEL, t + FADE);
      src.connect(gain).connect(ctx.destination);
      src.start(t, offset);
      return { src: src, gain: gain };
    }

    function play() {
      if (wanted && !muted && buffer && !node) node = piece(0, true);
    }

    function cut() {
      if (!node) return false;
      const t = ctx.currentTime;
      node.gain.gain.cancelScheduledValues(t);
      node.gain.gain.setValueAtTime(LEVEL, t);
      node.gain.gain.linearRampToValueAtTime(0, t + FADE);
      node.src.stop(t + FADE + 0.02);
      node = null;
      return true;
    }

    return {
      preload: preload,
      start: function () {
        if (!Ctx) return;
        wanted = true;
        try { ctx = ctx || new Ctx(); ctx.resume(); } catch (e) { return; }
        if (buffer) { play(); return; }
        preload();
        if (!data) return;
        data.then(function (raw) {
          return buffer || new Promise(function (ok, no) { ctx.decodeAudioData(raw.slice(0), ok, no); });
        }).then(function (b) { buffer = b; play(); }).catch(function () { /* без звуку показ теж працює */ });
      },
      stop: function () { wanted = false; if (cut()) piece(STOP_AT, false); },
      mute: function (on) { muted = on; if (on) cut(); else play(); }
    };
  })();

  let target = 35;
  let timer = null;

  function show(psi) {
    const text = ('00' + Math.round(psi * 10)).slice(-3);
    segments.forEach(function (el) {
      const on = DIGITS[+text[+el.dataset.d]].indexOf(el.dataset.s) !== -1;
      el.classList.toggle('on', on);
    });
  }

  function bar(psi) { return (psi * 0.0689476).toFixed(1).replace('.', ','); }

  function stop(text) {
    clearInterval(timer);
    timer = null;
    motor.stop();
    start.textContent = 'Старт';
    status.textContent = text;
  }

  function change(step) {
    target = Math.min(MAX, Math.max(MIN, target + step));
    show(target);
    stop('Виставлено ' + target + ' PSI, це ' + bar(target) + ' бар');
  }

  function toggle() {
    if (timer) { show(target); stop('Зупинено. Виставлено ' + target + ' PSI'); return; }
    const from = target - 15;
    const finish = function () {
      show(target);
      stop('Готово: ' + target + ' PSI. Компресор зупинився сам.');
    };
    motor.start();
    const began = Date.now();
    start.textContent = 'Стоп';
    status.textContent = 'Качає до ' + target + ' PSI…';
    show(from);
    timer = setInterval(function () {
      const part = (Date.now() - began) / 3600;
      if (part >= 1) { finish(); return; }
      show(from + (target - from) * part);
    }, 80);
  }

  [['keyMinus', -1], ['btnMinus', -1], ['keyPlus', 1], ['btnPlus', 1]].forEach(function (p) {
    $(p[0]).addEventListener('click', function () { change(p[1]); });
  });
  $('keyPower').addEventListener('click', toggle);
  start.addEventListener('click', toggle);

  const sound = $('btnSound');
  sound.addEventListener('click', function () {
    const on = sound.getAttribute('aria-pressed') !== 'true';
    sound.setAttribute('aria-pressed', String(on));
    sound.querySelector('span').textContent = on ? 'Звук увімкнено' : 'Звук вимкнено';
    motor.mute(!on);
  });

  function halt() { if (timer) toggle(); }
  document.addEventListener('visibilitychange', function () { if (document.hidden) halt(); });
  document.querySelectorAll('[data-buy]').forEach(function (b) { b.addEventListener('click', halt); });

  // Запис вантажиться, коли показ уже близько до екрана
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(function (entries) {
      if (entries.some(function (e) { return e.isIntersecting; })) { motor.preload(); near.disconnect(); }
    }, { rootMargin: '400px' });
    near.observe(device);
  }
})();
