/* ==========================================================
   MADBLACKHARE - общий script.js для всех страниц.
   Каждый сценарий включается, только если нужные элементы есть.
   Сценарии: 1 тема+localStorage, 2 бургер-меню, 3 модальное окно,
   4 слайдер, 5 поиск/фильтр, 6 fetch+JSON, 7 валидация формы,
   8 вывод range, 9 лайтбокс галереи, 10 появление при прокрутке.
   ========================================================== */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- 1. Переключатель темы (localStorage) ---------- */
(function themeToggle() {
  const root = document.documentElement;
  const btn = $('#themeBtn');
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  if (saved) root.dataset.theme = saved;
  const sync = () => { if (btn) btn.textContent = root.dataset.theme === 'light' ? '☾' : '☀'; };
  sync();
  if (!btn) return;
  btn.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    sync();
  });
})();

/* ---------- 2. Бургер-меню ---------- */
(function burger() {
  const b = $('#burger'), nav = $('#navList');
  if (!b || !nav) return;
  b.addEventListener('click', () => {
    const open = nav.classList.toggle('is-open');
    b.setAttribute('aria-expanded', open);
  });
})();

/* ---------- 3. Модальное окно (универсальное) ---------- */
const modal = (function () {
  const el = $('#modal');
  if (!el) return null;
  const body = $('.modal__body', el);
  let lastFocus = null;
  const open = html => {
    lastFocus = document.activeElement;
    body.innerHTML = html;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    $('.modal__close', el).focus();
  };
  const close = () => {
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    body.innerHTML = '';            // останавливает видео
    if (lastFocus) lastFocus.focus();
  };
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('.modal__close')) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  return { open, close };
})();

// кнопки с data-modal-video открывают трейлер
$$('[data-modal-video]').forEach(btn => btn.addEventListener('click', () => {
  if (!modal) return;
  modal.open(`<h3>Трейлер (заглушка)</h3>
    <video controls autoplay poster="images/poster.jpg"><source src="media/trailer.mp4" type="video/mp4">Видео не поддерживается.</video>`);
}));

/* ---------- 4. Слайдер ---------- */
(function slider() {
  const root = $('#slider');
  if (!root) return;
  const track = $('.slider__track', root);
  const slides = $$('.slider__slide', root);
  const dotsBox = $('.slider__dots', root);
  let i = 0, timer;
  const dots = slides.map((_, n) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', 'Слайд ' + (n + 1));
    d.addEventListener('click', () => { go(n); restart(); });
    dotsBox.appendChild(d);
    return d;
  });
  function go(n) {
    i = (n + slides.length) % slides.length;
    track.style.transform = `translateX(-${i * 100}%)`;
    dots.forEach((d, k) => d.setAttribute('aria-current', k === i));
  }
  const restart = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 5000); };
  $('.slider__btn--prev', root).addEventListener('click', () => { go(i - 1); restart(); });
  $('.slider__btn--next', root).addEventListener('click', () => { go(i + 1); restart(); });
  root.addEventListener('mouseenter', () => clearInterval(timer));
  root.addEventListener('mouseleave', restart);
  go(0); restart();
})();

/* ---------- 5 + 6. Каталог: fetch JSON, поиск, фильтр, модалка ---------- */
(function catalog() {
  const box = $('#cards');
  if (!box) return;
  // запасные данные: если fetch не сработал (открыт через file://)
  const FALLBACK = [
    {id:1,title:'Night Shift: Burrow',genre:'horror',year:2026,status:'В разработке',img:'images/g1.jpg',desc:'Ночная смена в заброшенном супермаркете. Камеры показывают то, чего там нет.',platform:'PC'},
    {id:2,title:'Carrot Protocol',genre:'puzzle',year:2025,status:'Вышла',img:'images/g2.jpg',desc:'Головоломка про терминал, пароли и одну важную морковку.',platform:'PC, Web'},
    {id:3,title:'Static Bunny',genre:'platformer',year:2025,status:'Вышла',img:'images/g3.jpg',desc:'Платформер в лесу помех.',platform:'PC'},
    {id:4,title:'Fastfood Run',genre:'arcade',year:2024,status:'Вышла',img:'images/g4.jpg',desc:'Аркада на выживание: развези заказы до рассвета.',platform:'PC, Mobile'}
  ];
  const note = $('#loadNote');
  const search = $('#search'), genre = $('#genre'), count = $('#count');
  let games = [];

  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  function render() {
    const q = search.value.trim().toLowerCase();
    const g = genre.value;
    const list = games.filter(x => (g === 'all' || x.genre === g) && (x.title + ' ' + x.desc).toLowerCase().includes(q));
    count.textContent = `Найдено: ${list.length}`;
    box.innerHTML = list.length ? list.map(x => `
      <article class="card">
        <img src="${esc(x.img)}" alt="Скриншот игры ${esc(x.title)}" loading="lazy">
        <div class="card__body">
          <h3>${esc(x.title)}</h3>
          <p class="meta"><span class="tag">${esc(x.genre)}</span>${esc(x.year)} · ${esc(x.status)}</p>
          <p>${esc(x.desc)}</p>
          <button class="btn btn--ghost" type="button" data-id="${x.id}">Подробнее</button>
        </div>
      </article>`).join('') : '<p class="muted">Ничего не найдено. Попробуйте другой запрос.</p>';
  }

  box.addEventListener('click', e => {
    const b = e.target.closest('button[data-id]');
    if (!b || !modal) return;
    const x = games.find(g => g.id === +b.dataset.id);
    modal.open(`<img src="${esc(x.img)}" alt="${esc(x.title)}">
      <h3>${esc(x.title)}</h3>
      <dl class="facts"><dt>Жанр</dt><dd>${esc(x.genre)}</dd><dt>Год</dt><dd>${esc(x.year)}</dd>
      <dt>Статус</dt><dd>${esc(x.status)}</dd><dt>Платформы</dt><dd>${esc(x.platform)}</dd></dl>
      <p>${esc(x.desc)}</p>`);
  });

  search.addEventListener('input', render);
  genre.addEventListener('change', render);

  fetch('games.json')
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(d => { games = d; note.textContent = 'Данные загружены из games.json (fetch).'; })
    .catch(() => { games = FALLBACK; note.textContent = 'games.json недоступен (file://), использован встроенный список.'; })
    .finally(render);
})();

