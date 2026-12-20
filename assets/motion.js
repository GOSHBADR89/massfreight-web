(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const top = document.querySelector('.top');
  const menu = top?.querySelector('.menu');
  if (!menu) return;
  const links = top.querySelector('.links');

  // On small screens the same CTA moves to the thumb zone after the hero.
  const mobile = matchMedia('(max-width: 699px)');
  const heroActions = document.querySelector('.hero .actions');
  const final = document.querySelector('.final');
  const price = document.getElementById('price');
  let frame = 0;

  function setMenu(open) {
    menu.setAttribute('aria-expanded', String(open));
    requestUpdate();
  }

  menu.hidden = false;
  menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  links.addEventListener('click', () => setMenu(false));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      menu.focus();
    }
  });
  for (const type of ['pointerdown', 'focusin']) {
    document.addEventListener(type, event => {
      if (!top.contains(event.target) && menu.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
      }
    });
  }

  const tour = document.querySelector('.tour');
  if (tour) {
    const controls = tour.querySelector('.selectors');
    const buttons = controls.querySelectorAll('button');
    function select(active) {
      for (const button of buttons) {
        const selected = button === active;
        button.setAttribute('aria-pressed', String(selected));
        document.getElementById(button.getAttribute('aria-controls')).hidden = !selected;
      }
      requestUpdate();
    }
    for (const button of buttons) button.addEventListener('click', () => select(button));
    select(buttons[0]);
    controls.hidden = false;
    tour.classList.add('is-ready');
  }

  // Keep each original screenshot in its frame, even in the full-size view.
  const viewer = document.querySelector('.viewer');
  if (viewer && typeof viewer.showModal === 'function') {
    const preview = viewer.querySelector('.preview');
    for (const phone of document.querySelectorAll('.phone')) {
      const zoom = document.createElement('button');
      zoom.type = 'button';
      zoom.className = 'zoom';
      zoom.setAttribute('aria-label', 'Enlarge screenshot: ' + phone.querySelector('img').alt);
      zoom.setAttribute('aria-haspopup', 'dialog');
      zoom.addEventListener('click', () => {
        const copy = phone.cloneNode(true);
        copy.querySelector('button').remove();
        copy.querySelector('img').loading = 'eager';
        preview.replaceChildren(copy);
        viewer.showModal();
        viewer.scrollTop = 0;
        document.documentElement.classList.add('viewing');
      });
      phone.append(zoom);
    }
    viewer.querySelector('.close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('click', event => {
      if (event.target === viewer) viewer.close();
    });
    viewer.addEventListener('close', () => {
      document.documentElement.classList.remove('viewing');
      preview.replaceChildren();
    });
  }

  // Presentation only. The original inline calculator updates every monetary value.
  if (price) {
    const range = document.getElementById('range');
    const slider = range.closest('.slider');
    const net = document.getElementById('o-net');
    let pulse;
    function fill() {
      const portion = (range.valueAsNumber - Number(range.min)) / (range.max - range.min);
      slider.style.setProperty('--fill', String(portion));
    }
    function feedback() {
      if (reduce.matches || !net.animate) return;
      if (pulse) pulse.cancel();
      pulse = net.animate([
        { opacity: .72, transform: 'translateY(3px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 190, easing: 'ease-out' });
    }
    fill();
    for (const control of [price, range]) {
      control.addEventListener('input', fill);
      control.addEventListener('change', feedback);
    }
    price.addEventListener('focus', requestUpdate);
    price.addEventListener('blur', requestUpdate);
    for (const button of document.querySelectorAll('.seg button')) {
      button.addEventListener('click', feedback);
    }
  }

  const visible = new Map();
  const canObserve = 'IntersectionObserver' in window;
  const layers = document.querySelectorAll('[data-parallax]');
  if (canObserve) {
    const reveal = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        // Deep links and large scroll jumps should be readable right away.
        if (entry.boundingClientRect.top > innerHeight * .35) entry.target.classList.add('revealed');
        reveal.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px 12px' });
    for (const node of document.querySelectorAll('.section [data-reveal], .final [data-reveal]')) reveal.observe(node);
    const depth = new IntersectionObserver(entries => {
      for (const {target, isIntersecting} of entries) {
        if (isIntersecting) visible.set(target, Number(target.dataset.parallax));
        else visible.delete(target);
      }
      requestUpdate();
    }, { rootMargin: '80px' });
    for (const layer of layers) depth.observe(layer);
  }

  // Batch geometry reads before writes. Read untransformed parents so offsets never feed back.
  function update() {
    frame = 0;
    const dock = mobile.matches && menu.getAttribute('aria-expanded') !== 'true'
      && document.activeElement !== price && innerHeight > 450
      && heroActions.getBoundingClientRect().bottom <= top.offsetHeight
      && final.getBoundingClientRect().top > innerHeight;
    const offsets = [];
    if (!reduce.matches) {
      for (const [layer, speed] of visible) {
        const box = layer.parentElement.getBoundingClientRect();
        const distance = innerHeight / 2 - box.top - box.height / 2;
        const limit = mobile.matches ? 6 : 15;
        offsets.push([layer, Math.max(-limit, Math.min(limit, distance * speed))]);
      }
    }
    top.classList.toggle('docked', dock);
    for (const [layer, y] of offsets) layer.style.transform = 'translate3d(0,' + y.toFixed(2) + 'px,0)';
  }
  function requestUpdate() {
    if (!frame) frame = requestAnimationFrame(update);
  }
  reduce.addEventListener('change', () => {
    if (reduce.matches) for (const layer of layers) layer.style.removeProperty('transform');
    requestUpdate();
  });
  addEventListener('scroll', requestUpdate, { passive: true });
  addEventListener('resize', requestUpdate);
  addEventListener('pageshow', requestUpdate);
  requestUpdate();
})();
