// Level data for Second Look: Twin Postcards.
// Each scene is painted twice from the same painter; the right-hand postcard
// applies every difference listed here. A difference is a hit circle in panel
// coordinates (the panel is PANEL_W x PANEL_H logical units) plus a label the
// win screen can recap. The painters in scenes.js key their altered details
// off these ids, so ids must stay stable and unique. Labels double as the
// found-toast text, so they stay short enough to read at a glance. Hit
// radii are deliberately generous (small details get 26+) — the challenge
// is spotting, not pixel-hunting — and no two circles crowd each other.

export const PANEL_W = 600;
export const PANEL_H = 620;

export const LEVELS = [
  {
    id: 'harbour',
    name: 'Harbour at Dawn',
    difficulty: 'Gentle',
    tagline: 'Gulls, sails and the first ferry light',
    time: 180,
    hints: 3,
    accent: '#ffb454',
    differences: [
      { id: 'h-lighthouse-band', x: 505, y: 205, r: 32, label: 'A lighthouse band changed colour' },
      { id: 'h-gull', x: 365, y: 92, r: 26, label: 'One gull flew away' },
      { id: 'h-flag', x: 266, y: 199, r: 26, label: 'The masthead flag changed colour' },
      { id: 'h-crate-number', x: 118, y: 552, r: 30, label: 'The crate number changed' },
      { id: 'h-buoy', x: 366, y: 492, r: 34, label: 'The buoy drifted' },
      { id: 'h-window', x: 86, y: 278, r: 26, label: 'A cottage window went dark' },
      { id: 'h-starfish', x: 455, y: 575, r: 26, label: 'A starfish appeared on the dock' },
    ],
  },
  {
    id: 'market',
    name: 'Night Market',
    difficulty: 'Steady',
    tagline: 'Lanterns, spice jars and a very patient cat',
    time: 170,
    hints: 3,
    accent: '#ff7a9e',
    differences: [
      { id: 'm-lantern', x: 150, y: 116, r: 28, label: 'One lantern changed colour' },
      { id: 'm-sign', x: 300, y: 192, r: 36, label: 'The tea sign price changed' },
      { id: 'm-awning', x: 94, y: 234, r: 30, label: 'An awning stripe vanished' },
      { id: 'm-jar', x: 505, y: 358, r: 26, label: 'A spice jar is missing' },
      { id: 'm-orange', x: 105, y: 383, r: 26, label: 'One orange rolled away' },
      { id: 'm-cat', x: 330, y: 552, r: 32, label: "The cat's collar changed colour" },
      { id: 'm-star', x: 452, y: 54, r: 27, label: 'A star went out' },
      { id: 'm-tassel', x: 252, y: 288, r: 27, label: 'A tassel fell from the awning' },
    ],
  },
  {
    id: 'greenhouse',
    name: 'Botanical Greenhouse',
    difficulty: 'Tricky',
    tagline: 'Ferns, butterflies and warm glass light',
    time: 160,
    hints: 3,
    accent: '#7fe0a8',
    differences: [
      { id: 'g-flower', x: 95, y: 358, r: 30, label: 'A bloom changed colour' },
      { id: 'g-butterfly', x: 432, y: 148, r: 28, label: 'A butterfly left' },
      { id: 'g-pot', x: 485, y: 502, r: 30, label: 'A pot band changed colour' },
      { id: 'g-can', x: 148, y: 528, r: 32, label: 'The watering can changed colour' },
      { id: 'g-sign', x: 300, y: 102, r: 42, label: 'The house number changed' },
      { id: 'g-mushroom', x: 368, y: 572, r: 27, label: 'A mushroom sprouted' },
      { id: 'g-planter', x: 192, y: 176, r: 36, label: 'A hanging planter swung over' },
      { id: 'g-leaf', x: 500, y: 332, r: 32, label: 'A great leaf is missing' },
      { id: 'g-clock', x: 300, y: 232, r: 28, label: 'The clock shows a different time' },
    ],
  },
  {
    id: 'observatory',
    name: 'Mountain Observatory',
    difficulty: 'Sharp-eyed',
    tagline: 'Thin air, thick stars and one owl on duty',
    time: 150,
    hints: 3,
    accent: '#9ecbff',
    differences: [
      { id: 'o-ring', x: 500, y: 95, r: 36, label: 'The planet lost its ring' },
      { id: 'o-crater', x: 80, y: 72, r: 26, label: 'A new crater darkened the moon' },
      { id: 'o-window', x: 135, y: 462, r: 27, label: 'A cabin window went dark' },
      { id: 'o-telescope', x: 412, y: 330, r: 34, label: 'The telescope band changed colour' },
      { id: 'o-owl', x: 285, y: 428, r: 28, label: 'The owl flew off' },
      { id: 'o-lantern', x: 332, y: 558, r: 28, label: 'A path lantern changed colour' },
      { id: 'o-sign', x: 202, y: 572, r: 38, label: 'The altitude sign changed' },
      { id: 'o-smoke', x: 106, y: 350, r: 28, label: 'A smoke puff is missing' },
      { id: 'o-star', x: 300, y: 118, r: 27, label: 'A constellation star went out' },
      { id: 'o-snow', x: 552, y: 498, r: 30, label: 'Snow slipped off a pine' },
    ],
  },
];
