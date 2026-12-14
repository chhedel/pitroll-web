// Karussell: die Mitte sitzt im iPhone, links und rechts fächern sich die übrigen Bilder auf.
// Läuft von selbst weiter (nicht bei „weniger Bewegung“), pausiert bei Berührung, Wischen und Pfeile gehen auch.
(() => {
  const root = document.querySelector('.stack');
  if (!root) return;
  const cards = [...root.querySelectorAll('.card')];
  const count = root.querySelector('.count');
  const label = root.querySelector('.label');
  const n = cards.length;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let active = 0, timer = null;

  function layout() {
    const w = cards[0].offsetWidth || 260;   // ohne Skalierung gemessen
    cards.forEach((card, i) => {
      let d = i - active;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const a = Math.abs(d);
      const x = Math.sign(d) * (a === 0 ? 0 : w * 1.0 + (a - 1) * w * 0.78);
      const scale = a === 0 ? 1 : 0.84 - (a - 1) * 0.1;
      card.style.transform = `translateX(${x}px) scale(${scale})`;
      card.style.zIndex = String(40 - a);
      card.style.opacity = a > 3 ? '0' : '1';
      card.style.filter = a === 0 ? 'none' : `brightness(${0.8 - (a - 1) * 0.17})`;
      card.setAttribute('aria-hidden', a === 0 ? 'false' : 'true');
    });
    count.textContent = `${String(active + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
    if (label) label.textContent = cards[active].dataset.label || '';
    // nur der Clip in der Mitte läuft, die übrigen stehen auf ihrem Standbild
    cards.forEach((c, i) => {
      if (c.tagName !== 'VIDEO') return;
      if (i === active && !still) { c.currentTime = 0; c.play().catch(() => {}); } else { c.pause(); }
    });
  }
  const go = (step) => { active = (active + step + n) % n; layout(); };
  const play = () => { if (!still) { stop(); timer = setInterval(() => go(1), 3600); } };
  const stop = () => { if (timer) clearInterval(timer); timer = null; };

  root.querySelector('.prev').addEventListener('click', () => { go(-1); play(); });
  root.querySelector('.next').addEventListener('click', () => { go(1); play(); });
  cards.forEach((card, i) => card.addEventListener('click', () => { active = i; layout(); play(); }));
  let x0 = null;
  root.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  root.addEventListener('touchend', (e) => {
    if (x0 !== null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 30) go(dx < 0 ? 1 : -1); }
    x0 = null; play();
  });
  root.addEventListener('mouseenter', stop);
  root.addEventListener('mouseleave', play);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : play()));
  addEventListener('resize', layout);
  // erster Aufbau ohne Bewegung, sonst fliegen alle Karten aus der Mitte heran
  cards.forEach((c) => (c.style.transition = 'none'));
  layout();
  requestAnimationFrame(() => requestAnimationFrame(() => cards.forEach((c) => (c.style.transition = ''))));
  play();
})();
