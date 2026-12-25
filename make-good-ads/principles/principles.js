(() => {
  const index = document.querySelector('.principle-index');
  const button = index.querySelector('button');
  const label = button.querySelector('span');
  const list = index.querySelector('#principle-links');
  const mobile = matchMedia('(max-width: 720px)');
  const entries = Array.from(list.querySelectorAll('a'), link => ({
    link, target: document.getElementById(link.hash.slice(1))
  }));
  let current;

  function revealLink() {
    if (!current || !list.clientHeight) return;
    const rect = current.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    if (rect.top < bounds.top) list.scrollTop += rect.top - bounds.top;
    if (rect.bottom > bounds.bottom) list.scrollTop += rect.bottom - bounds.bottom;
  }

  function update() {
    const threshold = button.offsetHeight + 48;
    let active;
    for (const {link, target} of entries) {
      if (target.getBoundingClientRect().top > threshold) break;
      active = link;
    }
    // The sources section can be too short to reach the top of a tall screen.
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1) {
      active = entries[entries.length - 1].link;
    }
    if (current === active) return;
    current?.removeAttribute('aria-current');
    current = active;
    current?.setAttribute('aria-current', 'location');
    label.textContent = current?.textContent || '';
    if (!mobile.matches) revealLink();
  }

  function close() {
    button.setAttribute('aria-expanded', 'false');
  }

  function resize() {
    button.hidden = !mobile.matches;
    close();
    update();
    revealLink();
  }

  index.classList.add('enhanced');
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-expanded') === 'true') return close();
    // Keep the entire menu reachable even when opened below the introduction.
    if (index.getBoundingClientRect().top > 0) index.scrollIntoView();
    button.setAttribute('aria-expanded', 'true');
    revealLink();
  });
  list.addEventListener('click', event => {
    if (event.target.closest('a')) close();
  });
  index.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      close();
      button.focus();
    }
  });
  for (const event of ['pointerdown', 'focusin']) {
    document.addEventListener(event, e => {
      if (!index.contains(e.target)) close();
    });
  }
  mobile.addEventListener('change', resize);
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  window.addEventListener('pageshow', update);
  document.fonts.ready.then(update);
  resize();
})();
