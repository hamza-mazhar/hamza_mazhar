// Small enhancements. The page works without this file.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

  // 1. Cursor spotlight: move the radial glow to the pointer.
  const root = document.documentElement;
  let frame = 0;
  window.addEventListener('mousemove', (event) => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      root.style.setProperty('--mx', event.clientX + 'px');
      root.style.setProperty('--my', event.clientY + 'px');
      frame = 0;
    });
  });

  // 2. Mark the section in view in the side menu.
  const links = [...document.querySelectorAll('.nav a')];
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const sections = [...byId.keys()].map((id) => document.getElementById(id)).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          links.forEach((a) => a.removeAttribute('aria-current'));
          byId.get(entry.target.id).setAttribute('aria-current', 'true');
        });
      },
      { rootMargin: '-40% 0px -55% 0px' }
    );
    sections.forEach((section) => spy.observe(section));
  }

  if (calm || !('IntersectionObserver' in window)) return;

  // 3. Fade up, un-blur and slide in each time a block enters the screen; reset once it is fully out.
  const targets = document.querySelectorAll(
    '.intro h1, .intro h2, .intro p, .nav, .social, section:not(#about):not(#contact) > p, .list > li, .cv-link, footer p'
  );
  targets.forEach((el) => el.classList.add('reveal'));
  const reveal = new IntersectionObserver(
    (entries) => {
      let shown = 0;
      entries.forEach((entry) => {
        const el = entry.target;
        if (entry.intersectionRatio >= 0.1) {
          el.style.setProperty('--d', Math.min(shown++, 5) * 90 + 'ms');
          el.classList.add('in');
        } else if (!entry.isIntersecting) {
          el.style.setProperty('--d', '0ms');
          el.classList.remove('in');
        }
      });
    },
    { threshold: [0, 0.1], rootMargin: '0px 0px -8% 0px' }
  );
  targets.forEach((el) => reveal.observe(el));

  // 4. Word by word: text brightens as it scrolls up the screen (About, Contact).
  const paras = [...document.querySelectorAll('#about p, #contact p')];
  const split = (node, words) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.ELEMENT_NODE) return split(child, words);
      if (child.nodeType !== Node.TEXT_NODE) return;
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) return frag.append(part);
        const span = document.createElement('span');
        span.className = 'w';
        span.textContent = part;
        words.push(span);
        frag.append(span);
      });
      child.replaceWith(frag);
    });
  };
  const SPREAD = 6; // how many words are mid-fade at once
  const born = performance.now();
  paras.forEach((p) => {
    p.words = [];
    split(p, p.words);
    p.classList.add('scrub');
    p.intro = p.getBoundingClientRect().top < innerHeight * 0.95; // visible on load: also play once on load
  });

  let busy = 0;
  const paint = () => {
    busy = 0;
    const vh = innerHeight;
    const intro = clamp((performance.now() - born - 250) / 1400, 0, 1);
    paras.forEach((p) => {
      const top = p.getBoundingClientRect().top;
      let progress = clamp((vh * 0.95 - top) / (vh * 0.35), 0, 1);
      if (p.intro && intro < 1) progress = Math.min(progress, 1 - Math.pow(1 - intro, 3));
      const n = p.words.length;
      p.words.forEach((word, i) => {
        const level = clamp(progress * (n + SPREAD) - i, 0, SPREAD) / SPREAD;
        const value = (0.2 + 0.8 * level).toFixed(2);
        if (word.dataset.o !== value) {
          word.dataset.o = value;
          word.style.opacity = value;
        }
      });
    });
    if (performance.now() - born < 2000) schedule();
  };
  const schedule = () => { if (!busy) busy = requestAnimationFrame(paint); };
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  schedule();
})();
