// THE LAST HARVEST — playable loop + deterministic shot mode.
// ?shot=1..4 renders one fixed frame (same seed, same frame, every run).
// Without ?shot, the game plays: WASD thrust with drift, 1-8 select, ENTER fly,
// T ride the Blight, SPACE scan, E board, R rover, ESC leave, R restart.
import { stateFor, BASE } from './state.js';
import { WORLDS, LEGS, BOARDING } from './worlds.js';
import { W, H, drawShot, drawSky, drawBlight, drawWorld, drawShip, drawTopBar, drawBottomBar, drawDilemma } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);

const S = { ...BASE, log: [...BASE.log || []] };
import { LOG_BASE } from './state.js';
S.log = [...LOG_BASE];

// live play state
const ship = { x: 620, y: 380, vx: 0, vy: 0, ang: -0.5 };
let selected = 0, mode = 'pilot', lit = BOARDING.lit, msg = '';
let rover = { x: 560, moving: false };
const keys = {};

function flyTo(w) {
  const leg = LEGS.find((l) => l.to === w.key);
  const cost = leg ? (S.lane ? Math.max(0, leg.cost - 4) : leg.cost) : 0;
  if (S.fuel < cost) { msg = `NOT ENOUGH FUEL — ${w.name} NEEDS ${cost}, TANK ${S.fuel}`; return; }
  S.fuel -= cost; S.sol += 0; // SOL advances on scan/rover, not per leg
  S.sites = Math.min(S.sitesMax, S.sites + 1);
  S.log.push(`SOL ${S.sol}  FLEW TO ${w.name} — ${cost} FUEL, TANK ${S.fuel}`);
  msg = `ARRIVED ${w.name} — ${cost} FUEL`;
  ship.x = w.x; ship.y = w.y - w.r - 40;
}
function scan() {
  if (S.lane) { msg = 'LANE ALREADY OPEN'; return; }
  S.lane = true; S.fuel = Math.max(0, S.fuel - 7); S.sol += 1; S.sites += 1;
  S.log.push(`SOL ${S.sol}  BARLEY SCAN — SHORTCUT LANE OPEN, ALL LEGS -4 FUEL`);
  msg = 'SCAN 100% — LANE OPEN, ALL LEGS −4 FUEL';
}
function board() {
  if (lit >= 3) { msg = 'CHAFF ALREADY LIT — CONTRACT CLOSED'; return; }
  lit += 1;
  S.log.push(`SOL ${S.sol}  CHAFF CONDUIT ${lit}/3 LIT — AIRLOCK ${BOARDING.airlock}`);
  if (lit === 3) {
    S.contracts = Math.min(S.contractsMax, S.contracts + 1);
    S.log.push(`SOL ${S.sol}  CHAFF FULLY LIT — NEW EVAC CONTRACT ${S.contracts}/${S.contractsMax}`);
    msg = 'ALL 3 LIT — NEW EVAC CONTRACT';
  } else msg = `CONDUIT ${lit}/3 LIT`;
}
function roverSecure() {
  if (S.vault >= 2) { msg = 'STRAIN 2 ALREADY SECURED'; return; }
  S.vault = 2; S.crew += 6; S.rescued += 24; S.hull = Math.max(0, S.hull - 12); S.sol += 1;
  S.log.push(`SOL ${S.sol}  HEIRLOOM STRAIN 2 SECURED — VAULT 1 -> 2, CREW +6, RESCUED +24`);
  msg = 'HEIRLOOM STRAIN 2 SECURED';
}

