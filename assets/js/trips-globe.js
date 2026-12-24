(() => {
  const el = document.getElementById('trips-globe');
  if (!el || typeof Globe === 'undefined') return;

  const globe = Globe()(el)
    .globeImageUrl('https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg')
    .bumpImageUrl('https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png')
    .backgroundColor('rgba(0,0,0,0)')
    .showAtmosphere(true)
    .atmosphereColor('#e63b2e')
    .atmosphereAltitude(0.16);

  const controls = globe.controls();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.42;
  controls.enableZoom = true;
  controls.enablePan = false;
  controls.minDistance = 130;
  controls.maxDistance = 480;
  controls.enableDamping = true;
  controls.dampingFactor = coarsePointer ? 0.08 : 0.06;
  controls.rotateSpeed = coarsePointer ? 0.55 : 0.8;
  globe.pointOfView({ lat: 20, lng: 40, altitude: 2.35 }, 0);

  try {
    const renderer = globe.renderer?.() || globe.renderer;
    if (renderer?.setPixelRatio) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, coarsePointer ? 1.5 : 2));
    }
  } catch (_) {
    /* ignore */
  }

  const pauseBtn = document.getElementById('trips-pause');
  let hardPause = false;
  let dragging = false;
  let idleTimer = 0;
  const IDLE_MS = 5000;

  const setSpin = (on) => {
    controls.autoRotate = on && !hardPause && !reducedMotion;
  };

  const holdSpin = () => {
    clearTimeout(idleTimer);
    setSpin(false);
    if (hardPause || reducedMotion) return;
    idleTimer = setTimeout(() => {
      if (!dragging) setSpin(true);
    }, IDLE_MS);
  };

  pauseBtn?.addEventListener('click', () => {
    hardPause = !hardPause;
    pauseBtn.textContent = hardPause ? 'Spin' : 'Pause';
    pauseBtn.setAttribute('aria-pressed', hardPause ? 'true' : 'false');
    clearTimeout(idleTimer);
    setSpin(!hardPause);
  });

  controls.addEventListener('start', () => {
    dragging = true;
    holdSpin();
  });
  controls.addEventListener('end', () => {
    dragging = false;
    holdSpin();
  });

  const resize = () => {
    const w = el.clientWidth;
    const h = el.clientHeight;
    if (w > 0 && h > 0) globe.width(w).height(h);
  };
  resize();
  window.addEventListener('resize', resize);
})();
