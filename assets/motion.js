// Uvigo landing motion: scroll reveal + light parallax.
// No libraries. Uses IntersectionObserver and one rAF-throttled scroll handler that only
// writes `transform` (GPU-composited), so it stays smooth on phones.
// Everything is skipped for people who ask for reduced motion.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  if (reduce || !('IntersectionObserver' in window)) return;
  root.classList.add('motion');

  // 1) Scroll reveal: elements fade and rise in once, cards in a row are staggered.
  var items = document.querySelectorAll('[data-reveal]');
  items.forEach(function (el) {
    var group = el.parentElement ? el.parentElement.querySelectorAll(':scope > [data-reveal]') : [];
    var i = Array.prototype.indexOf.call(group, el);
    if (i > 0) el.style.transitionDelay = Math.min(i, 4) * 80 + 'ms';
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        var el = e.target;
        el.classList.add('in'); io.unobserve(el);
        // After the entrance, drop the stagger delay so hover feels instant.
        setTimeout(function () { el.style.transitionDelay = ''; el.classList.add('done'); }, 1300);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });

  // 2) Parallax: [data-parallax="0.12"] moves at a fraction of the scroll speed.
  // Smaller on phones so nothing drifts off its section.
  var layers = Array.prototype.slice.call(document.querySelectorAll('[data-parallax]'));
  if (!layers.length) return;
  var mobile = window.matchMedia('(max-width: 880px)');
  var ticking = false;
  var visible = new Set();
  var vo = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); });
    request();
  }, { rootMargin: '20% 0px 20% 0px' });
  layers.forEach(function (el) { vo.observe(el); });

  function update() {
    ticking = false;
    var vh = window.innerHeight;
    var scale = mobile.matches ? 0.5 : 1;
    visible.forEach(function (el) {
      var speed = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      var r = el.getBoundingClientRect();
      // 0 when the element's centre is at the viewport centre.
      var offset = (r.top + r.height / 2 - vh / 2) * speed * scale;
      el.style.transform = 'translate3d(0,' + (-offset).toFixed(1) + 'px,0)';
    });
  }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', request, { passive: true });
  request();
})();
