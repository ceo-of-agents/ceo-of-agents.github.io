(function () {
  'use strict';

  var DL = 'https://github.com/ceo-of-agents/ceo-of-agents-desktop/releases/latest';

  // Returns 'windows', 'mac', 'mobile' (phone or tablet) or 'other'.
  function detect(nav) {
    var ua = nav.userAgent || '';
    var p = (nav.userAgentData && nav.userAgentData.platform) || ua;
    if (/Android|iPhone|iPad/.test(p + ' ' + ua)) return 'mobile';
    if (/Windows/.test(p)) return 'windows';
    if (/Mac/i.test(p)) return nav.maxTouchPoints > 1 ? 'mobile' : 'mac';
    return 'other';
  }

  if (typeof module === 'object' && module.exports) {
    module.exports = { detect: detect };
    return;
  }

  // Platform: label the hero button, put the detected card first. Both cards stay visible.
  function setPrimary(btn, on) {
    btn.classList.toggle('btn-primary', on);
    btn.classList.toggle('btn-secondary', !on);
  }
  var os = detect(navigator);
  window.detectPlatform = detect;
  if (os !== 'other') {
    var label = { mac: 'Download for macOS', windows: 'Download for Windows (early)', mobile: 'Get the desktop app' }[os];
    document.querySelectorAll('[data-dl]').forEach(function (a) {
      a.textContent = label;
      a.setAttribute('href', os === 'mobile' ? '#download' : DL);
    });
    var other = document.getElementById('other');
    if (other && os !== 'mobile') other.hidden = false;
    var line = document.getElementById('mobile-line');
    if (line && os === 'mobile') line.hidden = false;
    var mac = document.getElementById('card-mac');
    var win = document.getElementById('card-win');
    if (os === 'windows' && mac && win) {
      mac.parentNode.insertBefore(win, mac);
      setPrimary(win.querySelector('.btn'), true);
      setPrimary(mac.querySelector('.btn'), false);
    }
  }

  // Copy buttons
  var live = document.getElementById('live');
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.hidden = false;
    var timer;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () {
        btn.textContent = 'Copied';
        if (live) live.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.textContent = 'Copy';
          if (live) live.textContent = '';
        }, 2000);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {});
      }
    });
  });

  // Clips: autoplay only when on screen and motion is allowed
  var motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  var clips = document.querySelectorAll('video.clip-video');
  var visible = new WeakMap();
  var userPaused = new WeakMap();

  function sync(v) {
    var want = motion.matches && visible.get(v) && !userPaused.get(v);
    if (want && v.paused) {
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
    } else if (!want && !v.paused) {
      v.pause();
    }
  }

  clips.forEach(function (v) {
    v.removeAttribute('controls');
    var btn = v.closest('.clip').querySelector('.toggle');
    if (!btn) return;
    btn.hidden = false;
    function label() {
      btn.textContent = v.paused ? 'Play' : 'Pause';
      btn.setAttribute('aria-label', (v.paused ? 'Play' : 'Pause') + ' animation');
    }
    label();
    v.addEventListener('play', label);
    v.addEventListener('pause', label);
    btn.addEventListener('click', function () {
      if (v.paused) {
        userPaused.set(v, false);
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        userPaused.set(v, true);
        v.pause();
      }
    });
  });

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        visible.set(e.target, e.isIntersecting);
        sync(e.target);
      });
    }, { threshold: 0.5 });
    clips.forEach(function (v) { io.observe(v); });

    // The hq line draws one step at a time, once, when the step's text is on screen
    if (motion.matches) {
      var root = document.documentElement;
      root.classList.add('anim');
      var so = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.closest('.step').classList.add('in');
          so.unobserve(e.target);
        });
      }, { threshold: 0.3 });
      document.querySelectorAll('.step-text').forEach(function (t) { so.observe(t); });
    }
  }
  var onChange = function () { clips.forEach(sync); };
  if (motion.addEventListener) motion.addEventListener('change', onChange);
  else if (motion.addListener) motion.addListener(onChange);
})();
