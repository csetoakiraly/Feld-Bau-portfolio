/*
 * Scroll-driven motion. No libraries.
 * - reveals: elements fade / rise / unmask when they enter the viewport
 * - scroll progress: elements get --p (0..1) while they cross the viewport, CSS turns it into parallax
 * - process: the "A megrendelés menete" track is pinned and moves sideways while the page scrolls
 * The <html> element gets the "motion" class from an inline script in <head> (skipped for reduced motion),
 * so nothing is hidden when JavaScript or motion is off.
 */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  root.classList.add('motion-ready');

  var vh = window.innerHeight;
  var vw = window.innerWidth;

  /* ---------- Split headings into words ---------- */
  var HEADINGS = 'h1, .section-head h2, .prose > h2, .split h2, .contact-band h2, .process__head h2, .section--dark > .wrap > h3, .section > .wrap > h3';
  document.querySelectorAll(HEADINGS).forEach(function (h) {
    if (h.dataset.split) return;
    h.dataset.split = '1';
    var words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map(function (w, i) {
      return '<span class="w" aria-hidden="true"><span style="--i:' + i + '">' + w + '</span></span>';
    }).join(' ');
    h.classList.add('rv-words');
  });

  /* Quote: each word lights up with scroll */
  document.querySelectorAll('.statement blockquote p').forEach(function (p) {
    var words = p.textContent.trim().split(/\s+/);
    p.setAttribute('aria-label', p.textContent.trim());
    p.innerHTML = words.map(function (w, i) {
      return '<span aria-hidden="true" style="--i:' + i + '">' + w + '</span>';
    }).join(' ');
    p.style.setProperty('--n', words.length);
    p.closest('blockquote').classList.add('sc', 'scrub-words');
  });

  /* ---------- Mark reveal targets ---------- */
  var UP = [
    '.lead', '.hero__actions', '.facts > div', '.section-head p', '.prose__body > *', '.split__text > :not(h2)',
    '.index li', '.statement__text p', '.contact-band__intro > :not(h2)', '.contact-band__list li',
    '.mosaic-foot', '.gallery-foot', '.strip-foot', '.crumbs', '.filters', '.contact__info', '.contact__form',
    '.pstep__text > *'
  ].join(',');
  var IMG = ['.hero__img', '.split__img', '.banner', '.strip figure', '.mosaic a', '.pstep__img', '.pstep__inset'].join(',');
  var GAL = '.gallery a';

  document.querySelectorAll(UP).forEach(function (el) { el.classList.add('rv-up'); });
  document.querySelectorAll(IMG).forEach(function (el) { el.classList.add('rv-img'); });
  document.querySelectorAll(GAL).forEach(function (el) { el.classList.add('rv-gal'); });

  /* Parallax inside image frames */
  document.querySelectorAll('.hero__img, .split__img, .banner, .strip figure, .mosaic a').forEach(function (el) {
    el.classList.add('px', 'sc');
  });
  document.querySelectorAll('.marquee, .hero').forEach(function (el) { el.classList.add('sc'); });

  // The moving photo needs a clipping frame of its own, so a caption under it is never covered.
  document.querySelectorAll('.px').forEach(function (el) {
    var img = el.querySelector('img');
    if (!img) return;
    var parent = img.parentElement;
    if (parent === el && el.querySelector('figcaption')) {
      var frame = document.createElement('span');
      frame.className = 'px-frame';
      img.parentNode.insertBefore(frame, img);
      frame.appendChild(img);
    } else {
      parent.classList.add('px-frame');
    }
  });

  /* ---------- Reveal on enter, staggered per batch ---------- */
  var io = new IntersectionObserver(function (entries) {
    // Already scrolled past (e.g. the browser restored the scroll position): show at once.
    entries.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.bottom < 0) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
    var entering = entries.filter(function (e) { return e.isIntersecting; }).map(function (e) { return e.target; });
    entering.sort(function (a, b) {
      return (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) ? -1 : 1;
    });
    entering.forEach(function (el, i) {
      el.style.setProperty('--d', Math.min(i * 0.08, 0.6) + 's');
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });

  document.querySelectorAll('.rv-up, .rv-img, .rv-gal, .rv-words').forEach(function (el) { io.observe(el); });

  // The gallery filter hides/shows items; make sure shown ones are visible.
  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.rv-gal:not(.is-in)').forEach(function (el) {
        if (!el.hidden) { io.unobserve(el); io.observe(el); }
      });
    });
  });

  /* ---------- Scroll progress (--p) for parallax and scrubbed effects ---------- */
  var scrubbed = Array.prototype.slice.call(document.querySelectorAll('.sc'));
  var visible = new Set();
  var vio = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target); });
    requestTick();
  }, { rootMargin: '20% 0px 20% 0px' });
  scrubbed.forEach(function (el) { vio.observe(el); });

  /* ---------- Pinned horizontal process ---------- */
  var proc = document.querySelector('.process');
  var track = proc && proc.querySelector('.process__track');
  var panels = track ? Array.prototype.slice.call(track.children) : [];
  var bar = proc && proc.querySelector('.process__bar span');
  var counter = proc && proc.querySelector('.process__count b');
  var pinned = false;
  var travel = 0;

  function setupProcess() {
    if (!proc) return;
    pinned = vw > 860 && vh > 560;
    proc.classList.toggle('is-pinned', pinned);
    if (pinned) {
      travel = Math.max(0, track.scrollWidth - vw);
      proc.style.height = (travel * 0.8 + vh * 1.1) + 'px';
    } else {
      proc.style.height = '';
      track.style.transform = '';
    }
  }

  function updateProcess() {
    if (!pinned) return;
    var r = proc.getBoundingClientRect();
    var span = r.height - vh;
    var p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    track.style.transform = 'translate3d(' + (-p * travel).toFixed(1) + 'px,0,0)';
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var cur = 0;
    var best = Infinity;
    panels.forEach(function (el, i) {
      var b = el.getBoundingClientRect();
      var c = b.left + b.width / 2;
      var x = (c - vw / 2) / vw;
      el.style.setProperty('--x', x.toFixed(4));
      el.style.setProperty('--o', Math.min(1, Math.max(0, 1 - Math.max(0, Math.abs(x) - 0.25) * 2.4)).toFixed(3));
      if (Math.abs(x) < best) { best = Math.abs(x); cur = i; }
    });
    if (counter) counter.textContent = String(cur + 1).padStart(2, '0');
  }

  /* ---------- Header: hide while scrolling down, show when scrolling up ---------- */
  var header = document.querySelector('.site-header');
  var lastY = window.scrollY;

  function updateHeader() {
    var y = window.scrollY;
    if (!header) return;
    var navOpen = document.getElementById('nav') && document.getElementById('nav').classList.contains('is-open');
    if (y > 160 && y > lastY + 4 && !navOpen) header.classList.add('is-hidden');
    else if (y < lastY - 4 || y <= 160) header.classList.remove('is-hidden');
    header.classList.toggle('is-scrolled', y > 10);
    lastY = y;
  }

  /* ---------- Frame loop, only when something changed ---------- */
  var ticking = false;
  function requestTick() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }
  function frame() {
    ticking = false;
    visible.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var p = (vh - r.top) / (vh + r.height);
      el.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
    });
    updateProcess();
    updateHeader();
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () {
    vh = window.innerHeight;
    vw = window.innerWidth;
    setupProcess();
    requestTick();
  });
  window.addEventListener('load', function () { setupProcess(); requestTick(); });
  setupProcess();
  requestTick();

  /* ---------- Floating preview on the "Amit készítünk" list (mouse only) ---------- */
  var list = document.querySelector('.index');
  if (list && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var prev = document.createElement('div');
    prev.className = 'hover-preview';
    prev.setAttribute('aria-hidden', 'true');
    prev.innerHTML = '<img alt="">';
    document.body.appendChild(prev);
    var pimg = prev.querySelector('img');
    var tx = 0, ty = 0, cx = 0, cy = 0, running = false;
    function follow() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      prev.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      if (running) requestAnimationFrame(follow);
    }
    list.querySelectorAll('a').forEach(function (a) {
      var thumb = a.querySelector('img');
      a.addEventListener('mouseenter', function (e) {
        if (!thumb) return;
        var src = thumb.getAttribute('src').replace(/-s\.jpg$/, '-m.jpg');
        pimg.src = src;
        tx = cx = e.clientX + 24;
        ty = cy = e.clientY - 160;
        prev.classList.add('is-on');
        if (!running) { running = true; requestAnimationFrame(follow); }
      });
      a.addEventListener('mousemove', function (e) { tx = e.clientX + 24; ty = e.clientY - 160; });
      a.addEventListener('mouseleave', function () { prev.classList.remove('is-on'); running = false; });
    });
    list.classList.add('has-preview');
  }
})();
