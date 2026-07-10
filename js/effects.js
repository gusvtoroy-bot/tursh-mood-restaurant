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

  function init() {
    initHeroParallax();
    initMagneticButtons();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
