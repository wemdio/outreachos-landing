// Общий скрипт внутренних страниц (/vozmozhnosti/ и следующих): откуда пришёл посетитель, ткань и бирка.
// Главная хранит те же правила у себя в index.html: меняешь здесь — проверь там.
(function () {
  'use strict';

  const root = document.documentElement;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  /* ---------- Откуда пришёл посетитель ---------- */
  // Заявку подают на главной. Сюда человек мог прийти из поиска или из ответа ИИ: запоминаем это
  // во вкладке под тем же ключом и в том же виде, что читает форма главной.
  try {
    const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
    const clean = (value, max) => Array.from(String(value || '').replace(/[\u0000-\u001f\u007f-\u009f]/g, '').trim()).slice(0, max).join('').trim();
    const params = new URLSearchParams(location.search);
    const now = {};
    KEYS.forEach((k) => { const v = clean(params.get(k), 200); if (v) now[k] = v; });
    const tagged = Object.keys(now).length > 0;
    let from = null;
    try { from = new URL(document.referrer); } catch (e) { /* пришёл без источника */ }
    const outside = from && ['http:', 'https:', 'android-app:', 'ios-app:'].includes(from.protocol)
      && !/(^|\.)outreachos\.pro$/.test(from.hostname) && from.hostname !== location.hostname;
    if (outside) now.referrer = clean(document.referrer, 500);
    let before = null;
    try { before = JSON.parse(sessionStorage.getItem('oos_attribution') || 'null'); } catch (e) { /* запись испорчена */ }
    const hadTags = !!before && KEYS.some((k) => before[k]);
    if ((tagged || outside) && (tagged || !hadTags)) {
      now.landing = clean(location.origin + location.pathname + location.search, 500);
      now.ts = new Date().toISOString();
      if (tagged) {
        // Метки ещё и в cookie на 30 дней: человек может вернуться и подать заявку в другой день.
        const mark = Object.assign({}, now, { referrer: document.referrer.slice(0, 300), landing: (location.pathname + location.search).slice(0, 300) });
        document.cookie = 'oos_utm=' + encodeURIComponent(JSON.stringify(mark)) + '; Path=/; Max-Age=2592000; SameSite=Lax'
          + (location.protocol === 'https:' ? '; Secure' : '')
          + (/(^|\.)outreachos\.pro$/.test(location.hostname) ? '; Domain=outreachos.pro' : '');
      }
      sessionStorage.setItem('oos_attribution', JSON.stringify(now));
    }
  } catch (e) { /* хранилище закрыто: страница работает и без источника */ }

  /* ---------- Ткань: полотняное переплетение, у каждой нити свой оттенок ---------- */
  (function weave() {
    const threads = 90;
    const p = 4;
    const size = threads * p;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    let s = 7;
    const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const warp = Array.from({ length: threads }, rnd);
    const weft = Array.from({ length: threads }, rnd);
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const ix = Math.floor(x / p);
        const iy = Math.floor(y / p);
        const fx = (x % p + 0.5) / p - 0.5;
        const fy = (y % p + 0.5) / p - 0.5;
        const over = (ix + iy) % 2 === 0;
        const across = Math.cos((over ? fx : fy) * Math.PI);
        const along = Math.cos((over ? fy : fx) * Math.PI * 0.9);
        const tone = ((over ? warp[ix] : weft[iy]) - 0.5) * 0.42;
        const v = across * 0.62 + along * 0.38 - 0.72 + tone;
        const o = (y * size + x) * 4;
        img.data[o] = img.data[o + 1] = img.data[o + 2] = v > 0 ? 255 : 0;
        img.data[o + 3] = Math.round(Math.min(1, Math.abs(v)) * (v > 0 ? 74 : 60));
      }
    }
    ctx.putImageData(img, 0, 0);
    root.style.setProperty('--weave', `url(${canvas.toDataURL('image/png')})`);
    root.style.setProperty('--weave-size', `${size / 2}px`);
  })();

  /* ---------- Бирка: неоновый конверт-бот, глаза смотрят на курсор ---------- */
  const tag = document.getElementById('tag');
  if (!tag) return;
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const care = [
    '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    '<path d="M12 3c2 3.5 5 5.5 5 10a5 5 0 1 1-10 0c0-2.5 1.3-4.7 2.5-6.2.2 1.8 1.2 2.7 2.5 2.7 0-2.4-.5-4.3 0-6.5z"/>',
    '<path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z"/><path d="M4 4l16 16"/><path d="M20 4L4 20"/>',
    '<path d="M21 3L10 14"/><path d="M21 3l-6.5 18-3.5-7-7-3.5L21 3z"/>',
  ].map(icon).join('');
  const fray = [8, 16, 25, 36, 48, 60, 73, 86, 98, 112, 126, 139, 152, 166, 179, 191]
    .map((x, i) => `<line x1="${x}" y1="0" x2="${x + (i % 2 ? 1 : -1)}" y2="${i % 3 ? 5 : 4}"/>`).join('');
  tag.innerHTML = `
    <span class="back"></span>
    <span class="face cloth">
      <span class="patch"><canvas aria-hidden="true"></canvas></span>
      <span class="name">outreachOS</span>
      <span class="rule"></span>
      <span class="care" aria-hidden="true">${care}</span>
      <span class="rule"></span>
      <span class="phrase" aria-hidden="true">MADE FOR B2B</span>
    </span>
    <svg class="fray" viewBox="0 0 200 6" preserveAspectRatio="none" aria-hidden="true"><g stroke="#d8d6ce" stroke-width="1">${fray}</g></svg>`;

  const SIZE = 48;
  const canvas = tag.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const look = { x: 0, y: 0 };
  let pointer = null;
  let seen = true;
  const box = (x, y, w, h, r) => {
    const q = Math.min(r, w / 2, h / 2);
    ctx.moveTo(x + q, y);
    ctx.arcTo(x + w, y, x + w, y + h, q);
    ctx.arcTo(x + w, y + h, x, y + h, q);
    ctx.arcTo(x, y + h, x, y, q);
    ctx.arcTo(x, y, x + w, y, q);
    ctx.closePath();
  };
  function draw(ts) {
    const t = ts * 0.001;
    const c = SIZE / 2;
    const cy = c + (calm ? 0 : Math.sin(t * 2.1) * 0.9);
    const R = SIZE * 0.4;
    ctx.setTransform(canvas.width / SIZE, 0, 0, canvas.height / SIZE, 0, 0);
    ctx.fillStyle = '#0B0B0E';
    ctx.fillRect(0, 0, SIZE, SIZE);
    ctx.save();
    ctx.shadowColor = '#818CF8';
    ctx.shadowBlur = 5;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    box(c - R * 0.97, cy - R * 0.77, R * 1.94, R * 1.54, R * 0.32);
    ctx.stroke();
    ctx.lineWidth = 1.2;
    const blink = (t * 0.52) % 4.4 > 4.22 ? 0.14 : 1;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(c + side * R * 0.26 + look.x * R * 0.16 + Math.sin(t * 1.4) * R * 0.05, cy - R * 0.08 + look.y * R * 0.12 + Math.cos(t * 1.1) * R * 0.035);
      ctx.scale(1, blink);
      ctx.beginPath();
      box(-R * 0.1, -R * 0.22, R * 0.2, R * 0.44, R * 0.1);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }
  const fit = () => {
    canvas.width = canvas.height = Math.max(1, Math.round((canvas.clientWidth || SIZE) * Math.min(window.devicePixelRatio || 1, 2)));
    draw(performance.now());
  };
  fit();
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver((entries) => { seen = entries[entries.length - 1].isIntersecting; }).observe(canvas);
  if (calm) return;
  window.addEventListener('pointermove', (event) => { pointer = { x: event.clientX, y: event.clientY }; }, { passive: true });
  let last = 0;
  requestAnimationFrame(function tick(ts) {
    if (seen && ts - last >= 33) {
      last = ts;
      const at = canvas.getBoundingClientRect();
      const ax = pointer ? clamp((pointer.x - at.left - at.width / 2) / (window.innerWidth * 0.4), -1, 1) : 0;
      const ay = pointer ? clamp((pointer.y - at.top - at.height / 2) / (window.innerHeight * 0.4), -1, 1) : 0;
      look.x += (ax - look.x) * 0.22;
      look.y += (ay - look.y) * 0.22;
      draw(ts);
    }
    requestAnimationFrame(tick);
  });
})();
