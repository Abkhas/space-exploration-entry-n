// THE LAST HARVEST — canvas renderer. Every world is painted in three layers:
// lit surface with texture, terminator with lit limb + night-side lights, halo.
// All drawing is deterministic: one fixed seed, no Date/Math.random at draw time.
import { WORLDS, LEGS, ROUTE_TOTAL, DILEMMA_MATH, BOARDING } from './worlds.js';

export const W = 1280, H = 720;
const AMBER = '#e8b64c', DIM = '#9a8a6a', INK = '#04060d', PANEL = 'rgba(4,8,14,0.86)';
const FONT = (px, bold) => `${bold ? 'bold ' : ''}${px}px ui-monospace, "Courier New", monospace`;

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- sky ----------
export function drawSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#070a12'); g.addColorStop(0.55, '#05070a'); g.addColorStop(1, '#030407');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // nebula washes: amber, violet, teal
  const neb = (x, y, r, c, a) => {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, c.replace('A', a)); rg.addColorStop(1, c.replace('A', '0'));
    ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  };
  neb(180, 130, 420, 'rgba(217,164,65,A)', 0.10);
  neb(1080, 560, 460, 'rgba(120,90,180,A)', 0.09);
  neb(900, 90, 380, 'rgba(80,160,150,A)', 0.07);
  neb(620, 620, 360, 'rgba(200,120,60,A)', 0.06);
  // three star layers
  const rnd = mulberry32(20261206);
  for (let layer = 0; layer < 3; layer++) {
    const n = [130, 70, 34][layer], s = [1, 1.6, 2.4][layer], al = [0.5, 0.75, 1][layer];
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * H;
      ctx.globalAlpha = al * (0.4 + rnd() * 0.6);
      ctx.fillStyle = rnd() > 0.85 ? '#ffe9b0' : '#ffffff';
      ctx.fillRect(x, y, s, s);
    }
  }
  ctx.globalAlpha = 1;
  // vignette
  const v = ctx.createRadialGradient(640, 360, 300, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// ---------- worlds ----------
function bands(ctx, w, x, y, r) {
  // lit surface: horizontal grain bands, clipped to the disc
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  const stops = {
    grain: ['#f2cd7d', '#e8b64c', '#c98f2e', '#f2cd7d', '#a87c22', '#e8b64c', '#8a6420'],
    storm: ['#a8d8c8', '#7fb8a8', '#5fae9c', '#a8d8c8', '#4d9484', '#7fb8a8'],
    ash: ['#e08a4c', '#c96a3b', '#8a3c1e', '#e08a4c', '#6a2c14', '#c96a3b'],
    ocean: ['#6fb0d8', '#4d8fb8', '#2e6a94', '#6fb0d8', '#245a7c', '#4d8fb8'],
    ice: ['#d8ecf4', '#a8c8d8', '#7fa8bc', '#d8ecf4', '#6a94a8', '#a8c8d8'],
    rock: ['#b8a894', '#9a8a78', '#7a6a58', '#b8a894', '#6a5a48', '#9a8a78'],
    giant: ['#f6d68a', '#e8b64c', '#c98f2e', '#f6d68a', '#a87c22', '#e8b64c', '#8a6420', '#f2cd7d'],
    lost: ['#7a7a82', '#6a6a72', '#55555c', '#7a7a82', '#48484e'],
  }[w.kind] || ['#888', '#666'];
  const lg = ctx.createLinearGradient(x, y - r, x, y + r);
  stops.forEach((c, i) => lg.addColorStop(i / (stops.length - 1), c));
  ctx.fillStyle = lg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // surface texture per kind
  const rnd = mulberry32(w.x * 7 + w.y * 13 + 5);
  ctx.globalAlpha = 0.5;
  if (w.kind === 'storm') { // hurricane spiral
    ctx.strokeStyle = '#e8f4ee'; ctx.lineWidth = 2;
    for (let a = 0; a < 5; a++) {
      ctx.beginPath();
      for (let t = 0; t < 4.4; t += 0.25) {
        const rr = 3 + t * 5, px = x + Math.cos(t + a) * rr, py = y + Math.sin(t + a) * rr * 0.7;
        t === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (w.kind === 'ash') { // lava cracks
    ctx.strokeStyle = '#ffd27d'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 7; i++) {
      let px = x - r + rnd() * r, py = y - r * 0.6 + rnd() * r * 1.2;
      ctx.beginPath(); ctx.moveTo(px, py);
      for (let s = 0; s < 4; s++) { px += (rnd() - 0.3) * 22; py += rnd() * 14; ctx.lineTo(px, py); }
      ctx.stroke();
    }
  } else if (w.kind === 'ocean') { // swells + clouds
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const yy = y - r * 0.7 + rnd() * r * 1.4;
      ctx.beginPath(); ctx.ellipse(x, yy, r * (0.5 + rnd() * 0.4), 4 + rnd() * 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (w.kind === 'ice') { // crevasses
    ctx.strokeStyle = '#5a7a8c'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 8; i++) {
      const x0 = x - r + rnd() * r * 2, y0 = y - r + rnd() * r * 2;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + (rnd() - 0.5) * 30, y0 + 14 + rnd() * 20); ctx.stroke();
    }
    // aurora arc
    ctx.strokeStyle = 'rgba(120,220,180,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - r * 0.2, r * 1.05, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  } else if (w.kind === 'rock' || w.kind === 'grain' || w.kind === 'giant') { // craters / grain dots
    ctx.fillStyle = 'rgba(60,40,10,0.35)';
    for (let i = 0; i < (w.kind === 'giant' ? 0 : 9); i++) {
      const cx = x - r * 0.7 + rnd() * r * 1.4, cy = y - r * 0.7 + rnd() * r * 1.4, cr = 2 + rnd() * (r * 0.09);
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
    }
    if (w.kind === 'grain') { // seed-field rows on the lit side
      ctx.strokeStyle = 'rgba(90,60,10,0.4)'; ctx.lineWidth = 1.2;
      for (let i = 0; i < 7; i++) {
        const yy = y - r * 0.8 + i * r * 0.24;
        ctx.beginPath(); ctx.moveTo(x - r * 0.55, yy); ctx.lineTo(x + r * 0.2, yy - 6); ctx.stroke();
      }
    }
  }
  ctx.globalAlpha = 1;
  // terminator: dark on the right side, lit limb on the left
  const tg = ctx.createLinearGradient(x - r, y, x + r, y);
  tg.addColorStop(0, 'rgba(0,0,0,0)'); tg.addColorStop(0.55, 'rgba(0,0,0,0.08)');
  tg.addColorStop(0.8, 'rgba(0,0,0,0.55)'); tg.addColorStop(1, 'rgba(0,0,0,0.82)');
  ctx.fillStyle = tg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // night-side lights (settlements) on the dark side
  if (w.kind !== 'lost') {
    ctx.fillStyle = '#ffe9a0';
    for (let i = 0; i < 10; i++) {
      const lx = x + r * (0.35 + rnd() * 0.5), ly = y - r * 0.7 + rnd() * r * 1.4;
      if (Math.hypot(lx - x, ly - y) < r * 0.94) { ctx.globalAlpha = 0.5 + rnd() * 0.5; ctx.fillRect(lx, ly, 2, 2); }
    }
    ctx.globalAlpha = 1;
  }
  // lit limb
  ctx.strokeStyle = 'rgba(255,240,200,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 1, Math.PI * 0.6, Math.PI * 1.45); ctx.stroke();
  ctx.restore();
}

function drawRings(ctx, w, x, y, r) {
  // back half, then disc, then front half — caller draws disc between
  ctx.save();
  ctx.strokeStyle = 'rgba(232,182,76,0.5)'; ctx.lineWidth = r * 0.09;
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.08, r * 1.75, r * 0.42, -0.12, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(246,214,138,0.65)'; ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.08, r * 1.75, r * 0.42, -0.12, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.restore();
}
function drawRingsFront(ctx, w, x, y, r) {
  ctx.save();
  ctx.strokeStyle = 'rgba(232,182,76,0.55)'; ctx.lineWidth = r * 0.1;
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.08, r * 1.75, r * 0.42, -0.12, 0, Math.PI); ctx.stroke();
  ctx.strokeStyle = 'rgba(246,214,138,0.7)'; ctx.lineWidth = r * 0.05;
  ctx.beginPath(); ctx.ellipse(x, y + r * 0.08, r * 1.75, r * 0.42, -0.12, 0, Math.PI); ctx.stroke();
  ctx.restore();
}

export function drawWorld(ctx, w, opts = {}) {
  const { x = w.x, y = w.y, r = w.r, label = true, labelTop = false } = opts;
  // halo
  const hg = ctx.createRadialGradient(x, y, r * 0.9, x, y, r * 1.7);
  hg.addColorStop(0, w.halo + '44'); hg.addColorStop(1, w.halo + '00');
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(x, y, r * 1.7, 0, Math.PI * 2); ctx.fill();
  if (w.kind === 'giant') drawRings(ctx, w, x, y, r);
  bands(ctx, w, x, y, r);
  if (w.kind === 'giant') {
    drawRingsFront(ctx, w, x, y, r);
    // two moons
    ctx.fillStyle = '#c8c0b0';
    ctx.beginPath(); ctx.arc(x + r * 1.15, y - r * 0.55, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a8078';
    ctx.beginPath(); ctx.arc(x + r * 1.15, y - r * 0.55, 9, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(x + r * 1.15 + 3, y - r * 0.55, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d8d0c0';
    ctx.beginPath(); ctx.arc(x - r * 1.05, y + r * 0.75, 6, 0, Math.PI * 2); ctx.fill();
  }
  if (w.kind === 'lost') { // grey rot speckle over the lost world
    ctx.fillStyle = 'rgba(40,40,44,0.5)';
    const rnd = mulberry32(99);
    for (let i = 0; i < 14; i++) {
      const px = x - r + rnd() * r * 2, py = y - r + rnd() * r * 2;
      if (Math.hypot(px - x, py - y) < r) { ctx.beginPath(); ctx.arc(px, py, 2 + rnd() * 4, 0, Math.PI * 2); ctx.fill(); }
    }
  }
  if (label) {
    ctx.textAlign = 'center';
    ctx.font = FONT(15, true); ctx.fillStyle = '#f2e6c8';
    if (labelTop) {
      ctx.fillText(w.name, x, y - r - 18);
      ctx.font = FONT(10, false); ctx.fillStyle = DIM;
      ctx.fillText(w.note, x, y - r - 4);
    } else {
      ctx.fillText(w.name, x, y + r + 20);
      ctx.font = FONT(10, false); ctx.fillStyle = DIM;
      ctx.fillText(w.note, x, y + r + 35);
    }
  }
}

// ---------- the Blight ----------
export function drawBlight(ctx) {
  // textured grey wall sweeping in from the right, AMARANTH lost inside it
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1240, 0); ctx.lineTo(1280, 0); ctx.lineTo(1280, 720); ctx.lineTo(1180, 720);
  ctx.bezierCurveTo(1120, 560, 1090, 420, 1105, 300);
  ctx.bezierCurveTo(1120, 180, 1160, 80, 1240, 0);
  ctx.closePath();
  const bg = ctx.createLinearGradient(1100, 0, 1280, 0);
  bg.addColorStop(0, 'rgba(90,90,96,0.12)'); bg.addColorStop(0.6, 'rgba(110,110,118,0.55)'); bg.addColorStop(1, 'rgba(140,140,148,0.8)');
  ctx.fillStyle = bg; ctx.fill();
  // rot speckle
  const rnd = mulberry32(41);
  ctx.fillStyle = 'rgba(30,30,34,0.5)';
  for (let i = 0; i < 60; i++) {
    const px = 1110 + rnd() * 170, py = rnd() * 720;
    ctx.beginPath(); ctx.arc(px, py, 1 + rnd() * 3, 0, Math.PI * 2); ctx.fill();
  }
  // glowing pale edge
  ctx.strokeStyle = 'rgba(200,200,210,0.85)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(1240, 0);
  ctx.bezierCurveTo(1160, 80, 1120, 180, 1105, 300);
  ctx.bezierCurveTo(1090, 420, 1120, 560, 1180, 720); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,200,210,0.25)'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(1240, 0);
  ctx.bezierCurveTo(1160, 80, 1120, 180, 1105, 300);
  ctx.bezierCurveTo(1090, 420, 1120, 560, 1180, 720); ctx.stroke();
  // drifting spores
  ctx.fillStyle = 'rgba(210,210,220,0.7)';
  for (let i = 0; i < 22; i++) {
    const px = 1060 + rnd() * 180, py = rnd() * 720;
    ctx.beginPath(); ctx.arc(px, py, 1.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  // label
  ctx.textAlign = 'right';
  ctx.font = FONT(15, true); ctx.fillStyle = '#c8c8d2';
  ctx.fillText('THE BLIGHT', 1264, 62);
  ctx.font = FONT(10, false); ctx.fillStyle = '#9a9aa4';
  ctx.fillText('FRONT ADVANCING — AMARANTH TAKEN SOL 11', 1264, 78);
}

// ---------- ship ----------
export function drawShip(ctx, x, y, ang, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(scale, scale);
  // plume: long amber arc behind the hull
  const pg = ctx.createLinearGradient(-14, 0, -190, 0);
  pg.addColorStop(0, 'rgba(255,210,120,0.95)'); pg.addColorStop(0.4, 'rgba(232,164,60,0.6)'); pg.addColorStop(1, 'rgba(232,164,60,0)');
  ctx.fillStyle = pg;
  ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(-190, 0); ctx.lineTo(-12, 4); ctx.closePath(); ctx.fill();
  // hull: seed-vault ship, shaded
  ctx.fillStyle = '#e8dcc0'; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-8, -9); ctx.lineTo(-14, -4); ctx.lineTo(-14, 4); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b8a06a'; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(-8, 9); ctx.lineTo(-14, 4); ctx.lineTo(-14, -4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6420'; ctx.fillRect(-2, -3, 10, 6); // vault hold
  ctx.fillStyle = '#3a2c10'; ctx.fillRect(0, -1, 6, 2);
  // drift vector
  ctx.strokeStyle = 'rgba(232,182,76,0.8)'; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(78, -14); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

// ---------- chrome: bars, panels ----------
function panel(ctx, x, y, w, h, border = AMBER) {
  ctx.fillStyle = PANEL; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = border; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function label(ctx, x, y, text, size = 11, color = DIM, bold = false) {
  ctx.font = FONT(size, bold); ctx.fillStyle = color; ctx.textAlign = 'left'; ctx.fillText(text, x, y);
}

export function drawTopBar(ctx, S) {
  ctx.fillStyle = 'rgba(3,5,9,0.9)'; ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = AMBER; ctx.fillRect(0, 34, W, 1);
  label(ctx, 14, 22, 'SV GRANARY', 15, AMBER, true);
  label(ctx, 170, 22, `SOL ${S.sol}  ·  08:52 SHIP-TIME`, 12, '#d8cdb2');
  label(ctx, 430, 22, `BLIGHT ${S.blightClock}`, 12, '#c8c8d2', true);
  label(ctx, 600, 22, `SEED ${S.seed}`, 12, '#d8cdb2');
  label(ctx, 720, 22, `VAULT ${S.vault}/${S.vaultMax} — HEIRLOOM STRAINS`, 12, AMBER);
  ctx.textAlign = 'right'; ctx.font = FONT(12, false); ctx.fillStyle = '#d8cdb2';
  ctx.fillText(`RESCUED ${S.rescued}/${S.rescuedMax}`, 1266, 22); ctx.textAlign = 'left';
}

export function drawBottomBar(ctx, S) {
  ctx.fillStyle = 'rgba(3,5,9,0.9)'; ctx.fillRect(0, 664, W, 56);
  ctx.fillStyle = AMBER; ctx.fillRect(0, 664, W, 1);
  // fuel bar
  label(ctx, 14, 680, 'FUEL', 10);
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(14, 686, 150, 10);
  ctx.fillStyle = AMBER; ctx.fillRect(14, 686, 150 * (S.fuel / S.fuelMax), 10);
  label(ctx, 170, 696, `${S.fuel}/${S.fuelMax}`, 12, '#f2e6c8', true);
  label(ctx, 230, 680, 'HULL', 10);
  ctx.fillStyle = '#2a2a30'; ctx.fillRect(230, 686, 90, 10);
  ctx.fillStyle = '#7fc98a'; ctx.fillRect(230, 686, 90 * (S.hull / 100), 10);
  label(ctx, 326, 696, `${S.hull}%`, 12, '#f2e6c8', true);
  const cells = [
    ['SEED', S.seed], ['SITES', `${S.sites}/${S.sitesMax}`], ['CONTRACTS', `${S.contracts}/${S.contractsMax}`],
    ['CREW', S.crew], ['EVAC DUE', `SOL ${S.deadline}`],
  ];
  let x = 400;
  for (const [k, v] of cells) {
    label(ctx, x, 680, k, 10);
    label(ctx, x, 698, String(v), 14, '#f2e6c8', true);
    x += k === 'CONTRACTS' ? 130 : 100;
  }
  // ship log, right
  label(ctx, 1010, 680, 'SHIP LOG', 10);
  const lines = S.log.slice(-2);
  ctx.font = FONT(10, false); ctx.fillStyle = '#c8bfa4';
  lines.forEach((l, i) => ctx.fillText(l.slice(0, 42), 1010, 696 + i * 12));
}

export function drawDilemma(ctx, S) {
  const x = 16, y = 478, w = 400, h = 172;
  panel(ctx, x, y, w, h);
  label(ctx, x + 12, y + 22, 'HARVEST DECISION — QUINOA GATE', 13, AMBER, true);
  label(ctx, x + 12, y + 46, DILEMMA_MATH, 13, '#f2e6c8', true);
  label(ctx, x + 12, y + 66, '> FUEL 49 — REACHABLE, BUT NOT BOTH', 11, '#e86a4c', true);
  label(ctx, x + 12, y + 88, '[1] BURN 14 FUEL — DIRECT, ARRIVE NOW, HULL SAFE', 11, '#f2e6c8');
  label(ctx, x + 12, y + 106, '[2] RIDE THE BLIGHT — 0 FUEL, HULL −16, SEED +60,', 11, '#f2e6c8');
  label(ctx, x + 12, y + 122, '    BLIGHT +1 DAY', 11, '#f2e6c8');
  label(ctx, x + 12, y + 148, 'PRESS 1 OR 2 — WASD THRUST · SPACE SCAN', 10, DIM);
  label(ctx, x + 12, y + 164, 'FUEL 49 — RYE OR MILLET, NOT BOTH.', 11, AMBER, true);
}

export function drawRouteTable(ctx, S, x, y, w, h) {
  panel(ctx, x, y, w, h);
  label(ctx, x + 12, y + 22, `ROUTE — TEN PRICED LEGS · TOTAL ${ROUTE_TOTAL} FUEL vs TANK ${S.fuelMax}`, 12, AMBER, true);
  label(ctx, x + 12, y + 40, S.lane ? 'BARLEY LANE OPEN — EVERY LEG −4 FUEL' : 'BARLEY SCAN OPENS THE SHORTCUT LANE (−4 FUEL/LEG)', 10, S.lane ? '#7fc98a' : DIM, true);
  const cols = [LEGS.slice(0, 5), LEGS.slice(5)];
  cols.forEach((col, ci) => {
    col.forEach((leg, ri) => {
      const lx = x + 12 + ci * (w / 2), ly = y + 62 + ri * 20;
      const cost = S.lane ? Math.max(0, leg.cost - 4) : leg.cost;
      label(ctx, lx, ly, `${leg.n}  ${leg.from} → ${leg.to}`, 11, leg.dilemma ? '#f2e6c8' : '#d8cdb2', leg.dilemma);
      ctx.textAlign = 'right'; ctx.font = FONT(11, true); ctx.fillStyle = leg.dilemma ? AMBER : '#f2e6c8';
      ctx.fillText(`${cost} FUEL${S.lane && leg.cost > 4 ? `  (${leg.cost}−4)` : ''}`, x + (w / 2) * (ci + 1) - 14, ly);
      ctx.textAlign = 'left';
    });
  });
}

export function drawBoarding(ctx, S, x, y, w, h) {
  panel(ctx, x, y, w, h);
  label(ctx, x + 12, y + 22, `DERELICT — ${BOARDING.ship} AT ${BOARDING.at}`, 12, AMBER, true);
  BOARDING.conduits.forEach((c, i) => {
    const lit = i < BOARDING.lit;
    label(ctx, x + 12, y + 46 + i * 20, `${lit ? '■' : '□'}  ${c}`, 11, lit ? '#7fc98a' : '#d8cdb2', lit);
  });
  label(ctx, x + 12, y + 112, `AIRLOCK ${BOARDING.airlock} — BLIGHT AT DOOR`, 11, '#e86a4c', true);
  label(ctx, x + 12, y + 132, `ACTION: ${BOARDING.action}  ·  [E] ROUTE POWER`, 10, DIM);
  label(ctx, x + 12, y + 152, 'ALL 3 LIT PAYS A NEW EVAC CONTRACT', 10, AMBER, true);
}

export function drawLogPanel(ctx, S, x, y, w, h, title = 'DISCOVERY LOG') {
  panel(ctx, x, y, w, h);
  label(ctx, x + 12, y + 22, title, 12, AMBER, true);
  const maxChars = Math.max(20, Math.floor((w - 24) / 6.1));
  S.log.slice(-6).forEach((l, i) => {
    ctx.font = FONT(10, false); ctx.fillStyle = i === S.log.slice(-6).length - 1 ? '#f2e6c8' : '#c8bfa4';
    ctx.fillText(l.slice(0, maxChars), x + 12, y + 44 + i * 17);
  });
}

// ---------- the four shots ----------
function drawChart(ctx, S, opts = {}) {
  const { ship = [620, 380, -0.5], shipScale = 1.5, highlight = null } = opts;
  drawSky(ctx);
  drawBlight(ctx);
  // route lines
  ctx.strokeStyle = 'rgba(232,182,76,0.35)'; ctx.lineWidth = 1;
  const byKey = Object.fromEntries(WORLDS.map((w) => [w.key, w]));
  const links = [['RYE', 'BARLEY'], ['BARLEY', 'MILLET'], ['MILLET', 'SORGHUM'], ['SORGHUM', 'OAT'], ['OAT', 'TEFF'], ['TEFF', 'QUINOA'], ['RYE', 'SORGHUM'], ['MILLET', 'TEFF'], ['OAT', 'QUINOA'], ['QUINOA', 'RYE']];
  for (const [a, b] of links) {
    ctx.beginPath(); ctx.moveTo(byKey[a].x, byKey[a].y); ctx.lineTo(byKey[b].x, byKey[b].y); ctx.stroke();
  }
  // QUINOA first (behind the small worlds), label above her disc; TEFF label above too
  drawWorld(ctx, byKey.QUINOA, { labelTop: true });
  for (const w of WORLDS) if (w.key !== 'QUINOA') drawWorld(ctx, w, { labelTop: w.key === 'TEFF' });
  if (highlight) {
    const w = byKey[highlight];
    ctx.strokeStyle = '#7fc98a'; ctx.lineWidth = 2.5; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.arc(w.x, w.y, w.r + 14, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, w.x - 40, w.y - w.r - 24, 'SCAN 100%', 12, '#7fc98a', true);
  }
  drawShip(ctx, ship[0], ship[1], ship[2], shipScale);
}

export function drawShot(ctx, n, S) {
  if (n === 1) {
    drawChart(ctx, S);
    // THE BLIGHT label sits over the wall; AMARANTH label is inside it already
    drawTopBar(ctx, S);
    drawDilemma(ctx, S);
    drawBottomBar(ctx, S);
    return;
  }
  if (n === 2) {
    drawChart(ctx, S, { ship: [700, 260, -0.35], highlight: 'BARLEY' });
    drawTopBar(ctx, S);
    drawRouteTable(ctx, S, 16, 480, 620, 172);
    drawBoarding(ctx, S, 652, 480, 300, 172);
    drawLogPanel(ctx, S, 968, 480, 296, 172);
    drawBottomBar(ctx, S);
    return;
  }
  if (n === 3) { drawRover(ctx, S); return; }
  // shot 4 — arrival
  drawSky(ctx);
  drawBlight(ctx);
  drawWorld(ctx, WORLDS.find((w) => w.key === 'QUINOA'), { x: 300, y: 330, r: 200, label: false });
  drawShip(ctx, 720, 500, -0.3, 1.3);
  drawTopBar(ctx, S);
  panel(ctx, 620, 120, 560, 150);
  label(ctx, 640, 150, 'QUINOA OPENS ITS DOORS', 20, AMBER, true);
  label(ctx, 640, 180, '300 SOULS SAFE — THE SEED BANK IS HOME', 13, '#f2e6c8', true);
  label(ctx, 640, 206, 'HEIRLOOM STRAIN 3 SECURED AT TEFF — VAULT 3/3', 11, '#7fc98a');
  label(ctx, 640, 228, 'CONTRACTS 12/30 · SITES 41/48 · FUEL 12 LEFT', 11, '#d8cdb2');
  label(ctx, 640, 252, 'PRESS R TO FLY AGAIN', 10, DIM);
  drawLogPanel(ctx, S, 620, 290, 560, 170, 'ARRIVAL LOG');
  drawRouteTable(ctx, S, 16, 480, 620, 172);
  drawBottomBar(ctx, S);
}

// ---------- rover scene (shot 3) ----------
function drawRover(ctx, S) {
  // MILLET sky: ash-orange dusk
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#1c0f08'); g.addColorStop(0.5, '#3c1e0e'); g.addColorStop(1, '#120a06');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const rnd = mulberry32(77);
  for (let i = 0; i < 60; i++) { ctx.globalAlpha = 0.3 + rnd() * 0.5; ctx.fillStyle = '#ffd27d'; ctx.fillRect(rnd() * W, rnd() * 300, 1.5, 1.5); }
  ctx.globalAlpha = 1;
  // distant volcano + glow
  const vg = ctx.createRadialGradient(980, 300, 10, 980, 300, 260);
  vg.addColorStop(0, 'rgba(255,120,40,0.5)'); vg.addColorStop(1, 'rgba(255,120,40,0)');
  ctx.fillStyle = vg; ctx.fillRect(700, 40, 560, 520);
  ctx.fillStyle = '#241208';
  ctx.beginPath(); ctx.moveTo(820, 420); ctx.lineTo(980, 180); ctx.lineTo(1140, 420); ctx.closePath(); ctx.fill();
  // lava glow down the slopes + smoke above the crater
  ctx.strokeStyle = '#ff8a2c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(980, 190); ctx.lineTo(940, 300); ctx.lineTo(920, 380); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(980, 190); ctx.lineTo(1024, 310); ctx.lineTo(1050, 390); ctx.stroke();
  ctx.fillStyle = 'rgba(200,160,140,0.35)';
  for (let i = 0; i < 8; i++) {
    ctx.beginPath(); ctx.arc(960 + rnd() * 50, 120 + rnd() * 50 - i * 6, 4 + rnd() * 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#ffb050'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(980, 180); ctx.lineTo(980, 130); ctx.stroke();
  // ground: ash ridges
  ctx.fillStyle = '#2e1a0e'; ctx.fillRect(0, 420, W, 300);
  ctx.fillStyle = '#3c2412';
  ctx.beginPath(); ctx.moveTo(0, 470);
  for (let x = 0; x <= W; x += 80) ctx.lineTo(x, 450 + rnd() * 40);
  ctx.lineTo(W, 720); ctx.lineTo(0, 720); ctx.closePath(); ctx.fill();
  // glowing lava cracks on the ground
  ctx.strokeStyle = '#ff9a3c'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    let px = rnd() * W, py = 480 + rnd() * 200;
    ctx.beginPath(); ctx.moveTo(px, py);
    for (let s = 0; s < 4; s++) { px += (rnd() - 0.5) * 60; py += rnd() * 24; ctx.lineTo(px, py); }
    ctx.stroke();
  }
  // beacon tower
  ctx.fillStyle = '#6a5a48'; ctx.fillRect(880, 300, 14, 130);
  ctx.fillStyle = '#7fc98a'; ctx.beginPath(); ctx.arc(887, 292, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(127,201,138,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(887, 292, 22, 0, Math.PI * 2); ctx.stroke();
  label(ctx, 700, 300, 'BEACON — STRAIN 2 HERE', 11, '#7fc98a', true);
  // rover — clear of both bottom panels, on the open ground
  ctx.save(); ctx.translate(760, 455);
  ctx.fillStyle = '#c8a050'; ctx.fillRect(-46, -22, 92, 26);
  ctx.fillStyle = '#8a6420'; ctx.fillRect(-46, -22, 92, 8);
  ctx.fillStyle = '#2a2a30';
  ctx.beginPath(); ctx.arc(-28, 8, 12, 0, Math.PI * 2); ctx.arc(28, 8, 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe9a0'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(46, -14); ctx.lineTo(90, -40); ctx.stroke();
  ctx.fillStyle = '#ffe9a0'; ctx.beginPath(); ctx.arc(92, -42, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.font = FONT(11, true); ctx.fillStyle = '#f2e6c8';
  ctx.fillText('ROVER — SV GRANARY LANDER', 760, 432);
  ctx.textAlign = 'left';
  // HUD
  drawTopBar(ctx, S);
  panel(ctx, 16, 480, 560, 172);
  label(ctx, 32, 508, 'MILLET SURFACE — ROVER OPS', 13, AMBER, true);
  label(ctx, 32, 534, 'LEG 03 MILLET 16−4=12 — FUEL 42 → 30', 12, '#f2e6c8', true);
  label(ctx, 32, 558, 'ROVER DOWN — HULL 84 → 72 (−12)', 12, '#f2e6c8');
  label(ctx, 32, 582, 'HEIRLOOM STRAIN 2 SECURED — VAULT 1 → 2', 12, '#7fc98a', true);
  label(ctx, 32, 606, 'CREW 15 → 21 · RESCUED 201 → 225 (+24)', 12, '#f2e6c8');
  label(ctx, 32, 630, 'DRIVE ← → · ENTER AT THE BEACON', 10, DIM);
  drawLogPanel(ctx, S, 592, 480, 672, 172);
  drawBottomBar(ctx, S);
}
