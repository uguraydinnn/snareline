// Snareline site: language, attract screen, the demo inside the cabinet, coin slot.
(() => {
  'use strict';
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KEY = 'snareline.site.lang';

  /* ---------- language: the radio switch works on its own (CSS); JS adds memory and the browser default ---------- */
  const trBox = document.getElementById('lang-tr'), enBox = document.getElementById('lang-en');
  const cur = () => (trBox && trBox.checked ? 'tr' : 'en');
  const apply = () => {
    const l = cur();
    root.lang = l;
    if (!root.dataset.titleEn) root.dataset.titleEn = document.title;
    document.title = l === 'tr' && root.dataset.titleTr ? root.dataset.titleTr : root.dataset.titleEn;
    for (const el of document.querySelectorAll('[data-ph-en]')) el.placeholder = el.dataset['ph' + (l === 'tr' ? 'Tr' : 'En')];
    for (const el of document.querySelectorAll('[data-alt-en]')) el.alt = el.dataset[l === 'tr' ? 'altTr' : 'altEn'];
    for (const el of document.querySelectorAll('[data-role-en]')) el.setAttribute('aria-roledescription', el.dataset[l === 'tr' ? 'roleTr' : 'roleEn']);
    for (const el of document.querySelectorAll('[data-aria-en]')) el.setAttribute('aria-label', el.dataset[l === 'tr' ? 'ariaTr' : 'ariaEn']);
    const fr = document.querySelector('[data-game] iframe'); if (fr) fr.title = l === 'tr' ? 'Snareline demosu' : 'Snareline demo';
    document.dispatchEvent(new Event('snareline:lang'));
  };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* private mode */ }
  const want = saved || ((navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en');
  if (trBox && enBox) { (want === 'tr' ? trBox : enBox).checked = true; }
  apply();
  for (const box of [trBox, enBox]) box?.addEventListener('change', () => {
    apply();
    try { localStorage.setItem(KEY, cur()); } catch { /* ignore */ }
  });

  /* ---------- marquee ignition (once) ---------- */
  if (!calm && document.querySelector('.logo')) {
    document.body.classList.add('is-booting');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      document.body.classList.remove('is-booting');
      document.body.classList.add('is-lit');
    }));
  }

  /* ---------- attract screen ---------- */
  const attract = document.querySelector('[data-attract]');
  const screen = document.querySelector('[data-screen]');
  if (attract && screen) {
    const slides = [...attract.querySelectorAll('.slide')];
    const dots = document.querySelector('[data-dots]');
    const setPlaying = (on) => dots.classList.toggle('is-off', on);
    let i = 0, timer = 0, paused = false;
    const dotBtns = [];
    // pictures of later slides wait in data-src until the slide before them shows
    const arm = (s) => {
      const im = s?.querySelector('img');
      if (!im) return;
      if (im.dataset.srcset) { im.srcset = im.dataset.srcset; delete im.dataset.srcset; }
      if (im.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; }
      im.loading = 'eager';
    };
    const hide = (s, off) => { s.toggleAttribute('inert', off); if (off) s.setAttribute('aria-hidden', 'true'); else s.removeAttribute('aria-hidden'); };
    slides.forEach((s, n) => hide(s, n !== 0));
    const show = (n) => {
      hide(slides[i], true);
      slides[i].classList.remove('is-on');
      dotBtns[i]?.removeAttribute('aria-current');
      i = (n + slides.length) % slides.length;
      slides[i].classList.add('is-on');
      hide(slides[i], false);
      arm(slides[i]);                          // a slide picked directly by its dot
      arm(slides[(i + 1) % slides.length]);   // fetch the next picture one slide ahead
      dotBtns[i]?.setAttribute('aria-current', 'true');
      root.style.setProperty('--glow', slides[i].dataset.glow);
    };
    // each dot names what it shows, in the current language
    const capOf = (s) => { const c = [...s.querySelectorAll('figcaption [lang]')].find((x) => x.lang === cur()); return c ? c.textContent : ''; };
    const nameDots = () => slides.forEach((s, n) => {
      dotBtns[n]?.setAttribute('aria-label', (n + 1) + ' / ' + slides.length + ': ' + capOf(s));
      s.setAttribute('aria-label', (n + 1) + ' / ' + slides.length);
    });
    document.addEventListener('snareline:lang', nameDots);
    slides.forEach((s, n) => {
      const b = document.createElement('button');
      b.type = 'button';
      if (n === 0) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', () => { show(n); restart(); });
      dotBtns.push(b);
      dots.append(b);
    });
    // a visible pause control: auto-advance runs longer than five seconds (WCAG 2.2.2)
    let held = false;
    if (!calm) {
      const pause = document.createElement('button');
      pause.type = 'button';
      pause.className = 'pause';
      pause.setAttribute('aria-pressed', 'false');
      pause.innerHTML = '<svg class="i-pause" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z"/></svg><svg class="i-play" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.2v11.6L13.5 8z"/></svg>';
      const label = () => pause.setAttribute('aria-label', cur() === 'tr' ? 'Görselleri duraklat' : 'Pause screenshots');   // aria-pressed carries the state
      label();
      pause.addEventListener('click', () => { held = !held; pause.setAttribute('aria-pressed', String(held)); attract.setAttribute('aria-live', held ? 'polite' : 'off'); label(); });
      for (const box of [trBox, enBox]) box?.addEventListener('change', label);
      dots.prepend(pause);   // the pause control comes first in the tab order
    }
    const tick = () => { if (!paused && !held && !document.hidden) show(i + 1); };
    const restart = () => { clearInterval(timer); if (!calm) timer = setInterval(tick, 5200); };
    for (const el of [screen, dots]) {
      el.addEventListener('pointerenter', () => { paused = true; });
      el.addEventListener('pointerleave', () => { paused = false; });
      el.addEventListener('focusin', () => { paused = true; });
      el.addEventListener('focusout', () => { paused = false; });
    }
    root.style.setProperty('--glow', slides[0].dataset.glow);
    arm(slides[1]);
    nameDots();
    restart();

    /* ---------- the demo, inside the screen ---------- */
    const game = screen.querySelector('[data-game]');
    const bar = document.querySelector('[data-game-bar]');
    const inCabinet = () => matchMedia('(min-width: 761px) and (hover: hover)').matches;
    let frame = null;
    const powerOn = () => {
      if (calm) return;
      screen.classList.remove('is-powering');
      void screen.offsetWidth;
      screen.classList.add('is-powering');
      setTimeout(() => screen.classList.remove('is-powering'), 700);
    };
    // the demo shares this site's storage: hand it the language the visitor picked here
    const passLang = () => { try { localStorage.setItem('kapan.lang', cur()); } catch { /* private mode */ } };
    const start = () => {
      passLang();
      if (!inCabinet()) { location.href = 'play/'; return; }
      if (!frame) {
        frame = document.createElement('iframe');
        frame.src = 'play/index.html';
        frame.title = cur() === 'tr' ? 'Snareline demosu' : 'Snareline demo';
        frame.allow = 'fullscreen; autoplay';
        frame.setAttribute('allowfullscreen', '');
        game.prepend(frame);
      }
      clearInterval(timer);
      game.hidden = false;
      bar.hidden = false;
      screen.classList.add('is-playing');
      setPlaying(true);
      powerOn();
      screen.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
      frame.addEventListener('load', () => frame.focus(), { once: true });
      setTimeout(() => frame && frame.focus(), 400);
    };
    const exit = () => {
      if (document.fullscreenElement) document.exitFullscreen?.();
      frame?.remove(); frame = null;
      game.hidden = true;
      bar.hidden = true;
      screen.classList.remove('is-playing');
      setPlaying(false);
      powerOn();
      restart();
      screen.querySelector('[data-start]')?.focus();
    };
    screen.querySelector('[data-start]')?.addEventListener('click', start);
    bar.querySelector('[data-exit]')?.addEventListener('click', exit);
    bar.querySelector('[data-full]')?.addEventListener('click', () => {
      const el = game;
      (el.requestFullscreen || el.webkitRequestFullscreen)?.call(el);
      setTimeout(() => frame?.focus(), 200);
    });
    for (const a of document.querySelectorAll('[data-play]')) {
      a.addEventListener('click', (e) => {
        passLang();
        if (!inCabinet()) return;          // phones and tablets open the game full screen
        e.preventDefault();
        start();
      });
    }
  }

  /* ---------- pictures never stay blank: some embedded browser panes never fire native lazy loading.
     An observer with a wide margin fetches each picture shortly before it is reached, in every browser. ---------- */
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver((list) => {
      for (const e of list) if (e.isIntersecting) { e.target.loading = 'eager'; near.unobserve(e.target); }
    }, { rootMargin: '900px 0px' });
    document.querySelectorAll('img[loading="lazy"]').forEach((im) => { if (!im.closest('.slide') && !im.closest('.sel-panel')) near.observe(im); });
  }

  /* ---------- sector screen: load every sector picture once the section comes near, so a tab never opens on a blank ---------- */
  const secs = document.querySelector('.sectors');
  secs?.querySelectorAll('.selector > input').forEach((r) => r.addEventListener('change', () => {
    const im = secs.querySelector('.sel-panel[data-s="' + r.id.slice(4) + '"] img'); if (im) im.loading = 'eager';
  }));
  if (secs && 'IntersectionObserver' in window) {
    const warm = new IntersectionObserver((list) => {
      if (list.some((e) => e.isIntersecting)) { secs.querySelectorAll('.sel-panel img').forEach((im) => { im.loading = 'eager'; }); warm.disconnect(); }
    }, { rootMargin: '600px 0px' });
    warm.observe(secs);
  }

  /* ---------- reveals: content stays visible unless JS and motion are on ---------- */
  if (!calm && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('.story, .how, .build, .sectors, .bosses-head, .filmstrip figure, .play-on, .comfort, .door');
    if (targets.length) {
      root.classList.add('js-reveal');
      document.querySelectorAll('.filmstrip figure').forEach((f, n) => { f.style.transitionDelay = (n * 40) + 'ms'; });
      targets.forEach((t) => t.classList.add('reveal'));
      const io = new IntersectionObserver((list) => {
        for (const e of list) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      }, { rootMargin: '0px 0px -12% 0px' });
      targets.forEach((t) => io.observe(t));
      // never leave content hidden when it is reached another way: a link, keyboard focus, find, or print
      const showAll = () => targets.forEach((t) => t.classList.add('is-in'));
      addEventListener('hashchange', showAll);
      addEventListener('beforeprint', showAll);
      document.addEventListener('focusin', (e) => e.target.closest?.('.reveal')?.classList.add('is-in'));
      if (location.hash) showAll();
    }
  }

  /* ---------- coin slot: no list service yet, so it opens a ready email ---------- */
  const coin = document.querySelector('[data-coin]');
  if (coin) {
    // without scripts the form would only put the address in the URL, so it stays hidden until now
    for (const el of document.querySelectorAll('[data-js-only]')) el.hidden = false;
    const input = coin.querySelector('input');
    const msg = document.querySelector('[data-coin-msg]');   // polite status: success
    const err = document.querySelector('[data-coin-err]');   // alert: errors
    const tr = () => cur() === 'tr';
    const ok = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    const badText = (v) => !v ? (tr() ? 'Önce e-posta adresini yaz.' : 'Type your email address first.')
      : (tr() ? 'Bu bir e-posta adresine benzemiyor. Örneğin: sen@posta.com' : 'That doesn\'t look like an email address. Try: you@mail.com');
    const showError = (v) => { input.setAttribute('aria-invalid', 'true'); msg.textContent = ''; err.textContent = badText(v); };
    const clearError = () => { input.removeAttribute('aria-invalid'); err.textContent = ''; };
    coin.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      if (!ok(v)) { showError(v); input.focus(); return; }
      clearError();
      coin.classList.remove('is-dropping'); void coin.offsetWidth; coin.classList.add('is-dropping');
      const subject = tr() ? 'Snareline iOS: çıkınca haber ver' : 'Snareline iOS: notify me';
      const body = (tr() ? 'Snareline App Store\'a çıktığında bu adrese haber verin: ' : 'Please let me know at this address when Snareline is on the App Store: ') + v;
      msg.textContent = tr() ? 'Mail uygulaman açılıyor, göndere basman yeterli. Hiçbir şey açılmadıysa şu adrese yaz: ' : 'Your mail app is opening; just press send. Nothing opened? Write to ';
      const mail = document.createElement('a');
      mail.href = 'mailto:uuraydin87@gmail.com?subject=' + encodeURIComponent(subject);
      mail.textContent = 'uuraydin87@gmail.com';
      msg.append(mail, '.');
      location.href = 'mailto:uuraydin87@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
    // a quick check when leaving the field, only once something has been typed
    input.addEventListener('blur', () => { const v = input.value.trim(); if (v && !ok(v)) showError(v); });
    input.addEventListener('input', () => { if (input.getAttribute('aria-invalid')) clearError(); });
  }
})();
