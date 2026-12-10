/* Shared Interactive Game-Feel Engine for Echoes of Lumen v2 Mockups */
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get('clean') === '1') document.body.classList.add('clean');

  // 1. Starburst Click Ripple on interactive controls
  document.addEventListener('pointerdown', (e) => {
    const target = e.target.closest('button, a, .k-card, .rail-item');
    if (!target || target.disabled) return;
    const r = document.createElement('span');
    r.className = 'star-ripple';
    r.style.left = `${e.clientX}px`;
    r.style.top = `${e.clientY}px`;
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 480);
  });

  // 2. 3D Holographic Prism Tilt + Dynamic Foil Sheen on Hero Cards
  document.querySelectorAll('.k-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (0.5 - py) * 14;
      const ry = (px - 0.5) * 16;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
      card.style.transform = `perspective(700px) translateY(-12px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg) scale(1.04)`;
    });
    card.addEventListener('pointerleave', () => {
      card.style.transform = '';
    });
  });
})();
