// Uvigo site motion. No libraries: IntersectionObserver + one rAF-throttled scroll loop that only
// writes `transform` (GPU-composited), so it stays smooth on phones. Reduced-motion users get the
// final state with no animation.
(function () {
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Header: transparent over the dark hero, solid once you scroll past it.
  var top = document.querySelector('.top');
  var hero = document.querySelector('[data-hero]');
  function header() {
    if (!top || !hero) return;
    top.classList.toggle('solid', hero.getBoundingClientRect().bottom < 70);
  }

  // One-shot "in view" helper.
  function onView(els, cb, opts) {
    if (!hasIO) { els.forEach(cb); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { cb(e.target); io.unobserve(e.target); } });
    }, opts || { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    els.forEach(function (el) { io.observe(el); });
  }

  // Map routes and the payment timeline draw themselves when they come into view.
  onView($('[data-draw]'), function (el) { el.classList.add('drawn'); }, { threshold: 0.35 });

  // Count-up numbers: <span data-count="351">351</span>
  function countUp(el) {
    var end = parseFloat(el.getAttribute('data-count')); var dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    if (reduce) { el.textContent = end.toFixed(dec); return; }
    var t0 = null, dur = 1400;
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / dur); k = 1 - Math.pow(1 - k, 3);
      el.textContent = (end * k).toFixed(dec); if (k < 1) requestAnimationFrame(step); }
    el.textContent = (0).toFixed(dec); requestAnimationFrame(step);
  }
  onView($('[data-count]'), countUp, { threshold: 0.6 });

  // Card spotlight follows the pointer (desktop only).
  if (window.matchMedia('(hover: hover)').matches) {
    $('.card').forEach(function (c) {
      c.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    });
  }

  // Product tour: the sticky phone shows the screen for the step in the middle of the viewport.
  var steps = $('.tour .step');
  var shots = $('.tour .pin .screens img');
  if (steps.length && hasIO) {
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        var i = steps.indexOf(e.target);
        steps.forEach(function (s, j) { s.classList.toggle('on', j === i); });
        shots.forEach(function (s, j) { s.classList.toggle('on', j === i); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(function (s) { tio.observe(s); });
  } else { steps.forEach(function (s) { s.classList.add('on'); }); }

  header();
  window.addEventListener('scroll', function () { requestAnimationFrame(header); }, { passive: true });

  if (reduce || !hasIO) return;
  doc.classList.add('motion');

  // Scroll reveal, staggered within a row.
  var items = $('[data-reveal]');
  items.forEach(function (el) {
    var sib = el.parentElement ? $(':scope > [data-reveal]', el.parentElement) : [];
    var i = sib.indexOf(el);
    if (i > 0) el.style.transitionDelay = Math.min(i, 5) * 90 + 'ms';
  });
  onView(items, function (el) {
    el.classList.add('in');
    setTimeout(function () { el.style.transitionDelay = ''; el.classList.add('done'); }, 1400);
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });

  // Parallax: [data-parallax="0.12"] drifts at a fraction of scroll speed; half as much on phones.
  var layers = $('[data-parallax]');
  if (!layers.length) return;
  var small = window.matchMedia('(max-width: 900px)');
  var visible = new Set(), ticking = false;
  var vio = new IntersectionObserver(function (es) {
    es.forEach(function (e) { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); }); req();
  }, { rootMargin: '25% 0px 25% 0px' });
  layers.forEach(function (el) { vio.observe(el); });
  function update() {
    ticking = false;
    var vh = window.innerHeight, k = small.matches ? 0.5 : 1;
    visible.forEach(function (el) {
      var sp = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      var r = el.getBoundingClientRect();
      var off = (r.top + r.height / 2 - vh / 2) * sp * k;
      el.style.transform = 'translate3d(0,' + (-off).toFixed(1) + 'px,0)';
    });
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', req, { passive: true });
  req();
})();
