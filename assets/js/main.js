// Interaksi web portfolio Morteza Ali
(function () {
  'use strict';
  var root = document.documentElement;

  // ---------- Tema terang/gelap ----------
  document.getElementById('themeToggle').addEventListener('click', function () {
    var dark = root.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
  });

  // ---------- Menu mobile ----------
  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');
  menuBtn.addEventListener('click', function () {
    var open = mobileMenu.classList.toggle('hidden') === false;
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  mobileMenu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      mobileMenu.classList.add('hidden');
      menuBtn.setAttribute('aria-expanded', 'false');
    });
  });

  // ---------- Animasi muncul saat scroll ----------
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  // ---------- Hitung angka kunci ----------
  var fmt = new Intl.NumberFormat('id-ID');
  var counters = document.querySelectorAll('[data-count]');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = +el.dataset.count, suffix = el.dataset.suffix || '', t0 = null;
        co.unobserve(el);
        function step(t) {
          if (!t0) t0 = t;
          var p = Math.min((t - t0) / 1200, 1);
          el.textContent = fmt.format(Math.round(end * (1 - Math.pow(1 - p, 3)))) + suffix;
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  }

  // ---------- Menu aktif sesuai section ----------
  var links = document.querySelectorAll('header .nav-link[href^="#"]');
  var sections = Array.prototype.map.call(links, function (l) { return document.querySelector(l.getAttribute('href')); });
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY + 120, current = null;
    sections.forEach(function (s) { if (s && s.offsetTop <= y) current = s.id; });
    links.forEach(function (l) { l.classList.toggle('active', l.getAttribute('href') === '#' + current); });
    var show = window.scrollY > 600;
    toTop.classList.toggle('opacity-0', !show);
    toTop.classList.toggle('pointer-events-none', !show);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // ---------- Filter proyek ----------
  var filterBtns = document.querySelectorAll('.filter-btn');
  var projects = document.querySelectorAll('.project');
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var f = btn.dataset.filter;
      filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      projects.forEach(function (p) {
        var show = f === 'all' || p.dataset.cat === f;
        p.classList.toggle('hidden', !show);
        if (show) p.classList.add('in');
      });
    });
  });

  // ---------- Lightbox gambar ----------
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  document.querySelectorAll('[data-lightbox]').forEach(function (el) {
    el.addEventListener('click', function () {
      lbImg.src = el.dataset.lightbox;
      lbImg.alt = el.dataset.caption || '';
      lbCap.textContent = el.dataset.caption || '';
      if (typeof lb.showModal === 'function') lb.showModal(); else window.open(el.dataset.lightbox, '_blank');
    });
  });
  document.getElementById('lbClose').addEventListener('click', function () { lb.close(); });
  lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });

  // ---------- Form kontak + validasi ----------
  var EMAIL = 'mortezaali002@gmail.com';
  var WA = '6281211786137';
  var form = document.getElementById('contactForm');
  var status = document.getElementById('formStatus');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function check(input) {
    var v = input.value.trim();
    var ok = v.length >= (+input.getAttribute('minlength') || 1);
    if (input.type === 'email') ok = emailRe.test(v);
    input.classList.toggle('invalid', !ok);
    input.setAttribute('aria-invalid', String(!ok));
    input.parentElement.querySelector('.err').classList.toggle('hidden', ok);
    return ok;
  }
  form.querySelectorAll('.field').forEach(function (f) {
    f.addEventListener('blur', function () { check(f); });
    f.addEventListener('input', function () { if (f.classList.contains('invalid')) check(f); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fields = form.querySelectorAll('.field');
    var valid = true, firstBad = null;
    fields.forEach(function (f) { if (!check(f)) { valid = false; firstBad = firstBad || f; } });
    if (!valid) { firstBad.focus(); return; }

    var d = new FormData(form);
    var via = e.submitter ? e.submitter.value : 'email';
    var body = 'Halo Morteza,\n\n' + d.get('message').trim() + '\n\n' + d.get('name').trim() + ' (' + d.get('email').trim() + ')';
    if (via === 'wa') {
      window.open('https://wa.me/' + WA + '?text=' + encodeURIComponent('*' + d.get('subject').trim() + '*\n\n' + body), '_blank', 'noopener');
      status.textContent = 'WhatsApp dibuka di tab baru. Tinggal tekan kirim.';
    } else {
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent(d.get('subject').trim()) + '&body=' + encodeURIComponent(body);
      status.textContent = 'Aplikasi email dibuka. Tinggal tekan kirim.';
    }
    status.classList.remove('hidden');
    form.reset();
  });

  document.getElementById('year').textContent = new Date().getFullYear();
})();
