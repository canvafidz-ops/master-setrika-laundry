(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* navigasi mobile */
  var burger = $('#burger'), nav = $('#nav');
  function closeNav() { nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  burger.addEventListener('click', function () {
    var o = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', o ? 'true' : 'false');
  });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', closeNav); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeNav(); });

  /* status buka/tutup (Asia/Jakarta) dari jam yang terverifikasi */
  var hrs = $('#hrs'), HOURS = {};
  try { HOURS = JSON.parse(hrs.getAttribute('data-hours')); } catch (e) {}
  function jakartaNow() {
    var p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date());
    var m = {}; p.forEach(function (x) { m[x.type] = x.value; });
    var map = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: map[m.weekday], min: (parseInt(m.hour, 10) % 24) * 60 + parseInt(m.minute, 10) };
  }
  function toMin(s) { var a = s.split(':'); return parseInt(a[0], 10) * 60 + parseInt(a[1], 10); }
  function dot(t) { return t.replace(':', '.'); }
  function updateStatus() {
    var st = $('#status'), tx = $('#statusTxt'), now;
    try { now = jakartaNow(); } catch (e) { return; }
    $$('li', hrs).forEach(function (li) { li.classList.toggle('is-today', parseInt(li.getAttribute('data-day'), 10) === now.day); });
    var h = HOURS[String(now.day)];
    st.classList.remove('is-open', 'is-closed');
    if (!h) { tx.textContent = 'Jam hari ini: hubungi via WhatsApp'; return; }
    var o = toMin(h[0]), c = toMin(h[1]);
    if (now.min >= o && now.min < c) { st.classList.add('is-open'); tx.textContent = 'Buka sekarang · tutup ' + dot(h[1]); }
    else if (now.min < o) { st.classList.add('is-closed'); tx.textContent = 'Tutup · buka hari ini ' + dot(h[0]); }
    else { st.classList.add('is-closed'); tx.textContent = 'Tutup sekarang · buka besok ' + dot(HOURS[String((now.day + 1) % 7)] ? HOURS[String((now.day + 1) % 7)][0] : h[0]); }
  }
  updateStatus(); setInterval(updateStatus, 60000);

  /* filter + pencarian layanan */
  var chips = $$('.chip'), cards = $$('.svc'), q = $('#q'), empty = $('#empty'), filter = 'all';
  function apply() {
    var term = q.value.trim().toLowerCase(), shown = 0;
    cards.forEach(function (c) {
      var ok = (filter === 'all' || c.getAttribute('data-cat') === filter) && (!term || c.getAttribute('data-s').indexOf(term) > -1);
      c.hidden = !ok; if (ok) shown++;
    });
    empty.hidden = shown > 0;
  }
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      filter = c.getAttribute('data-filter');
      chips.forEach(function (x) { x.classList.toggle('is-active', x === c); });
      apply();
      c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
  });
  q.addEventListener('input', apply);
})();
