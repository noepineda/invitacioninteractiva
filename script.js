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

  // Cuenta regresiva al viernes 19 de febrero de 2027 a las 21:00 (hora de Mendoza, UTC-3).
  const countdownNodes = {
    days: document.getElementById('countdownDays'),
    hours: document.getElementById('countdownHours'),
    minutes: document.getElementById('countdownMinutes'),
    seconds: document.getElementById('countdownSeconds')
  };
  const countdownFinish = document.getElementById('countdownFinish');
  const eventDate = new Date('2027-02-19T21:00:00-03:00').getTime();
  const updateCountdown = () => {
    if (!countdownNodes.days) return;
    const remaining = Math.max(0, eventDate - Date.now());
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    countdownNodes.days.textContent = String(days).padStart(2, '0');
    countdownNodes.hours.textContent = String(hours).padStart(2, '0');
    countdownNodes.minutes.textContent = String(minutes).padStart(2, '0');
    countdownNodes.seconds.textContent = String(seconds).padStart(2, '0');
    if (remaining === 0 && countdownFinish) countdownFinish.hidden = false;
  };
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // Spotify: cargar el reproductor oficial, delegar permiso de autoplay al iframe
  // y realizar varios intentos al abrir. Los navegadores pueden exigir un toque real.
  const spotifyMount = document.getElementById('spotifyEmbed');
  const spotifyTrackUri = 'spotify:track:1mRBJdpIgc3jZH8C3cN2WV';
  const spotifyAllow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
  let spotifyController = null;
  let spotifyHasStarted = false;
  let spotifyUserInteracted = false;
  let spotifyRetryTimers = [];

  const grantSpotifyIframePermission = () => {
    if (!spotifyMount) return;
    const iframe = spotifyMount.querySelector('iframe');
    if (!iframe) return;
    iframe.setAttribute('allow', spotifyAllow);
    iframe.setAttribute('allowfullscreen', '');
    iframe.setAttribute('loading', 'eager');
    iframe.setAttribute('title', 'Reproductor de IF ONLY de Dove Cameron en Spotify');
  };

  // La API crea el iframe de forma dinámica. Se modifica su permiso apenas aparece.
  let spotifyIframeObserver = null;
  if (spotifyMount && 'MutationObserver' in window) {
    spotifyIframeObserver = new MutationObserver(grantSpotifyIframePermission);
    spotifyIframeObserver.observe(spotifyMount, { childList: true, subtree: true });
  }

  const clearSpotifyRetries = () => {
    spotifyRetryTimers.forEach((timer) => window.clearTimeout(timer));
    spotifyRetryTimers = [];
  };

  const requestSpotifyPlayback = (fromUserGesture = false) => {
    if (!spotifyController || spotifyHasStarted) return;
    grantSpotifyIframePermission();
    try {
      // En una interacción real se usa resume() dentro del mismo evento de usuario.
      // Al abrir la página se intenta play() cuando el reproductor informa que está listo.
      const result = fromUserGesture
        ? spotifyController.resume()
        : spotifyController.play();
      if (result && typeof result.catch === 'function') {
        result.catch(() => {
          // El navegador o Spotify pueden rechazar autoplay; el control nativo sigue disponible.
        });
      }
    } catch (error) {
      // La política de autoplay puede impedir el inicio sin interacción.
    }
  };

  const scheduleSpotifyAutoplayAttempts = () => {
    clearSpotifyRetries();
    // Reintentos breves cubren el tiempo que tarda en quedar listo el iframe de Spotify.
    [0, 500, 1400, 2800, 5000, 8000].forEach((delay) => {
      const timer = window.setTimeout(() => {
        if (!spotifyHasStarted) {
          requestSpotifyPlayback(spotifyUserInteracted);
        }
      }, delay);
      spotifyRetryTimers.push(timer);
    });
  };

  window.onSpotifyIframeApiReady = (IFrameAPI) => {
    if (!spotifyMount || !IFrameAPI || typeof IFrameAPI.createController !== 'function') return;

    IFrameAPI.createController(spotifyMount, {
      width: '100%',
      height: '152',
      uri: spotifyTrackUri
    }, (controller) => {
      spotifyController = controller;
      grantSpotifyIframePermission();

      if (typeof controller.addListener === 'function') {
        controller.addListener('ready', () => {
          grantSpotifyIframePermission();
          scheduleSpotifyAutoplayAttempts();
        });
        controller.addListener('playback_started', () => {
          spotifyHasStarted = true;
          clearSpotifyRetries();
        });
        controller.addListener('playback_update', (event) => {
          if (event && event.data && event.data.isPaused === false) {
            spotifyHasStarted = true;
            clearSpotifyRetries();
          }
        });
      }

      // El callback del controlador puede llegar antes o después del evento ready.
      scheduleSpotifyAutoplayAttempts();
      if (spotifyUserInteracted) requestSpotifyPlayback(true);
    });
  };

  // No se consume el primer gesto si Spotify todavía está cargando: se recuerda
  // y se inicia al estar listo. El intento ocurre sincrónicamente dentro del toque.
  const onFirstUserInteraction = () => {
    if (spotifyUserInteracted) return;
    spotifyUserInteracted = true;
    if (spotifyController && !spotifyHasStarted) requestSpotifyPlayback(true);
  };
  document.addEventListener('pointerdown', onFirstUserInteraction, { passive: true });
  document.addEventListener('keydown', onFirstUserInteraction);

  // Si la pestaña vuelve a primer plano, intentar continuar si el visitante ya interactuó.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && spotifyUserInteracted && spotifyController && !spotifyHasStarted) {
      requestSpotifyPlayback(true);
    }
  });

})();
