// THE LAST HARVEST — the Rye Reach: 8 worlds + 10 priced legs.
// Fresh names throughout; none reused from ECLIPSE / CHARTKEEPER / ARKLIGHT /
// TIDEFALL / EMBERLIGHT / SALVAGE ROAD.
export const WORLDS = [
  { key: 'RYE',     name: 'RYE',     kind: 'grain',  x: 580, y: 175, r: 46, color: '#e8b64c', halo: '#d9a441',
    tag: 'AMBER GRAIN WORLD', note: 'LAST BEACON CHART' },
  { key: 'BARLEY',  name: 'BARLEY',  kind: 'storm',  x: 740, y: 130, r: 40, color: '#7fb8a8', halo: '#5fae9c',
    tag: 'STORM WORLD', note: 'SCAN SHORTCUT −4 FUEL/LEG' },
  { key: 'MILLET',  name: 'MILLET',  kind: 'ash',    x: 790, y: 340, r: 44, color: '#c96a3b', halo: '#b85a2e',
    tag: 'ASH / VOLCANIC WORLD', note: 'MINERS BEG FOR RESCUE' },
  { key: 'SORGHUM', name: 'SORGHUM', kind: 'ocean',  x: 580, y: 545, r: 38, color: '#4d8fb8', halo: '#3f7ea8',
    tag: 'OCEAN WORLD', note: 'TIDE FARMS' },
  { key: 'OAT',     name: 'OAT',     kind: 'ice',    x: 960, y: 235, r: 40, color: '#a8c8d8', halo: '#8fb8c8',
    tag: 'ICE WORLD · AURORA', note: 'BLIGHT IN 3 DAYS' },
  { key: 'TEFF',    name: 'TEFF',    kind: 'rock',   x: 1020, y: 465, r: 34, color: '#9a8a78', halo: '#8a7a68',
    tag: 'BARREN ROCK + DERELICT', note: 'ISV CHAFF — BOARD HERE' },
  { key: 'QUINOA',  name: 'QUINOA',  kind: 'giant',  x: 225, y: 300, r: 165, color: '#e8b64c', halo: '#d9a441',
    tag: 'RINGED HARVEST GIANT', note: 'THE GARDEN — DESTINATION' },
  { key: 'AMARANTH',name: 'AMARANTH',kind: 'lost',   x: 1150, y: 140, r: 44, color: '#6a6a72', halo: '#55555c',
    tag: 'LOST TO THE BLIGHT', note: 'TAKEN SOL 11' },
];

// Ten priced legs. Route total 162 FUEL vs tank 49 — the route is the puzzle.
// Dilemma legs: 01 RYE 14 + 03 MILLET 16 + 07 QUINOA 22 = 52 > FUEL 49.
export const LEGS = [
  { n: '01', from: 'ANCHOR', to: 'RYE',     cost: 14, dilemma: true },
  { n: '02', from: 'RYE',    to: 'BARLEY',  cost: 11 },
  { n: '03', from: 'BARLEY', to: 'MILLET',  cost: 16, dilemma: true },
  { n: '04', from: 'MILLET', to: 'SORGHUM', cost: 13 },
  { n: '05', from: 'SORGHUM',to: 'OAT',     cost: 15 },
  { n: '06', from: 'OAT',    to: 'TEFF',    cost: 12 },
  { n: '07', from: 'TEFF',   to: 'QUINOA',  cost: 22, dilemma: true },
  { n: '08', from: 'RYE',    to: 'SORGHUM', cost: 18 },
  { n: '09', from: 'MILLET', to: 'TEFF',    cost: 17 },
  { n: '10', from: 'OAT',    to: 'QUINOA',  cost: 24 },
];

export const ROUTE_TOTAL = LEGS.reduce((s, l) => s + l.cost, 0); // 162
export const DILEMMA_MATH = 'RYE 14 + MILLET 16 + QUINOA 22 = 52 > FUEL 49';

// Boarding board: ISV CHAFF at TEFF. Conduits light one at a time (E);
// all 3 lit pays out a new evac contract (shot 4: CONTRACTS 11 -> 12).
export const BOARDING = {
  ship: 'ISV CHAFF', at: 'TEFF', conduits: ['A — REACTOR BUS', 'B — AIRLOCK BUS', 'C — DOCK BUS'],
  lit: 2, airlock: '03:12', action: 'CUT BULKHEAD [3]',
};
