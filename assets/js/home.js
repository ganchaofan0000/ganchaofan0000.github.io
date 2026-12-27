(() => {
  const root = document.documentElement;
  const nav = document.querySelector('#navigation');
  const menu = document.querySelector('.menu');
  const theme = document.querySelector('.theme');
  const links = [...nav.querySelectorAll('a')];
  const sections = links.map(link => document.querySelector(link.hash));
  document.querySelector('.controls').hidden = false;

  theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  theme.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    if (dark) root.dataset.theme = 'dark';
    else delete root.dataset.theme;
    theme.setAttribute('aria-pressed', dark);
    try { localStorage.setItem('appearance', dark ? 'dark' : 'light'); } catch {}
  });

  function toggleMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    menu.querySelector('use').setAttribute('href', open ? '#i-close' : '#i-menu');
  }
  menu.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    toggleMenu(open);
    if (open) links[0].focus({ preventScroll: true });
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !menu.contains(event.target)) toggleMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.querySelector('.bar').addEventListener('focusout', event => {
    if (!event.currentTarget.contains(event.relatedTarget)) toggleMenu(false);
  });

  // Track the section under the header, including short sections near the end.
  function updateLocation() {
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    const threshold = nav.parentElement.offsetHeight + 52;
    let current = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= threshold || atEnd) current = index;
    });
    if (!links[current].hasAttribute('aria-current')) {
      nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
      links[current].setAttribute('aria-current', 'location');
    }
  }
  window.addEventListener('scroll', updateLocation, { passive: true });
  window.addEventListener('resize', updateLocation);
  window.addEventListener('load', updateLocation);

  const more = document.querySelector('button.more');
  if (more) {
    const older = document.querySelectorAll('#timeline li:nth-child(n + 4)');
    function showNews(expanded) {
      older.forEach(row => row.hidden = !expanded);
      more.setAttribute('aria-expanded', expanded);
      more.querySelector('span').textContent = expanded ? 'Show less' : 'View all news';
    }
    more.hidden = false;
    showNews(false);
    more.addEventListener('click', () => showNews(more.getAttribute('aria-expanded') !== 'true'));
  }

  const comparison = document.querySelector('.compare input');
  if (comparison) {
    const preview = comparison.parentElement;
    const left = preview.querySelector('.left');
    const right = preview.querySelector('.right');
    const update = () => {
      const value = comparison.valueAsNumber;
      const width = preview.clientWidth;
      left.hidden = width * value / 100 < 68;
      right.hidden = width * (100 - value) / 100 < 108;
      preview.style.setProperty('--position', value + '%');
      comparison.setAttribute('aria-valuetext', value + '% CFG, ' + (100 - value) + '% CFG with DG');
    };
    comparison.hidden = false;
    comparison.addEventListener('input', update);
    new ResizeObserver(update).observe(preview);
    update();
  }

  for (const project of document.querySelectorAll('.project')) {
    const dialog = project.querySelector('dialog');
    if (!dialog.showModal) continue;
    const actions = project.querySelector('.resources').cloneNode(true);
    actions.querySelector('button').remove();
    dialog.append(actions);
    project.querySelectorAll('[aria-haspopup="dialog"]').forEach(button => {
      button.hidden = false;
      button.addEventListener('click', () => {
        dialog.showModal();
        dialog.scrollTop = 0;
      });
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  }
  updateLocation();
})();
