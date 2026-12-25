(() => {
  'use strict';

  const starfield = document.getElementById('starfield');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cielo más poblado y luminoso: pequeñas estrellas, destellos y estrellas que se desplazan.
  if (starfield && !reducedMotion) {
    const count = Math.min(520, Math.max(260, Math.floor(window.innerWidth * 0.88)));
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const star = document.createElement('span');
      const isBright = Math.random() > 0.76;
      const isCross = Math.random() > 0.91;
      star.className = `star${isBright ? ' star--bright' : ''}${isCross ? ' star--cross' : ''}`;
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.setProperty('--size', `${isBright ? Math.random() * 2.5 + 1.5 : Math.random() * 1.8 + 0.65}px`);
      star.style.setProperty('--opacity', `${isBright ? Math.random() * 0.35 + 0.65 : Math.random() * 0.4 + 0.35}`);
      star.style.setProperty('--duration', `${Math.random() * 3.8 + 1.8}s`);
      star.style.setProperty('--delay', `${Math.random() * -8}s`);
      star.style.setProperty('--drift-x', `${Math.random() * 34 - 17}px`);
      star.style.setProperty('--drift-y', `${Math.random() * 42 - 21}px`);
      fragment.appendChild(star);
    }
    starfield.appendChild(fragment);
  }

  // Animaciones de entrada al recorrer la invitación. Se reinician al volver a desplazarse.
  const revealSelector = [
    'main .section p',
    'main .section h1',
    'main .section h2',
    'main .section .section-kicker',
    'main .section .large-icon',
    'main .section .message-card',
    'main .section .music-card',
    'main .section .venue-photo-shell',
    'main .section .directions-link',
    'main .section .whatsapp-button',
    'main .section .contact-phone',
    '.footer > *'
  ].join(',');

  const revealItems = Array.from(document.querySelectorAll(revealSelector));
  const sectionIndexes = new Map();
  revealItems.forEach((item) => {
    const parentSection = item.closest('.section') || item.closest('.footer');
    const key = parentSection || document.body;
    const index = sectionIndexes.get(key) || 0;
    sectionIndexes.set(key, index + 1);
    item.classList.add('scroll-reveal');
    item.style.setProperty('--reveal-index', String(Math.min(index, 7)));
  });

  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
        } else if (entry.boundingClientRect.bottom < 0 || entry.boundingClientRect.top > window.innerHeight) {
          entry.target.classList.remove('is-visible');
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  // Barra fina de avance de lectura.
  const progress = document.getElementById('scrollProgress');
  let ticking = false;
  const updateProgress = () => {
    if (!progress) return;
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = `${Math.min(100, Math.max(0, percent))}%`;
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateProgress);
      ticking = true;
    }
  }, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  // Copiar alias en minúsculas.
  const copyButton = document.getElementById('copyAlias');
  const aliasValue = document.getElementById('aliasValue');
  const feedback = document.getElementById('copyFeedback');
  if (copyButton && aliasValue) {
    copyButton.addEventListener('click', async () => {
      const alias = aliasValue.textContent.trim().toLowerCase();
      try {
        await navigator.clipboard.writeText(alias);
        if (feedback) feedback.textContent = 'Alias copiado.';
      } catch (error) {
        const range = document.createRange();
        range.selectNodeContents(aliasValue);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        if (feedback) feedback.textContent = 'Seleccioná el alias para copiarlo.';
      }
      copyButton.innerHTML = 'COPIADO <span aria-hidden="true">✓</span>';
      window.setTimeout(() => {
        copyButton.innerHTML = 'COPIAR <span aria-hidden="true">▢</span>';
      }, 2200);
    });
  }
})();
