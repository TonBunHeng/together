/**
 * Canvas particle and ripple effects
 */

const PETAL_COLORS = ["#e58d93", "#f3bcb8", "#d9606c", "#f8ddd2"];
const SPRITE = 48;
const FRAME = 1000 / 60;

/** Each petal is drawn once, then stamped every frame: far cheaper than re-tracing its curves */
function createPetalSprite(color) {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = SPRITE;
  const ctx = sprite.getContext("2d");
  const r = SPRITE / 2 - 1;
  ctx.translate(SPRITE / 2, SPRITE / 2);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.bezierCurveTo(r, -r * 0.9, r * 0.8, r * 0.7, 0, r);
  ctx.bezierCurveTo(-r * 0.8, r * 0.7, -r, -r * 0.9, 0, -r);
  ctx.fill();
  return sprite;
}

/** Rose petals drifting down. Scrolling stirs them, and burst() throws out a handful. */
export function initPetals(canvas, { count = 22 } = {}) {
  const ctx = canvas?.getContext("2d");
  if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;

  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const sprites = PETAL_COLORS.map(createPetalSprite);
  let width = 0;
  let height = 0;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === width && rect.height === height) return;
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
  };
  resize();

  const spawn = (y) => {
    const depth = Math.random(); // 0 far: small, slow, faint. 1 near: large, fast, clear.
    return {
      x: Math.random() * width,
      y,
      depth,
      size: 4 + depth * 8,
      vx: 0,
      vy: 0,
      fall: 0.3 + depth * 0.65,
      phase: Math.random() * Math.PI * 2,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.025,
      alpha: 0.5 + depth * 0.35,
      sprite: sprites[Math.floor(Math.random() * sprites.length)],
      isExtra: false
    };
  };
  const petals = Array.from({ length: count }, () => spawn(Math.random() * height));

  let animId = null;
  let last = 0;
  let time = 0;
  let lastScroll = window.scrollY;
  let gust = 0;

  const render = (now) => {
    animId = requestAnimationFrame(render);
    // Measured in 60ths of a second, so the speed is the same on 60 and 120 Hz screens
    const dt = last ? Math.min((now - last) / FRAME, 3) : 1;
    last = now;
    time += dt;

    const scrolled = (window.scrollY - lastScroll) / dt;
    lastScroll = window.scrollY;
    const push = Math.max(-5, Math.min(5, -scrolled * 0.09));
    gust += (push - gust) * (1 - Math.pow(0.92, dt));

    const wind = Math.sin(time * 0.004) * 0.35;
    const drag = Math.pow(0.965, dt);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.phase += 0.015 * dt;
      p.vx *= drag;
      p.vy *= drag;
      p.x += (Math.sin(p.phase) * 0.6 + wind * (0.4 + p.depth) + p.vx) * dt;
      p.y += (p.fall + gust * (0.3 + p.depth * 0.7) + p.vy) * dt;
      p.angle += (p.spin + p.vx * 0.006) * dt;

      if (p.y > height + 20) {
        if (p.isExtra) {
          petals.splice(i, 1);
          continue;
        }
        petals[i] = spawn(-20);
        continue;
      }
      if (p.y < -40) p.y = height + 15;
      if (p.x < -20) p.x = width + 15;
      else if (p.x > width + 20) p.x = -15;

      const flip = 0.55 + Math.sin(p.phase) * 0.3;
      const cos = Math.cos(p.angle) * dpr;
      const sin = Math.sin(p.angle) * dpr;
      ctx.setTransform(cos, sin, -sin * flip, cos * flip, p.x * dpr, p.y * dpr);
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(p.sprite, -p.size, -p.size, p.size * 2, p.size * 2);
    }
  };
  animId = requestAnimationFrame(render);
  window.addEventListener("resize", resize);

  return {
    burst: (x, y, amount = 36) => {
      for (let i = 0; i < amount; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.5;
        const speed = 4 + Math.random() * 11;
        petals.push({
          ...spawn(y),
          x,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          isExtra: true
        });
      }
    },
    destroy: () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    }
  };
}

export function initEmbers(canvas, { count = 36, intensity = 1 } = {}) {
  if (!canvas) return null;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const particles = [];

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const createParticle = (p = {}, randomY = false) => {
    p.x = Math.random() * width;
    p.y = randomY ? Math.random() * height : height + 10;
    p.r = 0.6 + Math.random() * 1.8;
    p.vy = 0.15 + Math.random() * 0.5;
    p.vx = (Math.random() - 0.5) * 0.2;
    p.ph = Math.random() * Math.PI * 2;
    p.life = 0.4 + Math.random() * 0.6;
    return p;
  };

  resize();
  for (let i = 0; i < count; i++) {
    particles.push(createParticle({}, true));
  }

  let animId = null;
  const render = () => {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.ph) * 0.3;
      p.ph += 0.02;
      p.life -= 0.002;

      if (p.y < -10 || p.life <= 0) {
        createParticle(p, false);
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 182, 92, ${Math.max(0, p.life * intensity)})`;
      ctx.fill();
    }
    animId = requestAnimationFrame(render);
  };

  animId = requestAnimationFrame(render);
  window.addEventListener("resize", resize);

  return {
    destroy: () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    },
    setIntensity: (val) => {
      intensity = val;
    }
  };
}

/** Water rings where the picture is touched. It only draws while a ring is spreading. */
export function initPondWater(canvas, { onTap } = {}) {
  const ctx = canvas?.getContext("2d");
  if (!ctx) return null;

  const LIFE = 1500; // ms
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let rings = [];
  let animId = null;

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    width = rect.width;
    height = rect.height;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();

  const render = (now) => {
    ctx.clearRect(0, 0, width, height);
    rings = rings.filter((ring) => now - ring.start < LIFE);
    rings.forEach((ring) => {
      const t = (now - ring.start) / LIFE;
      if (t <= 0) return;
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.size * (1 - Math.pow(1 - t, 3)), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(251, 239, 192, ${0.8 * Math.pow(1 - t, 2)})`;
      ctx.lineWidth = 0.5 + 2 * (1 - t);
      ctx.stroke();
    });
    animId = rings.length ? requestAnimationFrame(render) : null;
  };

  const handlePointerDown = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();
    [130, 95, 60].forEach((size, i) => rings.push({ x, y, size, start: now + i * 170 }));
    if (!animId) animId = requestAnimationFrame(render);
    onTap?.(e.clientX, e.clientY);
  };

  canvas.addEventListener("pointerdown", handlePointerDown);
  window.addEventListener("resize", resize);

  return {
    destroy: () => {
      if (animId) cancelAnimationFrame(animId);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", resize);
    }
  };
}
