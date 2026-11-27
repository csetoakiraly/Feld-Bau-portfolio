(function () {
  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? 'Bezár' : 'Menü';
    });
  }

  // Gallery filter (galeria.html)
  var filters = document.querySelectorAll('[data-filter]');
  function applyFilter(cat, updateHash) {
    var known = false;
    filters.forEach(function (b) { if (b.dataset.filter === cat) known = true; });
    if (!known) cat = 'all';
    filters.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.filter === cat ? 'true' : 'false'); });
    document.querySelectorAll('#galeria a[data-cat]').forEach(function (a) {
      a.hidden = cat !== 'all' && a.dataset.cat !== cat;
    });
    if (updateHash) history.replaceState(null, '', cat === 'all' ? location.pathname : '#' + cat);
  }
  if (filters.length) {
    filters.forEach(function (b) {
      b.addEventListener('click', function () { applyFilter(b.dataset.filter, true); });
    });
    applyFilter(location.hash.slice(1) || 'all', false);
    window.addEventListener('hashchange', function () { applyFilter(location.hash.slice(1) || 'all', false); });
  }

  // Lightbox
  var links = Array.prototype.slice.call(document.querySelectorAll('a[data-lb]'));
  if (links.length) {
    var box = document.createElement('div');
    box.className = 'lb';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Kép nagyítva');
    box.innerHTML =
      '<img alt="">' +
      '<button class="lb__close" type="button">Bezár ✕</button>' +
      '<button class="lb__prev" type="button" aria-label="Előző kép">‹</button>' +
      '<button class="lb__next" type="button" aria-label="Következő kép">›</button>' +
      '<div class="lb__count"></div>';
    document.body.appendChild(box);
    var img = box.querySelector('img');
    var count = box.querySelector('.lb__count');
    var list = [];
    var i = 0;
    var lastFocus = null;

    function show(n) {
      i = (n + list.length) % list.length;
      var a = list[i];
      img.src = a.getAttribute('href');
      var thumb = a.querySelector('img');
      img.alt = thumb ? thumb.alt : '';
      count.textContent = (i + 1) + ' / ' + list.length;
    }
    function open(a) {
      list = links.filter(function (l) { return !l.hidden && l.offsetParent !== null; });
      lastFocus = document.activeElement;
      box.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      show(list.indexOf(a));
      box.querySelector('.lb__close').focus();
    }
    function close() {
      box.classList.remove('is-open');
      document.body.style.overflow = '';
      img.removeAttribute('src');
      if (lastFocus) lastFocus.focus();
    }

    links.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        open(a);
      });
    });
    box.querySelector('.lb__close').addEventListener('click', close);
    box.querySelector('.lb__prev').addEventListener('click', function () { show(i - 1); });
    box.querySelector('.lb__next').addEventListener('click', function () { show(i + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(i - 1);
      else if (e.key === 'ArrowRight') show(i + 1);
    });
    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(dx < 0 ? i + 1 : i - 1);
      x0 = null;
    });
  }

  // GitHub Pages cannot run kuldes.php, so there the form opens the visitor's mail app instead.
  var form = document.querySelector('form.form');
  if (form && /github\.io$/.test(location.hostname)) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var body = 'Név: ' + f.nev.value + '\nTelefon: ' + f.telefon.value + '\nE-mail: ' + f.email.value + '\n\n' + f.uzenet.value;
      location.href = 'mailto:info@classic-design.hu?subject=' + encodeURIComponent('Ajánlatkérés: ' + f.tema.value) +
        '&body=' + encodeURIComponent(body);
    });
  }

  // Contact form result (kuldes.php redirects back with ?ok=1 or ?hiba=1)
  var q = location.search;
  if (q.indexOf('ok=1') > -1 && document.getElementById('form-ok')) document.getElementById('form-ok').classList.add('is-visible');
  if (q.indexOf('hiba=1') > -1 && document.getElementById('form-err')) document.getElementById('form-err').classList.add('is-visible');
})();
