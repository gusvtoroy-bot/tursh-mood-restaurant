// Tursh Mood — premium interaction layer
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(hover: none)').matches;

  // ---- Hero parallax on scroll ----
  function initHeroParallax() {
    const bg = document.getElementById('hero-bg');
    if (!bg || reduceMotion) return;
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight * 1.2) {
          bg.style.transform = `translateY(${y * 0.28}px) scale(1.04)`;
        }
        ticking = false;
      });
    }, { passive: true });
  }

  // ---- Magnetic glow on primary buttons ----
  function initMagneticButtons() {
    if (isTouch) return;
    document.querySelectorAll('.btn-primary').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        btn.style.setProperty('--mx', `${e.clientX - r.left}px`);
        btn.style.setProperty('--my', `${e.clientY - r.top}px`);
      });
    });
  }

  // ---- Sliding pill indicator behind active category tab ----
  function initTabIndicator() {
    const tabs = document.getElementById('category-tabs');
    if (!tabs) return;

    function ensureIndicator() {
      let ind = tabs.querySelector('.tab-indicator');
      if (!ind) {
        ind = document.createElement('div');
        ind.className = 'tab-indicator';
        tabs.prepend(ind);
      }
      return ind;
    }

    function sync() {
      const indicator = ensureIndicator();
      const active = tabs.querySelector('button.active');
      if (!active) { indicator.style.opacity = '0'; return; }
      indicator.style.opacity = '1';
      indicator.style.left = active.offsetLeft + 'px';
      indicator.style.width = active.offsetWidth + 'px';
    }

    tabs.addEventListener('click', (e) => {
      if (e.target.tagName === 'BUTTON') requestAnimationFrame(sync);
    });
    window.addEventListener('resize', sync);

    // expose so menu.js can re-sync after re-rendering tabs
    window.syncTabIndicator = sync;
    setTimeout(sync, 50);
  }

  function init() {
    initHeroParallax();
    initMagneticButtons();
    initTabIndicator();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
