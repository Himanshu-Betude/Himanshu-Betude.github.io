// Live orbit demo for the Orbit to Insight project.
// A direct port of the study's MATLAB model (+mission/states.m and
// +mission/defaultConfig.m): circular two-body orbits around a spherical Earth
// rotating at the sidereal rate, two-plane layout with four spacecraft.
// Only downloaded when the visitor presses "Run live simulation".

const C = {
  radius: 6371, // km
  mu: 398600.4418, // km^3/s^2
  siderealDay: 86164.0905, // s
  altitude: 600, // km
  inclination: 55, // deg
  earthAngleAtStart: 0, // deg
  raan: [0, 0, 90, 90], // deg, layout 2 ("Two planes")
  phase: [0, 180, 90, 270], // deg
  belfast: { lat: 54.6, lon: -5.93 },
};

const A = C.radius + C.altitude;
const N = Math.sqrt(C.mu / A ** 3); // rad/s
const PERIOD = (2 * Math.PI) / N; // s
const SIM_SECONDS_PER_REAL_SECOND = 300; // one orbit in about 19 s
// Colour by orbital plane: spacecraft 1-2 share plane 1 (RAAN 0), 3-4 share plane 2 (RAAN 90).
const COLOURS = ['#ff7a1a', '#ff7a1a', '#3dd6c4', '#3dd6c4'];
const rad = (d: number) => (d * Math.PI) / 180;

type V3 = [number, number, number];

// states.m, inertial position only.
function inertial(raanDeg: number, phaseDeg: number, t: number): V3 {
  const u = rad(phaseDeg) + N * t;
  const O = rad(raanDeg);
  const i = rad(C.inclination);
  const x = A * Math.cos(u);
  const y = A * Math.sin(u);
  return [
    Math.cos(O) * x - Math.sin(O) * Math.cos(i) * y,
    Math.sin(O) * x + Math.cos(O) * Math.cos(i) * y,
    Math.sin(i) * y,
  ];
}

// Earth rotation angle, as in states.m.
const earthAngle = (t: number) => rad(C.earthAngleAtStart) + (2 * Math.PI * t) / C.siderealDay;

// Earth-fixed point -> inertial frame (inverse of the rotation in states.m).
function fixedToInertial(lat: number, lon: number, r: number, t: number): V3 {
  const th = earthAngle(t);
  const xf = r * Math.cos(rad(lat)) * Math.cos(rad(lon));
  const yf = r * Math.cos(rad(lat)) * Math.sin(rad(lon));
  const zf = r * Math.sin(rad(lat));
  return [Math.cos(th) * xf - Math.sin(th) * yf, Math.sin(th) * xf + Math.cos(th) * yf, zf];
}

