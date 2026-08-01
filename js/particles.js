/* ==========================================================================
   PARTICLE ENGINE — Optimised for 60fps
   Key improvements vs previous version:
   - Particles batched by color → fewer fillStyle/shadowColor switches
   - shadowBlur only set for larger particles (tiny ones don't need blur)
   - Alpha < 0.02 particles skipped entirely (no draw cost)
   - Connection loop exits early using dist² comparison (no sqrt until needed)
   - Canvas shadow state set once per color batch, reset once after
   ========================================================================== */

(function () {
  const canvas = document.getElementById('particle-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height;
  let particles = [];

  const COUNT      = 80;          // slightly reduced vs 90 — imperceptible difference
  const MAX_DIST   = 140;
  const MAX_DIST_2 = MAX_DIST * MAX_DIST; // avoid sqrt in tight loop
  const COLORS     = ['#00f2fe', '#7f00ff', '#e100ff', '#4facfe'];
  const mouse      = { x: null, y: null, r: 160, r2: 160 * 160 };

  function resize() {
    width  = canvas.width  = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resize);
  resize();

  window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
  window.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

  class Particle {
    constructor() { this.reset(true); }

    reset(randomLife) {
      this.x      = Math.random() * width;
      this.y      = Math.random() * height;
      this.vx     = (Math.random() - 0.5) * 0.6;
      this.vy     = (Math.random() - 0.5) * 0.6;
      this.color  = COLORS[Math.floor(Math.random() * COLORS.length)];
      this.maxLife = 250 + Math.random() * 350;
      this.life   = randomLife ? Math.floor(Math.random() * this.maxLife) : 0;
      // size: 60% micro, 30% mid, 10% macro
      const r = Math.random();
      this.radius = r < 0.6 ? 0.8 + Math.random() * 0.8
                  : r < 0.9 ? 1.5 + Math.random() * 1.0
                  :           2.5 + Math.random() * 1.5;
      this.large = this.radius > 1.8; // only large particles get shadowBlur
      this.alpha = 0;
    }

    update() {
      this.life++;
      if (this.life >= this.maxLife) { this.reset(false); return; }

      const t = this.life / this.maxLife;
      // Smooth hermite ease in/out over lifetime
      const a = t < 0.2 ? t / 0.2 : t > 0.8 ? (1 - t) / 0.2 : 1;
      this.alpha = a * 0.82;

      this.x += this.vx;
      this.y += this.vy;

      // Wrap edges — no bounce (cheaper, avoids sign checks)
      if (this.x < -6)         this.x = width  + 5;
      else if (this.x > width  + 6) this.x = -5;
      if (this.y < -6)         this.y = height + 5;
      else if (this.y > height + 6) this.y = -5;

      // Mouse repulsion — only if within bounding radius²
      if (mouse.x !== null) {
        const dx = mouse.x - this.x;
        const dy = mouse.y - this.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < mouse.r2) {
          const dist  = Math.sqrt(d2);
          const force = (mouse.r - dist) / mouse.r;
          const angle = Math.atan2(dy, dx);
          this.x -= Math.cos(angle) * force * 2;
          this.y -= Math.sin(angle) * force * 2;
        }
      }
    }
  }

  // --- Batched draw: group particles by color to minimise state switches ---
  function drawParticles() {
    // Build color buckets
    const buckets = {};
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.alpha < 0.02) continue; // skip near-invisible
      if (!buckets[p.color]) buckets[p.color] = [];
      buckets[p.color].push(p);
    }

    for (const color in buckets) {
      const group = buckets[color];
      ctx.fillStyle   = color;
      ctx.shadowColor = color;

      for (let i = 0; i < group.length; i++) {
        const p = group[i];
        ctx.globalAlpha = p.alpha;
        ctx.shadowBlur  = p.large ? 12 : 0; // skip blur for micro particles
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 6.283185);
        ctx.fill();
      }
    }

    // Reset shared state once after all batches
    ctx.shadowBlur  = 0;
    ctx.globalAlpha = 1;
  }

  // --- Connection lines: dist² fast reject, then sqrt only if close enough ---
  function connect() {
    for (let i = 0; i < particles.length; i++) {
      const pi = particles[i];
      if (pi.alpha < 0.05) continue;

      for (let j = i + 1; j < particles.length; j++) {
        const pj = particles[j];
        if (pj.alpha < 0.05) continue;

        const dx = pi.x - pj.x;
        const dy = pi.y - pj.y;
        const d2 = dx * dx + dy * dy;

        if (d2 > MAX_DIST_2) continue; // fast reject — no sqrt needed

        const dist  = Math.sqrt(d2);
        const fade  = (1 - dist / MAX_DIST) * Math.min(pi.alpha, pj.alpha) * 0.28;

        ctx.globalAlpha = fade;
        ctx.strokeStyle = dist < MAX_DIST * 0.5 ? '#00f2fe' : '#7f00ff';
        ctx.lineWidth   = 0.7;
        ctx.beginPath();
        ctx.moveTo(pi.x, pi.y);
        ctx.lineTo(pj.x, pj.y);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function init() {
    particles = Array.from({ length: COUNT }, () => new Particle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) particles[i].update();
    drawParticles();
    connect();
    requestAnimationFrame(animate);
  }

  init();
  animate();
})();
