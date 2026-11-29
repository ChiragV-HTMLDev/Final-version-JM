/* ===========================================================
   JOYOUS MINERAL — interactions (no libraries, works on GitHub Pages)
   =========================================================== */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     CONTACT FORM SETTINGS
     Enquiries are sent by FormSubmit (formsubmit.co), a free service that
     works on static hosts such as GitHub Pages, where PHP does not run.
     ONE-TIME STEP: after the site is live, send one test enquiry. FormSubmit
     emails an "Activate form" link to the address below; click it once.
     --------------------------------------------------------- */
  var FORM_EMAIL   = 'chirag.uidesigner@gmail.com';
  var CC_EMAIL     = '';                               // optional, e.g. 'joyousmineral@gmail.com'
  var FALLBACK_MAIL = 'joyousmineral@gmail.com';       // shown to visitors if sending fails
  var FALLBACK_TEL  = '+91 63544 00553';
  var WHATSAPP_NUM  = '916354400553';                  // digits only, with country code
  var ENDPOINT = 'https://formsubmit.co/ajax/' + FORM_EMAIL;
  var PHP_ENDPOINT = 'contact.php';                    // used first; works on PHP hosting. On GitHub Pages it is skipped automatically.

  /* ---------------------------------------------------------
     GOOGLE ANALYTICS (GA4) and YOUTUBE
     Paste your GA4 Measurement ID (looks like G-AB12CD34EF) to switch analytics on.
     Paste your YouTube channel / video link to show the footer YouTube button.
     --------------------------------------------------------- */
  var GA_ID       = 'G-XXXXXXXXXX';
  var YOUTUBE_URL = '';

  var $  = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  $('#yearNow').textContent = new Date().getFullYear();

  /* ---------------- Google Analytics 4 (loads only once a real ID is set) ---------------- */
  var track = function () {};
  if (/^G-[A-Z0-9]{6,}$/.test(GA_ID) && GA_ID !== 'G-XXXXXXXXXX') {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', GA_ID);
    var gs = document.createElement('script'); gs.async = true;
    gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(gs);
    track = function (name, params) { gtag('event', name, params || {}); };
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('[data-track]');
    if (a) track(a.getAttribute('data-track'), { link_url: a.getAttribute('href') || '' });
  });

  /* ---------------- YouTube button (hidden until a link is set) ---------------- */
  (function () {
    var yt = $('#ytLink');
    if (yt && /^https?:\/\//.test(YOUTUBE_URL)) { yt.href = YOUTUBE_URL; yt.hidden = false; yt.addEventListener('click', function () { track('youtube_click'); }); }
  })();

  /* ---------------- hero: wind-blown sand ---------------- */
  (function () {
    var c = $('#sandCanvas');
    if (!c || !c.getContext) return;
    var ctx = c.getContext('2d'), hero = c.parentNode;
    var W = 0, H = 0, parts = [], run = false, raf = 0, rt = 0;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COL = ['201,154,68', '173,127,53', '232,201,131', '122,85,28', '214,181,120'];

    function make(initial) {
      var z = Math.random();                              // depth: near grains are bigger, faster, stronger
      return { x: initial ? Math.random() * W : -12, y: Math.random() * H, z: z,
               r: .6 + z * 2.3, vx: .4 + z * 1.6, a: .16 + z * .5, ph: Math.random() * 6.28,
               col: COL[(Math.random() * COL.length) | 0] };
    }
    function size() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(170, W * H / 8500)); parts = [];
      for (var i = 0; i < n; i++) parts.push(make(true));
      if (calm) frame(0);
    }
    function frame(t) {
      ctx.clearRect(0, 0, W, H);
      var gust = .65 + Math.sin(t / 3000) * .35;           // the wind swells and eases
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!calm) {
          p.x += p.vx * gust;
          p.y += Math.sin(t / 850 + p.ph) * .3 * (p.z + .3) + .06;
          if (p.x > W + 12 || p.y > H + 6) { parts[i] = make(false); p.y = Math.random() * H; continue; }
        }
        ctx.fillStyle = 'rgba(' + p.col + ',' + p.a + ')';
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832); ctx.fill();
        if (!calm && p.z > .72) {                          // wind streak behind the nearest grains
          ctx.fillStyle = 'rgba(' + p.col + ',' + (p.a * .35) + ')';
          ctx.fillRect(p.x - p.vx * gust * 7, p.y - p.r * .3, p.vx * gust * 7, p.r * .6);
        }
      }
      if (run) raf = requestAnimationFrame(frame);
    }
    size();
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    if (calm) return;
    if ('IntersectionObserver' in window) {                // only animate while the hero is on screen
      new IntersectionObserver(function (en) {
        var on = en[0].isIntersecting;
        if (on && !run) { run = true; raf = requestAnimationFrame(frame); }
        if (!on) { run = false; cancelAnimationFrame(raf); }
      }).observe(hero);
    } else { run = true; raf = requestAnimationFrame(frame); }
  })();

  /* ---------------- loader: logo reveal, then the iris opens ---------------- */
  (function () {
    var L = $('#loader'), root = document.documentElement;
    function open() { root.classList.add('ready'); }
    if (!L) { open(); return; }
    var t0 = Date.now(), fired = false;
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var MIN = calm ? 250 : 2000;                       // let the logo animation finish
    function hide() {
      if (fired) return; fired = true;
      setTimeout(function () {
        L.classList.add('done'); open();
        setTimeout(function () { if (L.parentNode) L.parentNode.removeChild(L); }, 1100);
      }, Math.max(0, MIN - (Date.now() - t0)));
    }
    if (document.readyState === 'complete') hide(); else window.addEventListener('load', hide);
    setTimeout(hide, 5000);                            // never trap a visitor behind the loader
  })();

  /* ---------------- header ---------------- */
  var header = $('#site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 24); }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------------- mobile menu ---------------- */
  var menuBtn = $('#menuToggle');
  function setMenu(open) {
    document.body.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  menuBtn.addEventListener('click', function () { setMenu(!document.body.classList.contains('menu-open')); });
  $$('#site-nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); closeDD(); }); });

  /* ---------------- products dropdown ---------------- */
  var dd = $('#ddProducts');
  var ddBtn = $('.dd-caret', dd);
  function closeDD() { dd.classList.remove('open'); ddBtn.setAttribute('aria-expanded', 'false'); }
  ddBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = dd.classList.toggle('open');
    ddBtn.setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', function (e) { if (!dd.contains(e.target)) closeDD(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeDD(); setMenu(false); } });

  /* ---------------- process: sticky disc follows the steps ---------------- */
  (function () {
    var steps = $$('.step');
    var imgs = $$('.proc-disc img');
    var ring = $('#procRing');
    var now = $('#procNow');
    if (!steps.length || !ring) return;
    var C = 2 * Math.PI * 48.5;
    ring.style.strokeDasharray = C.toFixed(1);

    function setStep(n) {
      steps.forEach(function (s) { s.classList.toggle('on', +s.dataset.step === n); });
      imgs.forEach(function (i) { i.classList.toggle('on', +i.dataset.img === n); });
      ring.style.strokeDashoffset = (C * (1 - n / steps.length)).toFixed(1);
      now.textContent = n;
    }
    setStep(1);

    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) setStep(+e.target.dataset.step); });
    }, { rootMargin: '-42% 0px -42% 0px' });
    steps.forEach(function (s) { io.observe(s); });
  })();

  /* ---------------- process: swipe cards on phones and tablets ---------------- */
  (function () {
    var track = $('.steps'), dotWrap = $('#procDots'), hint = $('.proc-hint');
    if (!track || !dotWrap) return;
    var cards = $$('.step', track), dots = $$('button', dotWrap), cur = 0, tick = 0;
    function mobile() { return window.matchMedia('(max-width:980px)').matches; }
    function mark(n) {
      cur = n;
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', String(i === n)); });
    }
    track.addEventListener('scroll', function () {
      if (!mobile()) return;
      if (hint && track.scrollLeft > 24) hint.classList.add('gone');
      cancelAnimationFrame(tick);
      tick = requestAnimationFrame(function () {
        var left = track.getBoundingClientRect().left, best = 0, bd = 1e9;
        cards.forEach(function (c, i) {
          var d = Math.abs(c.getBoundingClientRect().left - left - parseFloat(getComputedStyle(track).paddingLeft || 0));
          if (d < bd) { bd = d; best = i; }
        });
        if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = cards.length - 1;
        if (best !== cur) mark(best);
      });
    }, { passive: true });
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        var pad = parseFloat(getComputedStyle(track).paddingLeft || 0);
        track.scrollTo({ left: cards[i].offsetLeft - pad, behavior: 'smooth' });
        mark(i);
      });
    });
  })();

  /* ---------------- reveal: the "where it goes" mosaic ---------------- */
  (function () {
    var els = $$('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); obs.unobserve(e.target); }
      });
    }, { threshold: .2, rootMargin: '0px 0px -8% 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------------- grain size explorer ---------------- */
  (function () {
    var canvas = $('#grainCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var out = $('#grainOut');
    var btns = $$('#grainBtns button');
    var SIZE = 132;
    var COLORS = ['#F7EBCB', '#EBD3A0', '#DDB870', '#CDA052', '#F1E2BC', '#FFF6DF', '#BF8D3E', '#E6C88C'];

    function rng(seed) { // small seeded generator so each size always looks the same
      return function () {
        seed |= 0; seed = seed + 0x6D2B79F5 | 0;
        var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
        t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
        return ((t ^ t >>> 14) >>> 0) / 4294967296;
      };
    }

    function draw(mm) {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = canvas.height = SIZE * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#E4D0A0';
      ctx.fillRect(0, 0, SIZE, SIZE);
      var rand = rng(Math.round(mm * 1000));
      var dia = mm * 18;                 // 0.60 mm -> 10.8 px, 0.15 mm -> 2.7 px (same scale for all)
      var step = dia * 0.9, rowH = step * 0.866;
      for (var y = -dia, row = 0; y < SIZE + dia; y += rowH, row++) {
        for (var x = -step + (row % 2 ? step / 2 : 0); x < SIZE + dia; x += step) {
          var cx = x + (rand() - 0.5) * step * 0.4;
          var cy = y + (rand() - 0.5) * step * 0.4;
          var r = dia / 2 * (0.78 + rand() * 0.42);
          ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832);
          ctx.fillStyle = COLORS[Math.floor(rand() * COLORS.length)]; ctx.fill();
          ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.34, 0, 6.2832);
          ctx.fillStyle = 'rgba(255,250,236,.5)'; ctx.fill();
        }
      }
    }

    function select(btn, focus) {
      btns.forEach(function (b) { b.setAttribute('aria-checked', String(b === btn)); b.tabIndex = b === btn ? 0 : -1; });
      out.textContent = btn.dataset.mm + ' mm';
      canvas.style.opacity = 0;
      setTimeout(function () { draw(parseFloat(btn.dataset.mm)); canvas.style.opacity = 1; }, 140);
      if (focus) btn.focus();
    }

    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b); });
      b.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (d) { e.preventDefault(); select(btns[(i + d + btns.length) % btns.length], true); }
      });
    });
    btns.forEach(function (b, i) { b.tabIndex = i === 0 ? 0 : -1; });
    draw(0.60);
  })();

  /* product buttons pre-select the enquiry form */
  $$('[data-product]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = $('#f-product');
      if (sel) sel.value = a.dataset.product;
    });
  });

  /* ---------------- gallery lightbox: prev / next, swipe, full screen, share ---------------- */
  (function () {
    var box = $('#lightbox');
    if (!box || typeof box.showModal !== 'function') return;
    var items = $$('.g');
    var img = $('#lbImg'), cap = $('#lbCap'), count = $('#lbCount'), toast = $('#lbToast');
    var stage = $('#lbStage'), fullBtn = $('#lbFull'), idx = 0, tt = 0;

    function show(i, instant) {
      idx = (i + items.length) % items.length;
      var g = items[idx];
      function apply() {
        img.src = g.dataset.full; img.alt = g.dataset.cap;
        cap.textContent = g.dataset.cap;
        count.textContent = (idx + 1) + ' / ' + items.length;
        img.classList.remove('swap');
      }
      if (instant) { apply(); }
      else { img.classList.add('swap'); setTimeout(apply, 160); }
      [1, -1].forEach(function (d) { new Image().src = items[(idx + d + items.length) % items.length].dataset.full; });
    }
    function open(i) { show(i, true); if (!box.open) box.showModal(); }
    function close() { leaveFull(); box.close(); }
    items.forEach(function (g, i) { g.addEventListener('click', function () { open(i); }); });

    $('#lbPrev').addEventListener('click', function () { show(idx - 1); });
    $('#lbNext').addEventListener('click', function () { show(idx + 1); });
    $('#lbClose').addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(idx - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(idx + 1); }
      else if (e.key === 'f' || e.key === 'F') { toggleFull(); }
    });
    box.addEventListener('close', leaveFull);

    /* swipe left / right on touch screens */
    var sx = 0, sy = 0;
    stage.addEventListener('touchstart', function (e) { sx = e.changedTouches[0].clientX; sy = e.changedTouches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) show(idx + (dx < 0 ? 1 : -1));
    }, { passive: true });

    /* full screen: the real Fullscreen API where it exists, a full-window layout where it does not (iPhone) */
    function isFull() { return box.classList.contains('lb-full'); }
    function enterFull() {
      box.classList.add('lb-full'); fullBtn.setAttribute('aria-label', 'Exit full screen'); fullBtn.title = 'Exit full screen';
      var req = box.requestFullscreen || box.webkitRequestFullscreen;
      if (req) { try { var r = req.call(box); if (r && r.catch) r.catch(function () {}); } catch (err) {} }
    }
    function leaveFull() {
      if (!isFull()) return;
      box.classList.remove('lb-full'); fullBtn.setAttribute('aria-label', 'Full screen'); fullBtn.title = 'Full screen';
      var ex = document.exitFullscreen || document.webkitExitFullscreen;
      if (ex && (document.fullscreenElement || document.webkitFullscreenElement)) { try { var r = ex.call(document); if (r && r.catch) r.catch(function () {}); } catch (err) {} }
    }
    function toggleFull() { isFull() ? leaveFull() : enterFull(); }
    fullBtn.addEventListener('click', toggleFull);
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement && isFull()) leaveFull(); });

    /* share: native share sheet on phones, copy link on desktop */
    function say(msg) {
      toast.textContent = msg; toast.classList.add('show');
      clearTimeout(tt); tt = setTimeout(function () { toast.classList.remove('show'); }, 2200);
    }
    function copy(text) {
      if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
      return new Promise(function (ok, no) {
        var t = document.createElement('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0';
        box.appendChild(t); t.select();
        try { document.execCommand('copy') ? ok() : no(); } catch (err) { no(err); } box.removeChild(t);
      });
    }
    $('#lbShare').addEventListener('click', function () {
      var g = items[idx], url = new URL(g.dataset.full, location.href).href;
      var data = { title: 'Joyous Mineral: ' + g.dataset.cap, text: g.dataset.cap + ' at the Joyous Mineral plant, Bharuch', url: url };
      if (navigator.share) {
        navigator.share(data).catch(function (err) { if (err && err.name !== 'AbortError') copy(url).then(function () { say('Link copied'); }); });
      } else {
        copy(url).then(function () { say('Link copied'); }, function () { say('Could not copy the link'); });
      }
    });
  })();

  /* ---------------- contact form ---------------- */
  (function () {
    var form = $('#contactForm');
    if (!form) return;
    var status = $('#formStatus');
    var btn = $('#submitBtn');
    var waBtn = $('#waBtn');
    var thanks = $('#thanks');
    if (form.elements._t) form.elements._t.value = Date.now();   // time-trap: the PHP handler ignores instant bot posts

    var rules = {
      name:    function (v) { return v.trim().length >= 2 ? '' : 'Enter your full name.'; },
      phone:   function (v) { return /^[0-9+\-\s()]{7,16}$/.test(v.trim()) ? '' : 'Enter a valid phone number.'; },
      email:   function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter a valid email address.'; },
      message: function (v) { return v.trim().length >= 10 ? '' : 'Add a little more detail (at least 10 characters).'; }
    };

    function check(input) {
      var rule = rules[input.name];
      if (!rule) return true;
      var msg = rule(input.value);
      var field = input.closest('.field');
      field.classList.toggle('bad', !!msg);
      field.classList.toggle('good', !msg && input.value.trim() !== '');
      $('.err', field).textContent = msg;
      return !msg;
    }

    Object.keys(rules).forEach(function (n) {
      var input = form.elements[n];
      input.addEventListener('blur', function () { if (input.value) check(input); });
      input.addEventListener('input', function () { if (input.closest('.field').classList.contains('bad')) check(input); });
    });

    /* returns the first invalid input, or null */
    function validate() {
      var first = null;
      Object.keys(rules).forEach(function (n) {
        var input = form.elements[n];
        if (!check(input) && !first) first = input;
      });
      return first;
    }

    function say(text, kind) { status.textContent = ''; status.className = 'status ' + (kind || ''); if (text) status.appendChild(document.createTextNode(text)); }

    function waUrl() {
      var f = form.elements;
      var text = 'Hello Joyous Mineral, I would like to enquire.\n' +
        'Name: ' + f.name.value.trim() + '\n' +
        'Phone: ' + f.phone.value.trim() + '\n' +
        'Email: ' + f.email.value.trim() + '\n' +
        'Product: ' + f.product.value + '\n' +
        'Requirement: ' + f.message.value.trim();
      return 'https://wa.me/' + WHATSAPP_NUM + '?text=' + encodeURIComponent(text);
    }

    /* if email sending fails, the visitor can still reach us in one tap */
    function sayFallback() {
      status.textContent = ''; status.className = 'status bad';
      status.appendChild(document.createTextNode('We could not send your enquiry by email. Send the same details on WhatsApp, call ' + FALLBACK_TEL + ' or email '));
      var a = document.createElement('a');
      a.href = 'mailto:' + FALLBACK_MAIL; a.textContent = FALLBACK_MAIL;
      status.appendChild(a); status.appendChild(document.createTextNode('. '));
      var w = document.createElement('a');
      w.className = 'wa-link'; w.href = waUrl(); w.target = '_blank'; w.rel = 'noopener'; w.textContent = 'Send on WhatsApp';
      status.appendChild(document.createElement('br')); status.appendChild(w);
    }

    function showThanks(name) {
      say('');
      $('#thanksTitle').textContent = 'Thank you, ' + (name.split(' ')[0] || 'friend') + '!';
      form.classList.add('sent'); thanks.hidden = false;
      thanks.classList.remove('play'); void thanks.offsetWidth; thanks.classList.add('play');
      var top = form.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: top, behavior: 'smooth' });
      thanks.focus({ preventScroll: true });
    }
    $('#againBtn').addEventListener('click', function () {
      form.classList.remove('sent'); thanks.hidden = true;
      if (form.elements._t) form.elements._t.value = Date.now();
      form.elements.name.focus();
    });

    waBtn.addEventListener('click', function () {
      var first = validate();
      if (first) { say('Please fix the highlighted fields.', 'bad'); first.focus(); return; }
      track('whatsapp_enquiry');
      window.open(waUrl(), '_blank', 'noopener');
      say('WhatsApp is opening with your enquiry filled in.', 'ok');
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (form.elements._honey.value) return;       // spam bot

      var first = validate();
      if (first) { say('Please fix the highlighted fields.', 'bad'); first.focus(); return; }

      btn.disabled = true; btn.textContent = 'Sending...'; say('');

      var payload = {
        name: form.elements.name.value.trim(),
        phone: form.elements.phone.value.trim(),
        email: form.elements.email.value.trim(),
        product: form.elements.product.value,
        message: form.elements.message.value.trim(),
        _subject: 'New enquiry from the Joyous Mineral website: ' + form.elements.name.value.trim(),
        _template: 'table',
        _captcha: 'false',
        _autoresponse: form.elements._autoresponse ? form.elements._autoresponse.value : '',
        _honey: '',
        _t: form.elements._t ? form.elements._t.value : ''
      };
      if (!payload._autoresponse) delete payload._autoresponse;
      if (CC_EMAIL) payload._cc = CC_EMAIL;

      function attempt(url) {
        var ctrl = window.AbortController ? new AbortController() : null;
        var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, 15000);
        return fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(payload),
          signal: ctrl ? ctrl.signal : undefined
        })
          .then(function (res) { return res.json(); })                 // a 404/405 page from a static host is not JSON
          .then(function (j) { return !!j && (j.success === true || j.success === 'true'); })
          .catch(function () { return false; })
          .then(function (ok) { clearTimeout(timer); return ok; });
      }

      /* 1) our PHP handler (PHP hosting)  2) FormSubmit (GitHub Pages / any static host)  3) WhatsApp button */
      attempt(PHP_ENDPOINT)
        .then(function (ok) { return ok || attempt(ENDPOINT); })
        .then(function (ok) {
          if (ok) {
            track('generate_lead', { product: payload.product });
            showThanks(payload.name);
            form.reset();
            $$('.field', form).forEach(function (f) { f.classList.remove('good', 'bad'); });
          } else {
            sayFallback();
          }
          btn.disabled = false; btn.textContent = 'Send enquiry';
        });
    });
  })();

})();
