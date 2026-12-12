(function () {
  'use strict';

  var de = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mobileMq = window.matchMedia('(max-width: 760px)');
  var NS = 'http://www.w3.org/2000/svg';
  var T = 0.3; // the tree starts drawing after the copy has begun to fade in
  if (!reduce) de.classList.add('anim');

  function $(id) { return document.getElementById(id); }
  function all(sel, root) { return [].slice.call((root || document).querySelectorAll(sel)); }
  function play(v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }

  // ---- Download buttons: put the visitor's platform first. Both stay visible. ----
  var plat = (navigator.userAgentData && navigator.userAgentData.platform) || '';
  var ua = navigator.userAgent || '';
  if (plat ? plat.indexOf('Win') > -1 : ua.indexOf('Win') > -1) {
    all('[data-osgroup]').forEach(function (g) {
      var w = g.querySelector('[data-os="win"]');
      if (w) g.insertBefore(w, g.firstChild);
    });
  }

  // ---- Hero tree ----
  var main = $('content'), plate = $('plate'), svg = $('lines'), box = $('box'), stage = $('hero');
  var drop = $('drop'), vwrap = $('vwrap'), hq = $('hqlabel'), you = $('you'), cos = $('cos');
  var depts = all('.dept', plate), rings = all('.ring', plate), thumbs = all('.thumb', plate);

  // Layout-based geometry: offsets ignore the 3D transforms.
  function pos(el, root) {
    var x = 0, y = 0;
    while (el && el !== root) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
    return { l: x, t: y };
  }
  function rect(el) {
    var p = pos(el, plate), w = el.offsetWidth, h = el.offsetHeight;
    return { l: p.l, t: p.t, r: p.l + w, b: p.t + h, cx: p.l + w / 2, cy: p.t + h / 2 };
  }

  // Places the teal line that continues from the hq line down to the video, and the start of the spine.
  function place() {
    var r0 = rect(rings[0]);
    var hy = pos(plate, main).t + 1 + r0.cy;
    var vt = pos(vwrap, main).t;
    drop.style.top = hy + 'px';
    drop.style.height = Math.max(0, vt - hy) + 'px';
    var first = document.querySelector('.sec .rm');
    box.style.setProperty('--hq-y', (pos(first, box).t + first.offsetHeight / 2 - 2) + 'px');
  }

  function build() {
    var W = plate.clientWidth, m = mobileMq.matches, list = [];
    var y = rect(you), c = rect(cos), r0 = rect(rings[0]), i, n, card, r;
    if (!m) {
      list.push({ d: 'M' + c.cx + ' ' + y.b + 'V' + c.t, delay: 0.15 + T, dur: 0.25 });
      for (i = 0; i < 3; i++) {
        n = rect(depts[i].querySelector('.node')); card = rect(depts[i]); r = rect(rings[i]);
        list.push({ d: 'M' + c.cx + ' ' + c.b + 'V' + (c.b + n.t) / 2 + 'H' + n.cx + 'V' + n.t, delay: 0.55 + T + i * 0.08, dur: 0.3 });
        list.push({ d: 'M' + r.cx + ' ' + card.b + 'V' + r.t, delay: 1 + T + i * 0.05, dur: 0.25 });
      }
      list.push({ d: 'M-1 ' + r0.cy + 'H' + (W - 24), cls: 't', delay: 1 + T, dur: 0.45 });
      hq.style.left = '14px'; hq.style.top = (r0.cy - 28) + 'px';
      plate.style.transformOrigin = '50% ' + (r0.cy + 1) + 'px';
    } else {
      var tx = c.l + 12, last = rect(depts[2].querySelector('.node')), rl = rect(rings[2]);
      list.push({ d: 'M' + (y.l + 24) + ' ' + y.b + 'V' + c.t, delay: 0.15 + T, dur: 0.25 });
      list.push({ d: 'M' + tx + ' ' + c.b + 'V' + last.cy, delay: 0.55 + T, dur: 0.4 });
      for (i = 0; i < 3; i++) {
        n = rect(depts[i].querySelector('.node')); card = rect(depts[i]); r = rect(rings[i]);
        list.push({ d: 'M' + tx + ' ' + n.cy + 'H' + n.l, delay: 0.7 + T + i * 0.08, dur: 0.2 });
        list.push({ d: 'M' + (n.l + 14) + ' ' + card.b + 'V' + r.cy + 'H' + r.r, delay: 1 + T + i * 0.05, dur: 0.3 });
      }
      list.push({ d: 'M' + r0.cx + ' ' + (r0.cy - 18) + 'V' + rl.cy, cls: 't', delay: 1 + T, dur: 0.45 });
      hq.style.left = '6px'; hq.style.top = (r0.cy - 42) + 'px';
      plate.style.transformOrigin = '';
    }
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    list.forEach(function (it) {
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', it.d);
      if (it.cls) p.setAttribute('class', it.cls);
      svg.appendChild(p);
      it.p = p; it.len = p.getTotalLength();
    });
    place();
    return list;
  }
  var list = build();

  // Load sequence: the tree draws on, nodes pop, glows light up, the hq line runs on toward the video.
  if (!reduce) {
    var pops = [[you, T], [cos, 0.4 + T]];
    depts.forEach(function (d, i) { pops.push([d.querySelector('.node'), 0.8 + T + i * 0.08]); });
    rings.forEach(function (r, i) { pops.push([r, 1.05 + T + i * 0.06]); });
    pops.push([hq, 1.05 + T]);
    list.forEach(function (it) { it.p.style.strokeDasharray = it.len; it.p.style.strokeDashoffset = it.len; });
    pops.forEach(function (x) { x[0].style.opacity = '0'; x[0].style.transform = 'scale(.8)'; });
    var msgs = all('.cmsg', plate);
    msgs.forEach(function (e) { e.style.opacity = '0'; });
    void plate.offsetHeight;
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        list.forEach(function (it) {
          it.p.style.transition = 'stroke-dashoffset ' + it.dur + 's var(--draw) ' + it.delay + 's';
          it.p.style.strokeDashoffset = '0';
        });
        pops.forEach(function (x) {
          var e = x[0], g = e.classList.contains('node');
          e.style.transition = 'transform .45s var(--pop) ' + x[1] + 's,opacity .3s var(--appear) ' + x[1] + 's' +
            (g ? ',box-shadow 1s var(--appear) ' + (x[1] + 0.2) + 's' : '');
          e.style.opacity = '1'; e.style.transform = 'none';
          if (g) e.classList.add('lit');
        });
        msgs.forEach(function (e, i) {
          e.style.transition = 'opacity .3s var(--appear) ' + (1.15 + T + i * 0.06) + 's';
          e.style.opacity = '1';
        });
        thumbs.forEach(function (t, i) { t.style.transitionDelay = '0s,' + (1.2 + T + i * 0.1) + 's'; t.classList.add('lit'); });
        drop.classList.add('go');
      });
    });
  }

  // ---- Pointer parallax (fine pointers only) ----
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)').matches) {
    stage.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = stage.getBoundingClientRect();
      stage.style.setProperty('--px', ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      stage.style.setProperty('--py', ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    });
    stage.addEventListener('pointerleave', function () {
      stage.style.setProperty('--px', 0);
      stage.style.setProperty('--py', 0);
    });
  }

  // ---- Scroll: the spine draws, rings pop, plates flatten (rAF-throttled, passive) ----
  var secRings = all('.sec .rm'), media = all('.media'), ticking = false;
  function frame() {
    ticking = false;
    var sy = window.pageYOffset, vh = window.innerHeight, m = mobileMq.matches;
    var hqY = parseFloat(box.style.getPropertyValue('--hq-y')) || 0;
    var bt = box.getBoundingClientRect().top + sy;
    var total = Math.max(0, box.offsetHeight - hqY - 112);
    var sp = Math.max(0, Math.min(total, sy + vh * 0.62 - (bt + hqY)));
    box.style.setProperty('--sp', sp + 'px');
    var edge = bt + hqY + sp;
    secRings.forEach(function (el) {
      if (el.classList.contains('on')) return;
      var y = bt + pos(el, box).t + el.offsetHeight / 2;
      if (m ? y < sy + vh * 0.88 : y <= edge + 2) el.classList.add('on');
    });
    if (m) return;
    var vr = vwrap.getBoundingClientRect(), vp = Math.max(0, Math.min(1, (vh - vr.top) / (vh * 0.65)));
    vwrap.style.setProperty('--vt', (12 * (1 - vp)).toFixed(2) + 'deg');
    vwrap.style.setProperty('--vs', (0.94 + 0.06 * vp).toFixed(3));
    media.forEach(function (md) {
      var r = md.getBoundingClientRect(), p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.65)));
      var s = parseFloat(md.getAttribute('data-side')) || 1, pl = md.querySelector('.plate');
      pl.style.setProperty('--ry', (8 * s * (1 - p)).toFixed(2) + 'deg');
      pl.style.setProperty('--rx', (6 * (1 - p)).toFixed(2) + 'deg');
    });
  }
  function onScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  if (!reduce) {
    window.addEventListener('scroll', onScroll, { passive: true });
    frame();
    // The two project rings in "Built with" pop once when the section enters.
    var built = $('builtline');
    if ('IntersectionObserver' in window) {
      var bo = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); bo.unobserve(e.target); } });
      }, { threshold: 0.3 });
      bo.observe(built);
    } else {
      built.classList.add('in');
    }
  }

  // ---- Product video: click to play with sound, controls after the first play ----
  var tour = $('tour'), playBtn = $('play');
  playBtn.addEventListener('click', function () {
    // Browsers do not all honour the media attribute on <source>: pick the 720p file on small screens here too.
    if (mobileMq.matches && !tour.currentSrc) {
      tour.src = 'assets/media/product-video-720.mp4';
    }
    tour.controls = true;
    play(tour);
    playBtn.hidden = true;
    tour.focus();
  });

  // ---- Scenes: play at 50% visible, pause below, preload near the viewport, a visitor's pause sticks ----
  var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>';
  var scenes = all('.scene').map(function (el) {
    var o = {
      el: el, plate: el.querySelector('.plate'), v: el.querySelector('video'),
      cap: el.querySelector('figcaption'), user: false, started: !reduce
    };
    if (!o.v) return o; // still image: nothing to play yet
    o.tg = el.querySelector('.scene-toggle');
    if (!o.tg) {
      o.tg = document.createElement('button');
      o.tg.type = 'button';
      o.tg.className = 'scene-toggle';
      o.plate.appendChild(o.tg);
    }
    o.ui = function () {
      var playing = !o.v.paused;
      o.tg.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
      o.tg.setAttribute('aria-label', playing ? 'Pause animation' : 'Play animation');
    };
    o.ui();
    o.v.addEventListener('play', o.ui);
    o.v.addEventListener('pause', o.ui);
    o.tg.addEventListener('click', function () {
      if (o.v.paused) { o.user = false; play(o.v); } else { o.user = true; o.v.pause(); }
    });
    if (reduce) {
      // No autoplay: poster still with a play button.
      o.tg.hidden = true;
      var pb = document.createElement('button');
      pb.type = 'button';
      pb.className = 'scene-play';
      pb.setAttribute('aria-label', 'Play animation: ' + o.cap.textContent);
      pb.innerHTML = ICON_PLAY;
      o.plate.appendChild(pb);
      pb.addEventListener('click', function () {
        o.started = true;
        pb.remove();
        o.tg.hidden = false;
        play(o.v);
        o.tg.focus();
      });
    } else {
      o.tg.hidden = false;
    }
    return o;
  });
  function sceneOf(target) { return scenes.filter(function (x) { return x.plate === target; })[0]; }

  if ('IntersectionObserver' in window) {
    var ioPlay = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var o = sceneOf(e.target);
        if (!o) return;
        if (e.intersectionRatio >= 0.5) {
          o.cap.classList.add('in'); // captions fade in once and stay
          if (o.v && !o.user && o.started) play(o.v);
        } else if (o.v && !o.v.paused) {
          o.v.pause();
        }
      });
    }, { threshold: [0, 0.5] });
    var ioNear = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var o = sceneOf(e.target);
        if (o && o.v) o.v.preload = 'auto';
        ioNear.unobserve(e.target);
      });
    }, { rootMargin: '400px' });
    scenes.forEach(function (o) { ioPlay.observe(o.plate); ioNear.observe(o.plate); });
  } else {
    scenes.forEach(function (o) { o.cap.classList.add('in'); });
  }

  // ---- Copy buttons ----
  var live = $('live'), resetTimer;
  function copied(btn) {
    btn.textContent = 'Copied';
    live.textContent = '';
    setTimeout(function () { live.textContent = 'Copied'; }, 30);
    clearTimeout(resetTimer);
    resetTimer = setTimeout(function () { btn.textContent = 'Copy'; live.textContent = ''; }, 2000);
  }
  all('.cp').forEach(function (b) {
    b.addEventListener('click', function () {
      var txt = b.parentNode.querySelector('code').textContent;
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (err) { /* nothing else to try */ }
        document.body.removeChild(ta);
        copied(b);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { copied(b); }, fallback);
      } else {
        fallback();
      }
    });
  });

  // ---- Re-measure after load and on resize ----
  window.addEventListener('load', function () { place(); if (!reduce) frame(); });
  var t;
  window.addEventListener('resize', function () {
    clearTimeout(t);
    t = setTimeout(function () {
      build().forEach(function (it) { it.p.style.strokeDasharray = 'none'; });
      if (!reduce) frame();
    }, 80);
  });
})();
