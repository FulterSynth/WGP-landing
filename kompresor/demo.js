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
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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
    if (reduceMotion) { finish(); return; }
    const began = Date.now();
    start.textContent = 'Стоп';
    status.textContent = 'Качає до ' + target + ' PSI…';
    show(from);
    timer = setInterval(function () {
      const part = (Date.now() - began) / 3600;
      if (part >= 1) finish(); else show(from + (target - from) * part);
    }, 80);
  }

  [['keyMinus', -1], ['btnMinus', -1], ['keyPlus', 1], ['btnPlus', 1]].forEach(function (p) {
    $(p[0]).addEventListener('click', function () { change(p[1]); });
  });
  $('keyPower').addEventListener('click', toggle);
  start.addEventListener('click', toggle);
})();