/* ---------- 9. Галерея: фильтр + лайтбокс ---------- */
(function gallery() {
  const g = $('#gallery');
  if (!g) return;
  $$('.chip[data-cat]').forEach(ch => ch.addEventListener('click', () => {
    $$('.chip[data-cat]').forEach(c => c.classList.remove('is-active'));
    ch.classList.add('is-active');
    $$('figure', g).forEach(f => { f.hidden = ch.dataset.cat !== 'all' && f.dataset.cat !== ch.dataset.cat; });
  }));
  g.addEventListener('click', e => {
    const f = e.target.closest('figure');
    if (!f || !modal) return;
    const img = $('img', f);
    modal.open(`<img src="${img.dataset.full || img.src}" alt="${img.alt}"><p>${$('figcaption', f).textContent}</p>`);
  });
})();

/* ---------- 8. Вывод значения range ---------- */
(function rangeOut() {
  const r = $('#budget'), o = $('#budgetOut');
  if (!r || !o) return;
  const f = () => { o.textContent = Number(r.value).toLocaleString('ru-RU') + ' ₽'; };
  r.addEventListener('input', f); f();
})();

/* ---------- 7. Валидация формы обратной связи ---------- */
(function formValidation() {
  const form = $('#feedback');
  if (!form) return;
  const status = $('#formStatus');
  const rules = {
    name:  v => /^[A-Za-zА-Яа-яЁё\s-]{2,40}$/.test(v.trim()) || 'Имя: 2–40 букв, без цифр.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || 'Введите корректный e-mail, например name@mail.ru.',
    phone: v => v === '' || /^\+7\d{10}$/.test(v.replace(/[\s()-]/g, '')) || 'Телефон в формате +7 900 123-45-67.',
    topic: v => v !== '' || 'Выберите тему обращения.',
    message: v => v.trim().length >= 10 || 'Сообщение не короче 10 символов.',
    date:  v => v === '' || new Date(v) >= new Date(new Date().toDateString()) || 'Дата не может быть в прошлом.',
    file:  () => {
      const f = $('#file').files[0];
      if (!f) return true;
      if (!/\.(png|jpe?g|pdf)$/i.test(f.name)) return 'Допустимы PNG, JPG и PDF.';
      return f.size <= 2 * 1024 * 1024 || 'Файл больше 2 МБ.';
    },
    consent: () => $('#consent').checked || 'Нужно согласие на обработку данных.',
    contact: () => !!$('input[name="contact"]:checked') || 'Выберите способ связи.'
  };

  function check(id) {
    const el = $('#' + id) || $('input[name="' + id + '"]');
    const out = $('#err-' + id);
    const res = rules[id](el.value !== undefined ? el.value : '');
    const bad = res !== true;
    if (out) out.textContent = bad ? res : '';
    if (el.classList) el.classList.toggle('is-invalid', bad);
    return !bad;
  }

  Object.keys(rules).forEach(id => {
    const el = $('#' + id);
    if (el) {
      el.addEventListener('blur', () => check(id));
      el.addEventListener('input', () => { if (el.classList.contains('is-invalid')) check(id); });
    }
  });
  $$('input[name="contact"]').forEach(r => r.addEventListener('change', () => check('contact')));

  form.addEventListener('submit', e => {
    e.preventDefault();
    const results = Object.keys(rules).map(check);
    if (results.includes(false)) {
      status.hidden = false;
      status.style.borderColor = 'var(--danger)';
      status.textContent = 'Проверьте поля, отмеченные красным.';
      const first = $('.is-invalid', form); if (first) first.focus();
      return;
    }
    status.hidden = false;
    status.style.borderColor = '';
    status.textContent = `Спасибо, ${$('#name').value.trim()}! Сообщение «${$('#topic').selectedOptions[0].text}» принято (демо, на сервер не отправляется).`;
    form.reset();
    $('#budget').dispatchEvent(new Event('input'));
  });
})();

/* ---------- 10. Появление блоков + кнопка «наверх» ---------- */
(function scrollFx() {
  const items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
    }), { threshold: 0.12 });
    items.forEach(i => io.observe(i));
  } else items.forEach(i => i.classList.add('is-visible'));
  const up = $('#toTop');
  if (!up) return;
  window.addEventListener('scroll', () => up.classList.toggle('is-visible', scrollY > 500), { passive: true });
  up.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));
})();