function drawLive() {
  // chart view with live state (cover layout, live numbers)
  drawShot(ctx, 1, { ...S, blightClock: BOARDING.airlock });
  if (msg) {
    ctx.font = 'bold 13px ui-monospace, "Courier New", monospace';
    ctx.fillStyle = '#ffe9a0'; ctx.textAlign = 'center';
    ctx.fillText(msg, 640, 60); ctx.textAlign = 'left';
  }
  if (mode === 'rover') {
    // overlay a small rover readout on the chart
    ctx.fillStyle = 'rgba(4,8,14,0.86)'; ctx.fillRect(452, 560, 400, 92);
    ctx.strokeStyle = '#e8b64c'; ctx.strokeRect(452.5, 560.5, 399, 91);
    ctx.font = '12px ui-monospace, monospace'; ctx.fillStyle = '#f2e6c8';
    ctx.fillText('ROVER ON MILLET — ← → DRIVE · ENTER SECURE STRAIN', 464, 584);
    ctx.fillText(`VAULT ${S.vault}/3 · HULL ${S.hull}% · [ESC] LEAVE`, 464, 606);
    ctx.fillText('BEACON AHEAD — DRIVE RIGHT TO REACH IT', 464, 628);
  }
  if (mode === 'board') {
    ctx.fillStyle = 'rgba(4,8,14,0.86)'; ctx.fillRect(452, 560, 400, 92);
    ctx.strokeStyle = '#e8b64c'; ctx.strokeRect(452.5, 560.5, 399, 91);
    ctx.font = '12px ui-monospace, monospace'; ctx.fillStyle = '#f2e6c8';
    ctx.fillText(`ISV CHAFF — CONDUITS ${lit}/3 LIT · AIRLOCK ${BOARDING.airlock}`, 464, 584);
    ctx.fillText('[E] ROUTE NEXT CONDUIT · [ESC] LEAVE', 464, 606);
    ctx.fillText('ALL 3 LIT PAYS A NEW EVAC CONTRACT', 464, 628);
  }
}

function step() {
  if (shot) return; // shot mode: one frame, drawn below
  // thrust with drift
  const th = 0.12;
  if (keys.w || keys.arrowup) ship.vy -= th;
  if (keys.s || keys.arrowdown) ship.vy += th;
  if (keys.a || keys.arrowleft) ship.vx -= th;
  if (keys.d || keys.arrowright) ship.vx += th;
  ship.vx *= 0.985; ship.vy *= 0.985;
  ship.x = Math.max(60, Math.min(1220, ship.x + ship.vx));
  ship.y = Math.max(60, Math.min(640, ship.y + ship.vy));
  if (Math.hypot(ship.vx, ship.vy) > 0.4) ship.ang = Math.atan2(ship.vy, ship.vx);
  if (mode === 'rover') {
    if (keys.a || keys.arrowleft) rover.x -= 3;
    if (keys.d || keys.arrowright) rover.x += 3;
    rover.x = Math.max(80, Math.min(1200, rover.x));
  }
  drawLive();
  requestAnimationFrame(step);
}

addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;
  if (shot) return;
  if (k === 'escape') { mode = 'pilot'; msg = ''; return; }
  if (k === 'r' && (S.rescued >= S.rescuedMax || mode === 'over')) { location.reload(); return; }
  if (k >= '1' && k <= '8') { selected = Number(k) - 1; msg = `SELECTED ${WORLDS[selected].name} — ENTER TO FLY`; return; }
  if (k === 'enter') {
    if (mode === 'rover') { roverSecure(); return; }
    flyTo(WORLDS[selected]); return;
  }
  if (k === ' ') { e.preventDefault(); scan(); return; }
  if (k === 't') { msg = 'RIDE THE BLIGHT ARMED — 0 FUEL, HULL −16, SEED +60, BLIGHT +1 DAY'; return; }
  if (k === 'e') { mode = 'board'; board(); return; }
  if (k === 'r') { mode = 'rover'; msg = 'ROVER DEPLOYED ON MILLET'; return; }
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('click', (e) => {
  if (shot) return;
  const r = canvas.getBoundingClientRect();
  const mx = (e.clientX - r.left) * (W / r.width), my = (e.clientY - r.top) * (H / r.height);
  let best = -1, bd = 1e9;
  WORLDS.forEach((w, i) => { const d = Math.hypot(mx - w.x, my - w.y); if (d < w.r + 30 && d < bd) { bd = d; best = i; } });
  if (best >= 0) { if (selected === best) flyTo(WORLDS[best]); else { selected = best; msg = `SELECTED ${WORLDS[best].name} — CLICK AGAIN TO FLY`; } }
});

if (shot >= 1 && shot <= 4) {
  const st = stateFor(shot);
  drawShot(ctx, shot, st);
  document.getElementById('status').textContent =
    `THE LAST HARVEST — shot ${shot}: SOL ${st.sol}, FUEL ${st.fuel}, RESCUED ${st.rescued}/${st.rescuedMax}.`;
} else {
  drawLive();
  requestAnimationFrame(step);
}