export function startOrbitSim(root: HTMLElement) {
  const canvas = root.querySelector('canvas') as HTMLCanvasElement;
  const playBtn = root.querySelector('[data-play]') as HTMLButtonElement;
  const clock = root.querySelector('[data-clock]') as HTMLElement;
  const ctx = canvas.getContext('2d')!;

  // View angles like MATLAB's view(35, 25); drag to change.
  let az = rad(35);
  let el = rad(25);
  let t = 0;
  let playing = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let last = performance.now();
  let w = 0;
  let h = 0;
  let scale = 1;
  let cy = 0;

  const orbits = C.raan.map((r, s) =>
    Array.from({ length: 241 }, (_, k) => inertial(r, C.phase[s], (k / 240) * PERIOD)),
  );

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    w = rect.width;
    h = rect.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = (Math.min(w, h - 70) * 0.46) / (A * 1.02);
    cy = (h - 70) / 2 + 6;
  }

  // Returns screen x, y and depth (positive = behind the plane of the Earth's centre).
  function project(p: V3): [number, number, number] {
    const ca = Math.cos(az);
    const sa = Math.sin(az);
    const x1 = p[0] * ca + p[1] * sa;
    const y1 = -p[0] * sa + p[1] * ca;
    const z1 = p[2];
    const ce = Math.cos(el);
    const se = Math.sin(el);
    const depth = y1 * ce + z1 * se;
    const sy = z1 * ce - y1 * se;
    return [w / 2 + x1 * scale, cy - sy * scale, depth];
  }

  const hidden = (sx: number, sy: number, d: number) =>
    d > 0 && Math.hypot(sx - w / 2, sy - cy) < C.radius * scale;

  function drawPath(pts: V3[], colour: string, front: boolean) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = front ? 1.8 : 1.2;
    ctx.globalAlpha = front ? 0.95 : 0.25;
    ctx.setLineDash(front ? [] : [4, 5]);
    ctx.beginPath();
    let pen = false;
    for (const p of pts) {
      const [x, y, d] = project(p);
      const isHidden = hidden(x, y, d);
      const keep = front ? !isHidden : isHidden;
      if (keep) {
        if (pen) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
        pen = true;
      } else pen = false;
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
  }

  function drawEarth() {
    const r = C.radius * scale;
    const g = ctx.createRadialGradient(w / 2 - r * 0.35, cy - r * 0.35, r * 0.1, w / 2, cy, r);
    g.addColorStop(0, '#2c6e9e');
    g.addColorStop(1, '#0d2a44');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(w / 2, cy, r, 0, Math.PI * 2);
    ctx.fill();
    // Graticule that turns with the Earth (every 30 degrees).
    ctx.strokeStyle = 'rgba(160, 210, 255, 0.22)';
    ctx.lineWidth = 1;
    const line = (pts: V3[]) => {
      ctx.beginPath();
      let pen = false;
      for (const p of pts) {
        const [x, y, d] = project(p);
        if (d <= 0) {
          if (pen) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
          pen = true;
        } else pen = false;
      }
      ctx.stroke();
    };
    for (let lon = -180; lon < 180; lon += 30)
      line(Array.from({ length: 61 }, (_, k) => fixedToInertial(-90 + k * 3, lon, C.radius, t)));
    for (let lat = -60; lat <= 60; lat += 30)
      line(Array.from({ length: 121 }, (_, k) => fixedToInertial(lat, -180 + k * 3, C.radius, t)));
    // Rim light.
    ctx.strokeStyle = 'rgba(61, 214, 196, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(w / 2, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  function drawBelfast() {
    const [x, y, d] = project(fixedToInertial(C.belfast.lat, C.belfast.lon, C.radius, t));
    if (d > 0) return;
    ctx.fillStyle = '#ffd166';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.fillText('Belfast', x + 7, y + 4);
  }

  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    if (playing) t += dt * SIM_SECONDS_PER_REAL_SECOND;
    ctx.clearRect(0, 0, w, h);
    orbits.forEach((o, s) => s % 2 === 0 && drawPath(o, COLOURS[s], false));
    drawEarth();
    drawBelfast();
    orbits.forEach((o, s) => s % 2 === 0 && drawPath(o, COLOURS[s], true));
    C.raan.forEach((r, s) => {
      const [x, y, d] = project(inertial(r, C.phase[s], t));
      const behind = hidden(x, y, d);
      ctx.globalAlpha = behind ? 0.3 : 1;
      ctx.fillStyle = COLOURS[s];
      ctx.beginPath();
      ctx.arc(x, y, behind ? 4 : 6, 0, Math.PI * 2);
      ctx.fill();
      if (!behind) {
        ctx.strokeStyle = '#0a0f1c';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    const orbitNo = Math.floor(t / PERIOD) + 1;
    clock.textContent = `Elapsed ${(t / 60).toFixed(1)} min · orbit ${orbitNo} · period ${(PERIOD / 60).toFixed(1)} min`;
    requestAnimationFrame(frame);
  }

  // Drag to rotate the view.
  let drag: { x: number; y: number; az: number; el: number } | null = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, az, el };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    az = drag.az - (e.clientX - drag.x) * 0.008;
    el = Math.max(-1.4, Math.min(1.4, drag.el + (e.clientY - drag.y) * 0.008));
  });
  const endDrag = () => (drag = null);
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  const setLabel = () => (playBtn.textContent = playing ? 'Pause' : 'Play');
  playBtn.addEventListener('click', () => {
    playing = !playing;
    setLabel();
  });
  setLabel();

  new ResizeObserver(resize).observe(canvas);
  resize();
  requestAnimationFrame((n) => {
    last = n;
    frame(n);
  });
}
