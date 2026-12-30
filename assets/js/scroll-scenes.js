(() => {
  let items = [], frame = 0, ready = false;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const states = new WeakMap();
  const header = document.querySelector('.topbar');
  function collect() {
    document.querySelectorAll('.project-card').forEach(card => card.classList.add('motion-item'));
    const sections = [...document.querySelectorAll('main > section')];
    items = [...document.querySelectorAll('main .motion-item')].map(element => {
      const section = element.closest('section');
      const siblings = [...element.parentElement.children].filter(child => child.classList.contains('motion-item'));
      const order = siblings.indexOf(element);
      const side = (sections.indexOf(section) + order) % 2 ? 1 : -1;
      if (!states.has(element)) {
        element.style.setProperty('--motion-opacity', '0');
        element.style.setProperty('--motion-x', side * 48 + 'px');
      }
      return { element, side, order };
    });
    schedule();
  }
  function paint() {
    frame = 0;
    if (!ready) return;
    const top = (header?.getBoundingClientRect().bottom || 0) + 10;
    const bottom = window.innerHeight - 24;
    const distance = window.innerWidth < 600 ? 34 : 58;
    const active = document.activeElement;
    // Horizontal translation keeps vertical measurements stable during animation.
    const updates = items.map(item => {
      const { element } = item;
      const box = element.getBoundingClientRect();
      const previous = states.get(element);
      const margin = previous === 'visible' ? 0 : 16;
      let state = box.bottom <= top + margin ? 'above' : box.top >= bottom - margin ? 'below' : 'visible';
      if ((reducedMotion.matches && document.documentElement.dataset.motion !== 'full') || element === active || element.contains(active)) state = 'visible';
      return { ...item, state, previous };
    });
    updates.forEach(({ element, side, order, state, previous }) => {
      if (state === previous) return;
      const visible = state === 'visible';
      element.style.setProperty('--motion-opacity', visible ? '1' : '0');
      element.style.setProperty('--motion-x', (visible ? 0 : side * distance * (state === 'above' ? -1 : 1)) + 'px');
      element.style.setProperty('--motion-duration', visible ? '560ms' : '300ms');
      element.style.setProperty('--motion-delay', visible ? (order % 3) * 28 + 'ms' : '0ms');
      states.set(element, state);
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(paint); }
  function start() {
    if (ready) return;
    collect();
    document.documentElement.classList.add('motion-ready');
    requestAnimationFrame(() => { ready = true; schedule(); });
  }
  window.addEventListener('tinellab-boot-ready', start, { once: true });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  document.addEventListener('focusin', schedule);
  document.addEventListener('focusout', schedule);
  reducedMotion.addEventListener('change', schedule);
  const grid = document.querySelector('#project-grid');
  if (grid) new MutationObserver(collect).observe(grid, { childList: true });
  const main = document.querySelector('main');
  if (main) new ResizeObserver(schedule).observe(main);
  setTimeout(start, 6500);
})();
