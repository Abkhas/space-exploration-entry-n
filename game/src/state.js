// THE LAST HARVEST — one reconciled state object, played forward across the 4 shots.
// Every number on every shot comes from this object; nothing is typed twice.
export const BASE = {
  sol: 12, fuel: 49, fuelMax: 60, hull: 84, crew: 15, seed: 120,
  contracts: 11, contractsMax: 30, sites: 34, sitesMax: 48,
  vault: 1, vaultMax: 3, rescued: 201, rescuedMax: 300,
  blightClock: '03:12', deadline: 20, lane: false, // BARLEY shortcut lane, -4 fuel/leg
};

export const LOG_BASE = [
  'SOL 11 08:20 ANCHOR LEFT — SEEDS ABOARD',
  'SOL 11 14:02 AMARANTH LOST TO THE BLIGHT',
  'SOL 12 06:40 RYE CHART SECURED',
  'SOL 12 09:15 MILLET MINERS — 24 SOULS',
];

// Shot states: BASE played forward. Leg costs already include the -4 BARLEY lane
// where the lane is active (scan shot 2 turns it on).
export const SHOTS = {
  1: { ...BASE, log: [...LOG_BASE, 'SOL 12 10:31 DILEMMA — RYE OR MILLET'] },
  2: { ...BASE, sol: 13, fuel: 42, sites: 35, lane: true,
       log: [...LOG_BASE,
         'SOL 13 07:44 BARLEY SCAN — LANE OPEN, −4',
         'SOL 13 07:45 LEG 02 BARLEY 11-4=7',
         'SOL 13 07:46 ISV CHAFF — 2/3 CONDUITS LIT'] },
  3: { ...BASE, sol: 14, fuel: 30, hull: 72, vault: 2, crew: 21, rescued: 225, sites: 37, lane: true,
       log: [...LOG_BASE,
         'SOL 14 11:02 LEG 03 MILLET 16-4=12',
         'SOL 14 11:20 ROVER DOWN — HULL 84 → 72',
         'SOL 14 11:31 STRAIN 2 SECURED — VAULT 2'] },
  4: { ...BASE, sol: 15, fuel: 12, vault: 3, contracts: 12, sites: 41, rescued: 300, lane: true,
       log: [...LOG_BASE,
         'SOL 15 16:05 LEG 07 QUINOA 22-4=18',
         'SOL 15 16:40 QUINOA OPENS ITS DOORS',
         'SOL 15 16:41 CONTRACT 12/30 — TEFF EVAC'] },
};

export function stateFor(shot) { return SHOTS[shot] || SHOTS[1]; }
