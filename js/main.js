/* =================================================================
   Shared interaction: nav scroll state, reveal-on-scroll, hero canvas
   ================================================================= */

(function initNav() {
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const onScroll = () => nav.classList.toggle('scrolled', window.scrollY > 12);
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Inject mobile burger button next to the CTA (or at end of nav-inner if no CTA).
  const inner = nav.querySelector('.nav-inner');
  if (inner && !inner.querySelector('.nav-burger')) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'nav-burger';
    btn.setAttribute('aria-label', 'Toggle menu');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line class="b-top" x1="4" y1="7" x2="20" y2="7"/><line class="b-mid" x1="4" y1="12" x2="20" y2="12"/><line class="b-bot" x1="4" y1="17" x2="20" y2="17"/></svg>';
    const brand = inner.querySelector('.brand');
    if (brand && brand.nextSibling) inner.insertBefore(btn, brand.nextSibling);
    else inner.appendChild(btn);

    const toggle = () => {
      const open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      document.body.classList.toggle('nav-locked', open);
    };
    btn.addEventListener('click', toggle);

    // Close the drawer when any in-drawer link is tapped.
    nav.querySelectorAll('.nav-links a, .nav-cta').forEach((a) => {
      a.addEventListener('click', () => {
        if (nav.classList.contains('is-open')) toggle();
      });
    });

    // Close on Escape.
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) toggle();
    });

    // Close if we resize back to desktop while open.
    const mq = window.matchMedia('(min-width: 921px)');
    mq.addEventListener?.('change', (e) => {
      if (e.matches && nav.classList.contains('is-open')) toggle();
    });
  }
})();

(function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px 200px 0px', threshold: 0 });
  els.forEach((el) => io.observe(el));

  // Failsafe: any element still hidden after 1.4s gets revealed.
  setTimeout(() => {
    els.forEach((el) => el.classList.add('in'));
  }, 1400);
})();

/* ─────────────────────────────────────────────────────────────────
   Hero canvas: a constellation field with two clusters representing
   the asset (cyan) and payment (amber) sides of the thesis.
   ───────────────────────────────────────────────────────────────── */

function mountHeroCanvas(canvas) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);
  let w, h, particles, mouse = { x: -9999, y: -9999 };

  function size() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * DPR;
    canvas.height = h * DPR;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function spawn() {
    const N = Math.min(120, Math.floor((w * h) / 14000));
    particles = new Array(N).fill(0).map(() => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.22,
      vy: (Math.random() - 0.5) * 0.22,
      r: Math.random() * 1.6 + 0.4,
      side: Math.random() > 0.5 ? 'a' : 'p',
    }));
  }

  function step() {
    ctx.clearRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.7);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.04)');
    grad.addColorStop(0.4, 'rgba(34, 211, 238, 0.0)');
    grad.addColorStop(0.6, 'rgba(251, 191, 36, 0.0)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0.03)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < 110) {
        p.x += (dx / (d + 0.01)) * (110 - d) * 0.006;
        p.y += (dy / (d + 0.01)) * (110 - d) * 0.006;
      }
    }

    for (let i = 0; i < particles.length; i++) {
      const a = particles[i];
      for (let j = i + 1; j < particles.length; j++) {
        const b = particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 130 * 130) {
          const alpha = (1 - Math.sqrt(d2) / 130) * 0.18;
          const cyanish = a.side === 'a' || b.side === 'a';
          ctx.strokeStyle = cyanish
            ? `rgba(34, 211, 238, ${alpha})`
            : `rgba(251, 191, 36, ${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const p of particles) {
      const color = p.side === 'a' ? '34, 211, 238' : '251, 191, 36';
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color}, 0.85)`;
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(step);
  }

  size();
  spawn();
  step();

  window.addEventListener('resize', () => { size(); spawn(); });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  canvas.addEventListener('mouseleave', () => { mouse.x = -9999; mouse.y = -9999; });
}

function initCountUps() {
  const els = document.querySelectorAll('[data-countup]');
  if (!els.length) return;

  const fmtOpts = (el) => {
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    return {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
      useGrouping: el.dataset.nogroup !== '1',
    };
  };
  const finalText = (el) => {
    const end = parseFloat(el.dataset.countup);
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    return prefix + end.toLocaleString('en-US', fmtOpts(el)) + suffix;
  };

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    els.forEach((el) => { el.textContent = finalText(el); });
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const end = parseFloat(el.dataset.countup);
      const prefix = el.dataset.prefix || '';
      const suffix = el.dataset.suffix || '';
      const duration = parseInt(el.dataset.duration || '1800', 10);
      const start = performance.now();
      const opts = fmtOpts(el);
      const tick = (t) => {
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 4);
        const value = end * eased;
        el.textContent = prefix + value.toLocaleString('en-US', opts) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      io.unobserve(el);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px 200px 0px' });
  els.forEach((el) => io.observe(el));

  // Failsafe: any counter that hasn't run after 1800ms snaps to its final value.
  setTimeout(() => {
    els.forEach((el) => {
      if (el.textContent === '0' || el.textContent.trim() === '') {
        el.textContent = finalText(el);
      }
    });
  }, 1800);
}

function initCoinOrbit() {
  const orbit = document.querySelector('.coin-orbit');
  if (!orbit) return;
  const chips = orbit.querySelectorAll('.coin-chip');
  const radii = [0.42, 0.32, 0.42, 0.32, 0.42];
  const speeds = [0.00018, -0.00028, 0.00022, -0.00018, 0.00024];
  const phases = [0, 1.3, 2.5, 3.8, 5.0];
  function frame(t) {
    const rect = orbit.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    chips.forEach((chip, i) => {
      const r = radii[i] * rect.width;
      const angle = phases[i] + t * speeds[i];
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r * 0.95;
      chip.style.left = x + 'px';
      chip.style.top = y + 'px';
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function initTicker() {
  document.querySelectorAll('.ticker-track').forEach((track) => {
    const clone = track.cloneNode(true);
    while (clone.firstChild) track.appendChild(clone.firstChild);
  });
}

window.addEventListener('DOMContentLoaded', () => {
  mountHeroCanvas(document.getElementById('heroCanvas'));
  initCountUps();
  initCoinOrbit();
  initTicker();
});
