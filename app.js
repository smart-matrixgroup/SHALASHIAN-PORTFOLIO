/* Shalashian Deo — Matrix Group */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const isMobile = () => innerWidth <= 860;
  $('#year').textContent = new Date().getFullYear();

  /* every "Let's talk" / WhatsApp control opens a chat with a ready message */
  const WA = 'https://wa.me/94762100777?text=' + encodeURIComponent('Hello Mr. Shalashian, I visited your website and would like to discuss my business requirements.');
  $$('[data-wa]').forEach(a => a.setAttribute('href', WA));

  /* ---------- social media ----------
     Paste each profile link between the quotes when ready. Empty = icon shows, click does nothing. */
  const SOCIAL = [
    { key: 'facebook',  label: 'Facebook',  url: '' },
    { key: 'instagram', label: 'Instagram', url: '' },
    { key: 'tiktok',    label: 'TikTok',    url: '' },
    { key: 'linkedin',  label: 'LinkedIn',  url: '' },
    { key: 'youtube',   label: 'YouTube',   url: '' },
    { key: 'x',         label: 'X',         url: '' },
  ];
  $$('[data-social]').forEach(box => {
    const names = box.hasAttribute('data-names');
    box.innerHTML = SOCIAL.map(s => `<a class="soc soc--${s.key}" href="${s.url || '#'}" ${s.url ? 'target="_blank" rel="noopener"' : 'data-soon aria-disabled="true"'} aria-label="${s.label}" data-tip="${s.url ? s.label : s.label + ' · soon'}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#s-${s.key}"/></svg>${names ? `<span>${s.label}</span>` : ''}</a>`).join('');
  });
  document.addEventListener('click', e => { if (e.target.closest('[data-soon]')) e.preventDefault(); });

  /* ---------- service tabs ---------- */
  const tabs = $$('.tab'), pill = $('.tabs__pill');
  const movePill = t => { pill.style.left = t.offsetLeft + 'px'; pill.style.width = t.offsetWidth + 'px'; };
  tabs.forEach(t => t.addEventListener('click', () => {
    tabs.forEach(x => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t); });
    movePill(t);
    t.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    $$('.panel').forEach(p => {
      const on = p.dataset.panel === t.dataset.tabBtn;
      p.hidden = !on; p.classList.toggle('is-active', on);
      if (on && window.gsap && !reduce) gsap.from($$('.svc', p), { y: 20, opacity: 0, duration: .6, stagger: .025, ease: 'expo.out' });
    });
  }));
  const syncPill = () => movePill($('.tab.is-active'));
  addEventListener('resize', syncPill); document.fonts?.ready.then(syncPill); syncPill();

  /* ---------- active section → mobile tab bar + desktop nav ---------- */
  const tabLinks = $$('.tabbar [data-go]'), navLinks = $$('.nav__links a');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const key = e.target.dataset.tab;
      tabLinks.forEach(a => a.classList.toggle('is-active', a.dataset.go === key));
      navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('[data-tab]').forEach(s => io.observe(s));
  const appbar = $('#appbar');
  addEventListener('scroll', () => appbar.classList.toggle('is-scrolled', scrollY > 8), { passive: true });

  if (!window.gsap || !window.ScrollTrigger) {
    $('#loader')?.remove(); document.body.classList.remove('is-loading');
    $$('[data-count]').forEach(el => el.textContent = el.dataset.count);
    return;
  }
  document.documentElement.classList.add('js');
  gsap.registerPlugin(ScrollTrigger);

  $$('[data-words]').forEach(el => { el.innerHTML = el.textContent.trim().split(/\s+/).map(w => `<span class="w">${w}</span>`).join(' '); });

  /* smooth scroll on desktop only — phones keep native momentum */
  let lenis = null;
  if (!reduce && fine && window.Lenis) {
    lenis = new Lenis({ lerp: .085 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  window.__lenis = lenis;
  $$('a[href^="#"]:not([data-wa])').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const target = id === '#home' ? 0 : $(id); if (target === null) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.4, offset: -10 });
    else if (target === 0) scrollTo({ top: 0, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: 'smooth' });
  }));

  /* ---------- preloader ---------- */
  const bar = $('#loaderBar'), num = $('#loaderNum'), st = { p: 0 };
  let ready = false;
  Promise.race([
    Promise.all([document.fonts?.ready, $('.arch__person').decode?.().catch(() => {})]),
    new Promise(r => setTimeout(r, 2000))
  ]).then(() => ready = true);
  const paint = () => { bar.style.width = st.p + '%'; num.textContent = String(Math.round(st.p)).padStart(2, '0'); };
  gsap.to(st, { p: 90, duration: 1.2, ease: 'power2.out', onUpdate: paint, onComplete: function wait() { ready ? done() : setTimeout(wait, 60); } });
  function done() {
    gsap.to(st, { p: 100, duration: .3, onUpdate: paint, onComplete: () => {
      gsap.timeline({ onComplete: () => $('#loader').remove() })
        .to('.loader__inner', { opacity: 0, y: -20, duration: .45, ease: 'power2.in' })
        .to('.loader__panel--l', { xPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '-=.1')
        .to('.loader__panel--r', { xPercent: 100, duration: 1.1, ease: 'expo.inOut' }, '<');
      setTimeout(() => { document.body.classList.remove('is-loading'); lenis?.start(); intro(); }, 600);
    } });
  }

  function intro() {
    window.__introPlayed = true; window.dispatchEvent(new Event('portfolio:intro'));
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from('.hero__title .rise', { yPercent: 110, duration: 1.5, stagger: .12 })
      .to('.hero .fade-in', { opacity: 1, y: 0, duration: 1.2, stagger: .08 }, '-=1.2')
      .from('.arch__bg', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.5, ease: 'expo.inOut' }, '-=1.8')
      .from('.arch__person', { yPercent: 16, opacity: 0, scale: .94, duration: 1.7 }, '-=0.9')
      .from('.float-card', { y: 24, opacity: 0, scale: .9, duration: 1.1, stagger: .14 }, '-=1.2')
      .from(isMobile() ? '.appbar' : '.nav', { y: -40, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, '-=1.6')
      .from('.tabbar', { y: 100, opacity: 0, duration: 1.1, clearProps: 'transform,opacity' }, '<');
    countUp($('.float-card [data-count]'), 2.2);
  }

  function countUp(el, dur = 2) {
    if (!el || el._done) return; el._done = true;
    const o = { v: 0 }, end = +el.dataset.count;
    gsap.to(o, { v: end, duration: dur, ease: 'power3.out', onUpdate: () => el.textContent = Math.round(o.v) });
  }
  $$('.stats [data-count]').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top bottom-=30', once: true, onEnter: () => countUp(el) }));

  /* ---------- reveals ---------- */
  $$('.reveal').forEach(el => gsap.to(el, { opacity: 1, y: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  $$('.display, .kicker').forEach(el => { if (el.closest('.hero')) return;
    gsap.from(el, { y: 30, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%' } }); });
  gsap.from('.stat', { y: 30, opacity: 0, duration: 1.1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.stats', start: 'top 90%' } });

  /* cinematic: tilts upright as it arrives, quote lines rise, then stays alive (ken burns + sweep in CSS) */
  gsap.fromTo('#cinemaFrame', { rotateX: 16, scale: .9, y: 40 }, { rotateX: 0, scale: 1, y: 0, ease: 'none', scrollTrigger: { trigger: '.cinema', start: 'top 95%', end: 'top 30%', scrub: true } });
  gsap.fromTo('.cinema__blur', { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.cinema', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.rise-s', { yPercent: 110, duration: 1.3, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: '.cinema__line', start: 'top 88%' } });
  gsap.from('.cinema__kicker, .cinema__sub', { opacity: 0, y: 14, duration: 1, stagger: .3, delay: .3, scrollTrigger: { trigger: '.cinema__line', start: 'top 88%' } });

  /* story */
  $$('.lead-text').forEach(el => gsap.to($$('.w', el), { color: '#0f1115', stagger: .04, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 55%', scrub: true } }));
  gsap.fromTo('.story__mark', { rotate: -8, y: 30 }, { rotate: 4, y: -30, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* group constellation */
  const cg = gsap.timeline({ scrollTrigger: { trigger: '#constellation', start: 'top 80%' }, defaults: { ease: 'expo.out' } });
  cg.from('.hub', { scale: .5, opacity: 0, duration: 1.4 })
    .from('.constellation__lines path', { opacity: 0, duration: .8, stagger: .08 }, '-=1')
    .from('.co', { y: 40, opacity: 0, scale: .85, duration: 1.1, stagger: .09 }, '-=.9');
  gsap.from('.firm', { y: 80, rotateX: 14, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.firms', start: 'top 85%' } });
  gsap.from('.values li', { y: 30, opacity: 0, duration: 1, stagger: .07, ease: 'expo.out', scrollTrigger: { trigger: '.values', start: 'top 92%' } });
  gsap.from('.panel.is-active .svc', { y: 24, opacity: 0, duration: .9, stagger: .03, ease: 'expo.out', scrollTrigger: { trigger: '.panels', start: 'top 88%' } });
  gsap.from('.cred-list li', { x: -24, opacity: 0, duration: .9, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: '.cred-list', start: 'top 88%' } });
  gsap.from('.cv-card', { rotateY: -40, rotateX: 15, y: 60, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.cv-card', start: 'top 90%' } });
  gsap.from('.rise-c', { yPercent: 110, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: '.contact__title', start: 'top 90%' } });
  gsap.from('.vcard-wrap', { y: 80, rotateY: -30, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.vcard-wrap', start: 'top 90%' } });
  gsap.from('.follow .soc', { y: 20, opacity: 0, scale: .8, duration: .9, stagger: .06, ease: 'back.out(1.8)', scrollTrigger: { trigger: '.follow', start: 'top 92%' } });
  const rail = $('#rail'), footer = $('.footer');
  const railSync = () => rail.classList.toggle('is-on', scrollY > innerHeight * .6 && footer.getBoundingClientRect().top > innerHeight * .8);
  addEventListener('scroll', railSync, { passive: true }); lenis?.on('scroll', railSync); railSync();
  gsap.from('.clist li', { y: 20, opacity: 0, duration: .9, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: '.clist', start: 'top 92%' } });

  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    gsap.to('.hero__content', { yPercent: -10, opacity: .35, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    const track = $('#journeyTrack');
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const tween = gsap.to(track, { x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.journey', start: 'top top', end: () => '+=' + dist(), pin: '.journey__pin', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.to('#journeyRail', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.journey', start: 'top top', end: () => '+=' + dist(), scrub: true } });
    $$('.step__card').forEach(c => gsap.from(c, { y: 40, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 90%' } }));
  });
  mm.add('(max-width: 860px)', () => {
    gsap.to('#journeyRail', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#journeyTrack', start: 'top 75%', end: 'bottom 75%', scrub: true } });
    $$('.step').forEach(s => gsap.from(s, { x: 24, opacity: 0, duration: .9, ease: 'expo.out', scrollTrigger: { trigger: s, start: 'top 92%' } }));
  });

  /* progress + desktop nav hide on scroll-down */
  gsap.to('#progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: .3 } });
  const nav = $('#nav'); let lastY = 0;
  ScrollTrigger.create({ start: 0, end: 'max', onUpdate: s => { const y = s.scroll(); if (y > 500 && y > lastY + 2) nav.classList.add('is-hidden'); if (y < lastY - 2 || y < 500) nav.classList.remove('is-hidden'); lastY = y; } });

  /* tilt + specular */
  if (fine && !reduce) {
    $$('.tilt').forEach(el => {
      const base = el.classList.contains('cv-card') ? { x: 6, y: -14 } : el.classList.contains('vcard') ? { x: 8, y: -12 } : { x: 0, y: 0 };
      const rx = gsap.quickTo(el, 'rotationX', { duration: .8, ease: 'power3' });
      const ry = gsap.quickTo(el, 'rotationY', { duration: .8, ease: 'power3' });
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        rx(base.x + (.5 - py) * 10); ry(base.y + (px - .5) * 14);
        el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { rx(base.x); ry(base.y); });
    });
    const arch = $('#arch');
    const ax = gsap.quickTo(arch, 'rotationY', { duration: 1.2, ease: 'power3' });
    const ay = gsap.quickTo(arch, 'rotationX', { duration: 1.2, ease: 'power3' });
    gsap.set('.hero__visual', { perspective: 1200 });
    addEventListener('pointermove', e => { ax((e.clientX / innerWidth - .5) * 8); ay(-(e.clientY / innerHeight - .5) * 5); });
  }
  if (!reduce) {
    gsap.to('.float-card--a', { y: -10, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    gsap.to('.float-card--b', { y: 10, duration: 3.8, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
  addEventListener('load', () => ScrollTrigger.refresh());
})();
