/* Nav behaviour, shared by index.html and projects.html.

   The nav mixes in-page anchors with cross-page links, so a link opts into
   scroll-spy by naming the section it represents:
     href="#about"                        -> spies on #about
     href="projects.html" data-spy="..."  -> navigates away, but still lights up
                                             while that section is on screen
   A link marked .is-active in the markup (the current page) stays put unless a
   spied section takes over. */

(function () {
  const wrap = document.querySelector('.nav-wrap');
  if (!wrap) return;

  /* ---- nav compresses into the brand icon once the page scrolls;
     clicking the icon while compact re-expands it (pinned open until
     the next scroll, so it doesn't stay open forever) ---- */
  const brand = wrap.querySelector('.nav__brand');
  let pinned = false;

  const updateCompact = () => {
    wrap.classList.toggle('is-compact', window.scrollY > 60 && !pinned);
  };
  window.addEventListener('scroll', () => {
    pinned = false;
    updateCompact();
  }, { passive: true });
  updateCompact();

  if (brand) {
    brand.addEventListener('click', (e) => {
      if (wrap.classList.contains('is-compact')) {
        e.preventDefault();
        pinned = true;
        updateCompact();
      }
    });
  }

  /* ---- scroll-spy over whichever sections exist on this page ---- */
  const links = Array.from(wrap.querySelectorAll('.nav__link'));
  const pairs = links
    .map((link) => {
      const href = link.getAttribute('href') || '';
      const id = link.dataset.spy || (href.startsWith('#') ? href.slice(1) : null);
      const section = id && document.getElementById(id);
      return section ? { link, section } : null;
    })
    .filter(Boolean);

  if (!pairs.length) return;

  const setActive = (link) => {
    links.forEach((l) => l.classList.toggle('is-active', l === link));
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const match = pairs.find((pair) => pair.section === visible.target);
      if (match) setActive(match.link);
    },
    { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] }
  );

  pairs.forEach((pair) => observer.observe(pair.section));
})();
