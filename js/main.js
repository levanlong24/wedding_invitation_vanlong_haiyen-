/* =====================================================================
   LOGIC THIỆP CƯỚI — giao diện "Cổ điển · Hoàng gia"
   Thường không cần sửa file này. Nội dung chỉnh ở js/config.js.
   ===================================================================== */
(() => {
  'use strict';

  const C = window.WEDDING;

  // Link lễ thành hôn (thanh-hon/ chuyển sang ?le=thanh-hon): ghi đè thông tin bằng config.sides['thanh-hon']
  const SIDE = new URLSearchParams(location.search).get('le');
  if (SIDE && C.sides && C.sides[SIDE]) Object.assign(C, C.sides[SIDE]);
  document.documentElement.dataset.side = SIDE && C.sides && C.sides[SIDE] ? SIDE : 'tiec-cuoi';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const pad = (n) => String(n).padStart(2, '0');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  const CORNERS = ['tl', 'tr', 'bl', 'br'].map((c) => `<svg class="corner corner--${c}" aria-hidden="true"><use href="#corner" /></svg>`).join('');

  const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const parts = (iso) => {
    const [, y, m, d, h = '0', mi = '0'] = iso.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/);
    const p = { y: +y, m: +m, d: +d, h: +h, mi: +mi };
    p.weekday = WEEKDAYS[new Date(Date.UTC(p.y, p.m - 1, p.d)).getUTCDay()];
    p.time = `${pad(p.h)}:${pad(p.mi)}`;
    p.dots = `${pad(p.d)} · ${pad(p.m)} · ${p.y}`;
    p.short = `${pad(p.d)}.${pad(p.m)}.${p.y}`;
    return p;
  };
  const W = parts(C.date);
  Object.assign(C, {
    dateDots: W.dots, weekday: W.weekday, day: pad(W.d), monthText: `Tháng ${W.m}`,
    year: W.y, time: W.time, dateShort: W.short,
  });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------------------------------------------------------------
     1. Đổ dữ liệu từ config vào các thẻ có data-cfg
     --------------------------------------------------------------- */
  const get = (path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), C);
  $$('[data-cfg]').forEach((el) => {
    const v = get(el.dataset.cfg);
    if (v != null) el.textContent = v;
  });
  document.title = `${C.groom.short} & ${C.bride.short} · ${W.short}`;

  const sideSelect = $('#rsvpForm [name=side]');
  if (sideSelect && C.guestSide) [...sideSelect.options].forEach((o) => { o.defaultSelected = o.text === C.guestSide; });

  /* ---------------------------------------------------------------
     2. Tên khách mời từ link (?to=...)
     --------------------------------------------------------------- */
  const guest = (new URLSearchParams(location.search).get('to') || '').trim();
  if (guest) {
    $('#guestName').textContent = guest;
    const ig = $('#inviteGuest');
    $('strong', ig).textContent = guest;
    ig.hidden = false;
    const nameInput = $('#rsvpForm [name=name]');
    nameInput.defaultValue = guest.slice(0, 80);
    $('#nameHint').hidden = false;
    nameInput.addEventListener('focus', () => {
      if (nameInput.value === nameInput.defaultValue) setTimeout(() => nameInput.select(), 0);
    });
  }

  /* ---------------------------------------------------------------
     3. Hoạ tiết: cánh cổng Art Deco + huy hiệu
     --------------------------------------------------------------- */
  const NS = 'http://www.w3.org/2000/svg';
  const mk = (tag, attrs, cls) => {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    if (cls) el.setAttribute('class', cls);
    return el;
  };
  $$('.door-art').forEach((svg) => {
    // Khung viền, vòm trên, tia mặt trời toả ra, các thanh dọc, hình thoi — vẽ dần khi mở trang
    const add = (el, len, dl) => { el.style.setProperty('--len', len); el.style.setProperty('--dl', `${dl}s`); svg.append(el); };
    add(mk('rect', { x: 14, y: 14, width: 172, height: 572 }, 'draw'), 5000, 0);
    add(mk('rect', { x: 24, y: 24, width: 152, height: 552 }, 'draw thin'), 5000, 0.2);
    add(mk('path', { d: 'M40 300V140A60 60 0 0 1 160 140V300Z' }, 'draw'), 3000, 0.4);
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (Math.PI * i) / 12;
      add(mk('line', { x1: 100, y1: 300, x2: 100 + Math.cos(a) * 58, y2: 300 + Math.sin(a) * 150 }, 'draw thin'), 1200, 0.6 + i * 0.05);
    }
    [60, 80, 100, 120, 140].forEach((x, i) => add(mk('line', { x1: x, y1: 330, x2: x, y2: 560 }, 'draw thin'), 1200, 0.9 + i * 0.08));
    add(mk('path', { d: 'M100 400l24 40-24 40-24-40z' }, 'draw'), 800, 1.3);
    add(mk('path', { d: 'M40 320h120M40 576h120' }, 'draw'), 2000, 1.1);
  });
  const rays = $('.medallion__rays');
  for (let i = 0; i < 36; i++) {
    const a = (Math.PI * 2 * i) / 36;
    rays.append(mk('line', { x1: 60 + Math.cos(a) * 40, y1: 60 + Math.sin(a) * 40, x2: 60 + Math.cos(a) * (i % 3 ? 45 : 48), y2: 60 + Math.sin(a) * (i % 3 ? 45 : 48) }));
  }

  /* ---------------------------------------------------------------
     4. Chuyện tình + Album từ config
     --------------------------------------------------------------- */
  $('#storyList').innerHTML = (C.story || []).map((s, i) => `
    <li class="chapter">
      <div class="chapter__media"><div class="chapter__photo"><img src="${esc(s.img)}" alt="${esc(s.title)}" loading="lazy" /></div></div>
      <div class="chapter__body">
        <p class="chapter__num">${ROMAN[i] || i + 1}</p>
        <p class="label chapter__label">${esc(s.label)}</p>
        <h3 class="chapter__title">${esc(s.title)}</h3>
        <p class="chapter__text">${esc(s.text)}</p>
      </div>
    </li>`).join('');

  $('#gallery').innerHTML = (C.album || []).map((src, i) =>
    `<figure class="g" tabindex="0" role="button" aria-label="Xem ảnh ${i + 1}"><div class="g__img"><img src="${esc(src)}" alt="Ảnh cưới ${i + 1}" loading="lazy" /></div><span class="g__no">${ROMAN[i] || pad(i + 1)}</span></figure>`).join('');

  $$('#gallery img, .chapter img').forEach((img) => img.addEventListener('error', () => {
    const box = img.closest('.g, .chapter');
    if (box) box.hidden = true;
  }, { once: true }));

  /* ---------------------------------------------------------------
     5. Ảnh bìa: trình chiếu mờ dần trong khung cửa vòm
     --------------------------------------------------------------- */
  const hero = (() => {
    const box = $('#heroSlides');
    const list = (C.heroSlides || []).map((s) => (typeof s === 'string' ? { src: s } : s)).filter((s) => s && s.src);
    if (!list.length) return { start() {} };
    const interval = Math.max(4, C.heroInterval || 5) * 1000;
    box.style.setProperty('--kb', `${(interval + 2000) / 1000}s`);
    const slides = list.map((item, i) => {
      const el = document.createElement('div');
      el.className = `hero__slide${i === 0 ? ' is-active' : ''}`;
      const img = document.createElement('img');
      img.alt = i === 0 ? 'Ảnh cưới của cô dâu và chú rể' : '';
      img.decoding = 'async';
      if (item.position) img.style.objectPosition = item.position;
      el.append(img);
      box.append(el);
      return { el, img, load: () => { if (!img.src) img.src = item.src; } };
    });
    slides[0].load();
    if (slides[1]) slides[1].load();
    let cur = 0, timer = null;
    const next = () => {
      const n = (cur + 1) % slides.length;
      slides[(n + 1) % slides.length].load();
      slides[n].load();
      slides[cur].el.classList.remove('is-active');
      const img = slides[n].img;
      img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
      slides[n].el.classList.add('is-active');
      cur = n;
    };
    return { start() { if (slides.length > 1 && !timer) timer = setInterval(() => { if (!document.hidden) next(); }, interval); } };
  })();

  /* ---------------------------------------------------------------
     6. Mở cổng + nhạc nền
     --------------------------------------------------------------- */
  const opening = $('#opening');
  const audio = $('#bgm');
  const musicBtn = $('#musicBtn');
  if (C.music) audio.src = C.music;
  else musicBtn.hidden = true;
  audio.addEventListener('error', () => { musicBtn.hidden = true; });

  const musicLabel = $('.music__label', musicBtn);
  const setPlaying = (on) => {
    musicBtn.classList.toggle('is-playing', on);
    const text = on ? 'Tắt nhạc' : 'Bật nhạc';
    musicBtn.setAttribute('aria-label', text);
    musicLabel.textContent = text;
  };
  let hintTimer;
  const showMusicHint = (ms = 5000) => {
    musicBtn.classList.add('show-hint');
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => musicBtn.classList.remove('show-hint'), ms);
  };
  // Âm lượng: iPhone bỏ qua audio.volume nên dùng Web Audio (GainNode), kèm nhạc to dần
  const VOLUME = clamp(C.musicVolume ?? 0.3);
  const FADE_IN = Math.max(0, C.musicFadeIn ?? 5);
  let mixer = null;
  const setupMixer = () => {
    if (mixer !== null) return;
    mixer = false;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
      mixer = { ctx, gain };
    } catch { mixer = false; }
  };
  const fadeIn = () => {
    if (!mixer) { audio.volume = VOLUME; return; }
    mixer.ctx.resume();
    const g = mixer.gain.gain, now = mixer.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(VOLUME, now + FADE_IN);
  };
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && mixer && !audio.paused) mixer.ctx.resume();
  });
  const playMusic = () => {
    setupMixer();
    return audio.play().then(() => { fadeIn(); setPlaying(true); }).catch(() => setPlaying(false));
  };
  musicBtn.addEventListener('click', () => {
    if (audio.paused) playMusic();
    else { audio.pause(); setPlaying(false); }
  });

  let opened = false;
  $('#openBtn').addEventListener('click', () => {
    if (opened) return;
    opened = true;
    if (C.music) playMusic().then(() => { if (!audio.paused) setTimeout(showMusicHint, 3200); });
    const T = reduceMotion ? 0 : 1;
    opening.classList.add('is-opening');
    setTimeout(() => {
      document.body.classList.remove('is-locked');
      document.body.classList.add('is-opened');
      hero.start();
      dust.start();
    }, 1500 * T);
    setTimeout(() => opening.classList.add('is-gone'), 2500 * T);
    setTimeout(() => opening.remove(), 3900 * T);
  });

  /* ---------------------------------------------------------------
     7. Đếm ngược (ô hình thoi xoay khi đổi số)
     --------------------------------------------------------------- */
  const target = new Date(C.date).getTime();
  const cd = $('#countdown');
  const cdEl = Object.fromEntries($$('[data-cd]', cd).map((el) => [el.dataset.cd, el]));
  let cdTimer = null;
  const setCd = (el, v) => { if (el.textContent !== v) { el.textContent = v; el.classList.toggle('tick'); } };
  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      cd.innerHTML = '<p class="countdown__done">Chúng mình đã chính thức về chung một nhà ♡</p>';
      clearInterval(cdTimer);
      return false;
    }
    const s = Math.floor(diff / 1000);
    setCd(cdEl.d, pad(Math.floor(s / 86400)));
    setCd(cdEl.h, pad(Math.floor((s % 86400) / 3600)));
    setCd(cdEl.m, pad(Math.floor((s % 3600) / 60)));
    setCd(cdEl.s, pad(s % 60));
    return true;
  };
  if (tick()) cdTimer = setInterval(tick, 1000);

  /* ---------------------------------------------------------------
     8. Lịch tháng cưới
     --------------------------------------------------------------- */
  (() => {
    const marks = new Set(C.events.map((ev) => parts(ev.date)).filter((p) => p.y === W.y && p.m === W.m).map((p) => p.d));
    const offset = (new Date(Date.UTC(W.y, W.m - 1, 1)).getUTCDay() + 6) % 7; // tuần bắt đầu Thứ Hai
    const days = new Date(Date.UTC(W.y, W.m, 0)).getUTCDate();
    let html = `${CORNERS}<div class="cal__head"><span class="cal__month">Tháng ${W.m}</span><span class="cal__year">${W.y}</span></div><div class="cal__grid">`;
    html += ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => `<span class="cal__dow">${d}</span>`).join('');
    html += '<span></span>'.repeat(offset);
    for (let d = 1; d <= days; d++) {
      const isWedding = d === W.d;
      const isSun = (offset + d - 1) % 7 === 6;
      html += `<span class="cal__day${isWedding ? ' is-wedding' : ''}${isSun ? ' is-sun' : ''}${!isWedding && marks.has(d) ? ' is-mark' : ''}">${d}</span>`;
    }
    $('#calendar').innerHTML = `${html}</div>`;
  })();

  /* ---------------------------------------------------------------
     9. Thẻ sự kiện + bản đồ
     --------------------------------------------------------------- */
  const ICONS = {
    rings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><circle cx="9" cy="15" r="5.5"/><circle cx="15" cy="15" r="5.5"/><path d="m9.5 4.5 1-1.5h3l1 1.5L12 7.5z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/><path d="M12 17.5s-3-1.8-3-3.7c0-1 .8-1.8 1.7-1.8.6 0 1 .3 1.3.8.3-.5.7-.8 1.3-.8.9 0 1.7.8 1.7 1.8 0 1.9-3 3.7-3 3.7z"/></svg>',
    glass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M5 3h5l-.3 5a2.2 2.2 0 0 1-4.4 0z"/><path d="M7.5 10.2V20M5 20.5h5"/><path d="M14 3h5l-.3 5a2.2 2.2 0 0 1-4.4 0z"/><path d="M16.5 10.2V20M14 20.5h5"/></svg>',
  };
  const PIN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
  const CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>';
  const gcalDate = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const gcalLink = (ev) => {
    const start = new Date(ev.date);
    const end = new Date(start.getTime() + (ev.hours || 2) * 3600e3);
    const q = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${ev.title} · ${C.groom.short} & ${C.bride.short}`,
      dates: `${gcalDate(start)}/${gcalDate(end)}`,
      details: 'Trân trọng kính mời bạn đến chung vui cùng chúng mình!',
      location: [ev.place, ev.address].filter(Boolean).join(', '),
    });
    return `https://calendar.google.com/calendar/render?${q}`;
  };
  const mapQuery = (ev) => [ev.place, ev.address].filter(Boolean).join(', ');
  const mapLink = (ev) => ev.mapUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(ev))}`;
  const mainIdx = C.events.findIndex((e) => e.main);

  $('#eventList').innerHTML = C.events.map((ev, i) => {
    const p = parts(ev.date);
    const main = mainIdx === -1 ? i === C.events.length - 1 : i === mainIdx;
    return `
      <li class="ev-card rv${main ? ' ev-card--main' : ''}">
        <div class="ev-card__icon">${ICONS[ev.icon] || ICONS.rings}</div>
        <p class="ev-card__host">${esc(ev.host)}</p>
        <h3 class="ev-card__title">${esc(ev.title)}</h3>
        <p class="ev-card__time">${p.time}</p>
        <p class="ev-card__date">${p.weekday}, ${p.short}</p>
        <p class="ev-card__lunar">${esc(ev.lunar || C.lunar)}</p>
        <hr />
        ${ev.room ? `<p class="ev-card__place">${esc(ev.room)}</p>` : ''}
        <p class="ev-card__place">${esc(ev.place)}</p>
        ${ev.address ? `<p class="ev-card__addr">${esc(ev.address)}</p>` : ''}
        <div class="ev-card__actions">
          ${ev.directions === false ? '' : `<a class="btn btn--line btn--sm" href="${esc(mapLink(ev))}" target="_blank" rel="noopener">${PIN}Chỉ đường</a>`}
          <a class="btn btn--line btn--sm" href="${esc(gcalLink(ev))}" target="_blank" rel="noopener">${CAL}Lưu lịch</a>
        </div>
      </li>`;
  }).join('');
  $$('#eventList .ev-card').forEach((t, i) => { t.style.transitionDelay = `${i * 0.15}s`; });

  const mapEvent = C.events.find((e) => e.showMap) || C.events[mainIdx] || C.events[C.events.length - 1];
  $('#mapFrame').src = `https://www.google.com/maps?q=${encodeURIComponent(mapEvent.mapCoords || mapQuery(mapEvent))}&z=16&output=embed`;

  if (C.dressCode && C.dressCode.length) $('#swatches').innerHTML = C.dressCode.map((c) => `<i style="background:${esc(c)}" title="${esc(c)}"></i>`).join('');
  else $('#dresscode').hidden = true;

  /* ---------------------------------------------------------------
     10. Mừng cưới: mã QR chuẩn VietQR (Napas) tự tạo từ số tài khoản
     --------------------------------------------------------------- */
  const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
  const crc16 = (str) => { // CRC-16/CCITT-FALSE theo chuẩn EMVCo
    let crc = 0xFFFF;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
    }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  };
  const vietQR = (bin, account, note) => {
    const mai = tlv('00', 'A000000727') + tlv('01', tlv('00', bin) + tlv('01', account)) + tlv('02', 'QRIBFTTA');
    let s = tlv('00', '01') + tlv('01', '11') + tlv('38', mai) + tlv('53', '704') + tlv('58', 'VN');
    if (note) s += tlv('62', tlv('08', note.slice(0, 50)));
    s += '6304';
    return s + crc16(s);
  };
  // Tải thư viện vẽ QR (dự phòng nhiều nguồn nếu nguồn đầu lỗi)
  const QR_LIBS = [
    'https://unpkg.com/qrcode-generator@1.4.4/qrcode.js',
    'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js',
  ];
  const ensureQRLib = () => new Promise((resolve) => {
    if (window.qrcode) return resolve(true);
    const tryNext = (i) => {
      if (i >= QR_LIBS.length) return resolve(false);
      const s = document.createElement('script');
      s.src = QR_LIBS[i];
      s.onload = () => resolve(!!window.qrcode);
      s.onerror = () => tryNext(i + 1);
      document.head.append(s);
    };
    tryNext(0);
  });

  const accounts = [
    { key: 'groom', who: 'Mừng cưới chú rể', role: 'chú rể' },
    { key: 'bride', who: 'Mừng cưới cô dâu', role: 'cô dâu' },
  ].map((a) => ({ ...a, ...(C.bank && C.bank[a.key]) })).filter((a) => a.number || a.qr);
  // Link nhà gái hiện QR cô dâu trước, link nhà trai hiện QR chú rể trước
  if (C.gift === 'bride') accounts.reverse();

  const giftGrid = $('#giftGrid');
  giftGrid.innerHTML = accounts.map((a, i) => `
    <article class="qr-card rv" data-rv="zoom" style="transition-delay:${i * 0.15}s">
      ${CORNERS}
      <div class="qr-card__inner" id="qrInner${i}" inert>
        <p class="label">${esc(a.who)}</p>
        <p class="qr-card__who" data-name>${esc(a.key === 'groom' ? C.groom.full : C.bride.full)}</p>
        <div class="qr-card__qr" data-qr="${i}"><span class="qr-card__scan"></span></div>
        <p class="qr-card__bank">${esc(a.bank)}</p>
        <p class="qr-card__owner">${esc(a.owner)}</p>
        <div class="qr-card__actions"><a class="btn btn--line btn--sm" data-save="${i}" hidden>Lưu ảnh QR</a></div>
      </div>
      <button class="qr-cover" type="button" aria-expanded="false" aria-controls="qrInner${i}">
        <span class="qr-cover__door qr-cover__door--l" aria-hidden="true"></span>
        <span class="qr-cover__door qr-cover__door--r" aria-hidden="true"></span>
        <span class="qr-cover__face">
          <span class="qr-cover__seal" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="9" width="17" height="11.5"/><path d="M2.5 9h19V6.5h-19zM12 6.5v14"/><path d="M12 6.5S10.6 2.8 8.3 3.1C6.4 3.4 6.8 6.5 12 6.5zM12 6.5s1.4-3.7 3.7-3.4c1.9.3 1.5 3.4-3.7 3.4z"/></svg></span>
          <span class="qr-cover__small">Tặng quà cho</span>
          <span class="qr-cover__role">${esc(a.role)}</span>
          <span class="qr-cover__tap">Chạm để mở</span>
        </span>
      </button>
    </article>`).join('');

  // Bấm "Tặng quà cho ..." → hai cánh cửa nhỏ mở ra, mã QR hiện dần
  $$('.qr-cover', giftGrid).forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.qr-card');
      if (card.classList.contains('is-open')) return;
      card.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      $('.qr-card__inner', card).inert = false;
      setTimeout(() => card.classList.add('is-done'), reduceMotion ? 0 : 1700);
    });
  });

  const fileName = (a) => `QR-mung-cuoi-${a.key === 'groom' ? C.groom.short : C.bride.short}`.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/\s+/g, '-');
  const showQR = (i, src, a) => {
    const box = $(`[data-qr="${i}"]`, giftGrid);
    const img = new Image();
    img.alt = `Mã QR ${a.who}`;
    img.src = src;
    box.prepend(img);
    const save = $(`[data-save="${i}"]`, giftGrid);
    save.href = src;
    save.download = `${fileName(a)}.${src.startsWith('data:image/gif') ? 'gif' : (src.split('.').pop() || 'png')}`;
    save.hidden = false;
  };
  ensureQRLib().then((ok) => {
    accounts.forEach((a, i) => {
      if (a.qr) return showQR(i, a.qr, a); // ảnh QR riêng từ app ngân hàng
      if (ok && a.bin && a.number) {
        const q = window.qrcode(0, 'M');
        q.addData(vietQR(String(a.bin), String(a.number), C.giftNote || ''));
        q.make();
        return showQR(i, q.createDataURL(10, 2), a);
      }
      // Không tải được thư viện QR → hiện số tài khoản để khách vẫn chuyển được
      $(`[data-qr="${i}"]`, giftGrid).outerHTML = `<p class="qr-card__fallback">Số tài khoản<br /><b>${esc(a.number)}</b></p>`;
    });
  });

  /* ---------------------------------------------------------------
     11. Hiệu ứng xuất hiện khi cuộn
     --------------------------------------------------------------- */
  $$('[data-split]').forEach((el) => {
    el.innerHTML = el.textContent.trim().split(/\s+/).map((w, i) => `<span class="w" style="--i:${i}">${esc(w)}</span>`).join(' ');
  });
  $$('#gallery .g').forEach((g, i) => { g.style.transitionDelay = `${(i % 3) * 0.12}s`; });
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
      setTimeout(() => { e.target.style.transitionDelay = ''; }, 1800);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  $$('.rv, .g, .chapter, [data-split], .calendar').forEach((el) => io.observe(el));

  /* ---------------------------------------------------------------
     12. Cuộn trang: thanh tiến trình, đường chuyện tình, parallax, menu
     --------------------------------------------------------------- */
  const progress = $('#progress');
  const storyLine = $('#storyLine');
  const storyWrap = $('.story__wrap');
  const heroEl = $('#home');
  const heroArch = $('#heroArch');
  const plx = $$('[data-parallax]');
  const nav = $('#nav');
  const toTop = $('#toTop');
  let ticking = false;
  const onScroll = () => {
    const vh = innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    progress.style.setProperty('--p', String(clamp(scrollY / Math.max(1, max))));
    const sr = storyWrap.getBoundingClientRect();
    storyLine.style.setProperty('--p', String(clamp((vh * 0.6 - sr.top) / sr.height)));
    if (!reduceMotion) {
      const hp = clamp(scrollY / vh);
      heroArch.style.transform = `translateY(${hp * 60}px) scale(${1 - hp * 0.06})`;
      plx.forEach((img) => {
        const r = img.closest('picture').parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        const pr = (r.top + r.height / 2 - vh / 2) / (vh + r.height);
        img.style.transform = `translate3d(0, ${(pr * -16).toFixed(2)}%, 0) scale(1.05)`;
      });
    }
    const past = heroEl.getBoundingClientRect().bottom < vh * 0.4;
    nav.classList.toggle('is-show', past);
    toTop.classList.toggle('is-show', past);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

  const navList = $('.nav__links');
  const links = $$('a', navList);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => {
        const active = a.getAttribute('href') === `#${e.target.id}`;
        a.classList.toggle('is-active', active);
        if (active) navList.scrollTo({ left: a.offsetLeft - navList.clientWidth / 2 + a.clientWidth / 2, behavior: 'smooth' });
      });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach((a) => { const s = $(a.getAttribute('href')); if (s) spy.observe(s); });

  /* ---------------------------------------------------------------
     13. Xem ảnh album phóng to
     --------------------------------------------------------------- */
  const gItems = $$('#gallery .g');
  const lb = $('#lightbox');
  const lbImg = $('#lbImg');
  const lbCount = $('#lbCount');
  let lbList = [];
  let lbIndex = 0;
  const lbShow = (i) => {
    lbIndex = (i + lbList.length) % lbList.length;
    const img = $('img', lbList[lbIndex]);
    lbImg.src = img.currentSrc || img.src;
    lbImg.alt = img.alt;
    lbCount.textContent = `${ROMAN[lbIndex] || lbIndex + 1} / ${ROMAN[lbList.length - 1] || lbList.length}`;
  };
  const lbOpen = (fig) => {
    lbList = gItems.filter((g) => !g.hidden);
    const i = lbList.indexOf(fig);
    if (i < 0) return;
    lbShow(i);
    lb.classList.add('is-open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-locked');
  };
  const lbClose = () => {
    lb.classList.remove('is-open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-locked');
  };
  gItems.forEach((g) => {
    g.addEventListener('click', () => lbOpen(g));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lbOpen(g); } });
  });
  $('#lbClose').addEventListener('click', lbClose);
  $('#lbPrev').addEventListener('click', () => lbShow(lbIndex - 1));
  $('#lbNext').addEventListener('click', () => lbShow(lbIndex + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lbClose(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('is-open')) return;
    if (e.key === 'Escape') lbClose();
    if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
    if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
  });
  let touchX = null;
  lb.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------------------------------------------------------------
     14. Toast + xác nhận tham dự + sổ lưu bút
     --------------------------------------------------------------- */
  const toastEl = $('#toast');
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 3000);
  };

  const STORE_KEY = 'wedding-wishes';
  const readLocal = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch { return []; } };
  const saveLocal = (wish) => { try { localStorage.setItem(STORE_KEY, JSON.stringify([wish, ...readLocal()].slice(0, 50))); } catch { /* bỏ qua */ } };
  const wishList = $('#wishList');
  const wishCount = $('#wishCount');
  let wishes = [];
  const fmtTime = (t) => { const d = new Date(t); return Number.isNaN(d.getTime()) ? '' : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`; };
  const renderWishes = () => {
    wishList.textContent = '';
    if (!wishes.length) {
      wishList.innerHTML = '<li class="wishes__empty">Hãy là người đầu tiên gửi lời chúc<br />tới cô dâu chú rể nhé ♡</li>';
      wishCount.textContent = '';
      return;
    }
    wishCount.textContent = `${wishes.length} lời chúc`;
    wishes.forEach((w) => {
      const li = document.createElement('li');
      li.className = 'wish';
      li.innerHTML = '<div class="wish__head"><span class="wish__avatar"><b></b></span><span class="wish__name"></span><time class="wish__time"></time></div><p class="wish__text"></p>';
      $('.wish__avatar b', li).textContent = (w.name || '?').trim().charAt(0).toUpperCase();
      $('.wish__name', li).textContent = w.name;
      $('.wish__time', li).textContent = fmtTime(w.time);
      $('.wish__text', li).textContent = w.wish;
      wishList.append(li);
    });
  };
  (async () => {
    wishes = readLocal();
    if (C.rsvpEndpoint) {
      try {
        const remote = await (await fetch(C.rsvpEndpoint)).json();
        if (Array.isArray(remote)) wishes = remote;
      } catch { /* dùng dữ liệu tạm trên máy */ }
    }
    renderWishes();
  })();

  const form = $('#rsvpForm');
  const guestsSelect = $('[name=guests]', form);
  $$('[name=attend]', form).forEach((r) => r.addEventListener('change', () => {
    guestsSelect.disabled = $('[name=attend]:checked', form).value !== 'Có';
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    data.name = (data.name || '').trim();
    data.wish = (data.wish || '').trim();
    if (!data.name) { toast('Bạn vui lòng nhập họ tên nhé'); $('[name=name]', form).focus(); return; }
    const btn = $('[type=submit]', form);
    const label = $('span', btn);
    const old = label.textContent;
    btn.disabled = true;
    label.textContent = 'Đang gửi...';
    try {
      // no-cors: Google Apps Script vẫn nhận dữ liệu, chỉ là không đọc được phản hồi
      if (C.rsvpEndpoint) await fetch(C.rsvpEndpoint, { method: 'POST', mode: 'no-cors', body: new URLSearchParams(data) });
      if (data.wish) {
        const wish = { name: data.name, wish: data.wish, time: new Date().toISOString() };
        saveLocal(wish);
        wishes = [wish, ...wishes];
        renderWishes();
        wishList.scrollTop = 0;
      }
      form.reset();
      guestsSelect.disabled = false;
      toast(data.attend === 'Có' ? 'Cảm ơn bạn! Hẹn gặp bạn trong ngày vui nhé ♡' : 'Cảm ơn lời chúc của bạn rất nhiều ♡');
    } catch {
      toast('Gửi chưa thành công, bạn thử lại giúp mình nhé!');
    } finally {
      btn.disabled = false;
      label.textContent = old;
    }
  });

  /* ---------------------------------------------------------------
     15. Bụi vàng lơ lửng trong nắng (rất nhẹ)
     --------------------------------------------------------------- */
  const cv = $('#dust');
  const ctx = cv.getContext('2d');
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let cw = 0, ch = 0;
  const resize = () => { cw = cv.width = innerWidth * dpr; ch = cv.height = innerHeight * dpr; };
  resize();
  addEventListener('resize', resize);
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 48;
  (() => {
    const s = sprite.getContext('2d');
    const g = s.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, 'rgba(255,240,205,1)');
    g.addColorStop(0.25, 'rgba(220,196,142,.75)');
    g.addColorStop(1, 'rgba(184,151,90,0)');
    s.fillStyle = g;
    s.fillRect(0, 0, 48, 48);
  })();
  const motes = [];
  const make = (anywhere) => ({
    x: Math.random() * cw, y: anywhere ? Math.random() * ch : ch + 10 * dpr,
    r: (2 + Math.random() * 5) * dpr, vy: -(0.08 + Math.random() * 0.25) * dpr, vx: (Math.random() - 0.5) * 0.15 * dpr,
    tw: Math.random() * 6.28, ts: 0.008 + Math.random() * 0.02,
  });
  let raf = 0, running = false;
  const loop = () => {
    ctx.clearRect(0, 0, cw, ch);
    motes.forEach((p, i) => {
      p.x += p.vx + Math.sin(p.tw) * 0.1 * dpr; p.y += p.vy; p.tw += p.ts;
      if (p.y < -10 * dpr) motes[i] = make(false);
      ctx.globalAlpha = 0.15 + 0.45 * (0.5 + 0.5 * Math.sin(p.tw));
      ctx.drawImage(sprite, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    });
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(loop);
  };
  const dust = {
    start() {
      if (running || C.petals === false || reduceMotion) return;
      for (let i = 0; i < (innerWidth < 700 ? 18 : 32); i++) motes.push(make(true));
      running = true;
      loop();
    },
  };
  document.addEventListener('visibilitychange', () => {
    if (!running) return;
    cancelAnimationFrame(raf);
    if (!document.hidden) loop();
  });
})();
