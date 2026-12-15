// The four postcard painters. Each paints one 600x620 panel; `d` is the set of
// difference ids to apply (empty for the left postcard, full for the right).
// Decorative scatter uses a fixed seed per scene so both panels match exactly
// apart from the deliberate differences listed in levels.js.

import { rng, rr, circ, ell, poly, line, txt, grad, glow, star, leaf, lantern, pine, cloud, vignette, grain, sparkle, groundShadow } from './paint-kit.js';

function gull(c, x, y, s, col = '#33506b') {
  c.beginPath();
  c.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  c.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  c.strokeStyle = col;
  c.lineWidth = 2.4 * s;
  c.lineCap = 'round';
  c.stroke();
}

function windowPane(c, x, y, w, h, lit) {
  rr(c, x - w / 2, y - h / 2, w, h, 2);
  c.fillStyle = lit ? '#ffd97a' : '#33475e';
  c.fill();
  c.strokeStyle = 'rgba(40,30,20,0.55)';
  c.lineWidth = 1.6;
  c.stroke();
  line(c, x, y - h / 2, x, y + h / 2, 'rgba(40,30,20,0.45)', 1.4);
  line(c, x - w / 2, y, x + w / 2, y, 'rgba(40,30,20,0.45)', 1.4);
  if (lit) glow(c, x, y, w * 1.5, 'rgba(255,205,100,0.28)');
}

function crate(c, x, y, w, h, label) {
  rr(c, x, y, w, h, 4);
  c.fillStyle = '#a9743f';
  c.fill();
  c.strokeStyle = '#7c5227';
  c.lineWidth = 3;
  c.stroke();
  line(c, x + 3, y + h / 3, x + w - 3, y + h / 3, '#8a5f30', 2.4);
  line(c, x + 3, y + (2 * h) / 3, x + w - 3, y + (2 * h) / 3, '#8a5f30', 2.4);
  line(c, x + 4, y + 4, x + w - 4, y + h - 4, 'rgba(124,82,39,0.5)', 2.4);
  line(c, x + w - 4, y + 4, x + 4, y + h - 4, 'rgba(124,82,39,0.5)', 2.4);
  if (label) {
    circ(c, x + w / 2, y + h / 2, 17, '#f3e2c2');
    c.strokeStyle = '#7c5227';
    c.lineWidth = 2;
    c.stroke();
    txt(c, label, x + w / 2, y + h / 2 + 1, 24, '#6b4423', 'center', 800, 'Georgia, serif');
  }
}

function barrel(c, x, y, s = 1) {
  ell(c, x, y - 34 * s, 20 * s, 7 * s, '#96683a');
  poly(c, [[x - 20 * s, y - 34 * s], [x + 20 * s, y - 34 * s], [x + 17 * s, y], [x - 17 * s, y]], '#b07c44');
  ell(c, x, y - 17 * s, 21 * s, 6 * s, 'rgba(0,0,0,0)');
  c.strokeStyle = '#5e4630';
  c.lineWidth = 3 * s;
  for (const f of [0.86, 0.5, 0.14]) {
    c.beginPath();
    c.ellipse(x, y - 34 * s * f, 20 * s, 6 * s, 0, 0.15, Math.PI - 0.15);
    c.stroke();
  }
  ell(c, x, y - 34 * s, 20 * s, 7 * s, '#c08d50');
}

/* ---------------------------------------------------------------- harbour */

function paintHarbour(c, d) {
  const R = rng(7101);
  grad(c, 0, 0, 600, 330, [[0, '#6fa8dc'], [0.55, '#c9dfef'], [0.82, '#ffd9a3'], [1, '#ffb37a']]);
  glow(c, 108, 112, 130, 'rgba(255,214,130,0.75)');
  circ(c, 108, 112, 40, '#ffe9b0');
  circ(c, 108, 112, 33, '#fff3cf');
  cloud(c, 250, 62, 0.9, 'rgba(255,244,230,0.92)');
  cloud(c, 470, 48, 0.7, 'rgba(255,238,222,0.9)');
  cloud(c, 70, 196, 0.62, 'rgba(255,230,214,0.85)');
  cloud(c, 395, 150, 0.55, 'rgba(255,240,226,0.8)');
  // Gulls — one of the flock is a difference.
  const gulls = [[300, 70, 1], [365, 92, 1.15], [430, 66, 0.85], [205, 128, 0.8], [520, 120, 0.9], [150, 60, 0.7]];
  for (const [x, y, s] of gulls) {
    if (x === 365 && d.has('h-gull')) continue;
    gull(c, x, y, s);
  }
  // Headlands.
  poly(c, [[0, 318], [0, 262], [70, 238], [150, 258], [215, 292], [240, 318]], '#5d7d8c');
  poly(c, [[600, 318], [600, 250], [545, 232], [490, 262], [455, 318]], '#54707f');
  poly(c, [[0, 318], [0, 292], [90, 272], [180, 300], [225, 318]], '#6d8f7a');

  // Cottages on the left shore.
  const cottages = [
    { x: 26, y: 318, w: 74, h: 58, wall: '#f2e3c8', roof: '#b5503c' },
    { x: 104, y: 318, w: 64, h: 48, wall: '#dcebf2', roof: '#44617e' },
    { x: 170, y: 318, w: 56, h: 42, wall: '#f6dcc0', roof: '#8a5a34' },
  ];
  for (const hse of cottages) {
    c.fillStyle = hse.wall;
    c.fillRect(hse.x, hse.y - hse.h, hse.w, hse.h);
    poly(c, [[hse.x - 6, hse.y - hse.h], [hse.x + hse.w + 6, hse.y - hse.h], [hse.x + hse.w / 2, hse.y - hse.h - 26]], hse.roof);
    c.fillStyle = '#8a8f96';
    c.fillRect(hse.x + hse.w - 16, hse.y - hse.h - 22, 9, 18);
  }
  windowPane(c, 48, 282, 15, 19, true);
  windowPane(c, 86, 278, 15, 19, !d.has('h-window'));
  windowPane(c, 63, 305, 15, 19, true);
  windowPane(c, 124, 288, 14, 17, true);
  windowPane(c, 150, 288, 14, 17, false);
  windowPane(c, 198, 296, 13, 16, true);
  rr(c, 132, 296, 15, 22, 2); c.fillStyle = '#6b4a2f'; c.fill();

  // Lighthouse on its rocks; the middle band is a difference.
  poly(c, [[452, 338], [478, 306], [530, 302], [562, 338], [545, 352], [470, 352]], '#5a6672');
  poly(c, [[478, 318], [500, 300], [528, 314], [518, 338], [488, 338]], '#6c7885');
  c.save();
  poly(c, [[486, 330], [524, 330], [517, 150], [493, 150]], '#f4efe4');
  c.clip();
  const bands = ['#d84f3d', '#f4efe4', d.has('h-lighthouse-band') ? '#1f8a8c' : '#d84f3d', '#f4efe4', '#d84f3d'];
  bands.forEach((col, i) => { c.fillStyle = col; c.fillRect(480, 150 + i * 36, 52, 36); });
  c.fillStyle = 'rgba(0,0,0,0.10)';
  c.fillRect(508, 150, 18, 180);
  c.restore();
  windowPane(c, 505, 172, 11, 15, false);
  windowPane(c, 505, 242, 11, 15, true);
  rr(c, 497, 300, 16, 30, 6); c.fillStyle = '#3c4a57'; c.fill();
  c.fillStyle = '#33414f';
  c.fillRect(488, 140, 34, 12);
  rr(c, 494, 116, 22, 26, 3); c.fillStyle = '#ffe6a1'; c.fill();
  c.strokeStyle = '#33414f'; c.lineWidth = 2.4; c.stroke();
  line(c, 505, 116, 505, 142, '#33414f', 2);
  poly(c, [[490, 116], [520, 116], [505, 98]], '#b5503c');
  glow(c, 505, 129, 46, 'rgba(255,224,150,0.55)');
  poly(c, [[494, 122], [380, 92], [386, 140], [494, 138]], 'rgba(255,232,170,0.16)');

  // Sea.
  grad(c, 0, 318, 600, 196, [[0, '#7fc4c9'], [0.35, '#4f9db0'], [1, '#2e738c']]);
  for (let i = 0; i < 46; i++) {
    const x = R() * 600, y = 330 + R() * 165, w = 12 + R() * 30;
    c.beginPath();
    c.arc(x, y, w / 2, Math.PI * 1.08, Math.PI * 1.92);
    c.strokeStyle = `rgba(255,255,255,${0.16 + R() * 0.3})`;
    c.lineWidth = 2;
    c.stroke();
  }
  for (let i = 0; i < 16; i++) { // sun glitter under the sun
    const y = 326 + i * 10;
    line(c, 108 - 26 + R() * 52, y, 108 - 8 + R() * 40, y, 'rgba(255,220,150,0.55)', 2.6);
  }
  // Broken reflections: cottage windows, the lighthouse lamp and the big
  // sail shimmer in the water as short stacked dashes.
  const reflect = (x, y0, len, colour) => {
    for (let i = 0; i < len; i++) {
      const y = y0 + i * 11;
      const wob = Math.sin(i * 1.7 + x) * 5;
      line(c, x + wob - 9 + (i % 3) * 3, y, x + wob + 9 - (i % 2) * 4, y, colour, 2.6);
    }
  };
  reflect(64, 330, 7, 'rgba(255,214,130,0.4)');
  reflect(505, 356, 11, 'rgba(255,224,150,0.42)');
  reflect(262, 446, 5, 'rgba(255,248,234,0.32)');
  reflect(430, 488, 2, 'rgba(238,243,240,0.3)');
  for (let i = 0; i < 9; i++) sparkle(c, 40 + R() * 520, 340 + R() * 150, 4.5 + R() * 3, 'rgba(255,255,255,0.5)');
  // Distant sail silhouettes.
  for (const [x, y, s] of [[330, 322, 0.5], [415, 330, 0.38], [60, 338, 0.42]]) {
    poly(c, [[x, y], [x, y - 34 * s], [x + 20 * s, y]], 'rgba(255,250,238,0.9)');
    poly(c, [[x - 16 * s, y + 3], [x + 22 * s, y + 3], [x + 14 * s, y + 9 * s], [x - 9 * s, y + 9 * s]], '#5a4632');
  }

  // The big sailboat, centre-left. Its masthead flag is a difference.
  ell(c, 258, 440, 96, 10, 'rgba(20,60,80,0.35)');
  line(c, 258, 196, 258, 418, '#6b4a2f', 5);
  poly(c, [[262, 214], [262, 398], [336, 398]], '#fff8ea');
  poly(c, [[262, 214], [262, 398], [336, 398]], 'rgba(0,0,0,0)');
  c.strokeStyle = 'rgba(150,120,90,0.5)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(262, 214); c.lineTo(336, 398); c.lineTo(262, 398); c.closePath(); c.stroke();
  for (let i = 1; i < 4; i++) line(c, 262, 214 + i * 46, 262 + i * 18.5, 214 + i * 46, 'rgba(190,160,120,0.45)', 1.4);
  poly(c, [[254, 232], [254, 398], [192, 398]], '#f6e8cf');
  c.strokeStyle = 'rgba(150,120,90,0.5)';
  c.beginPath(); c.moveTo(254, 232); c.lineTo(192, 398); c.lineTo(254, 398); c.closePath(); c.stroke();
  circ(c, 292, 330, 13, 'rgba(216,79,61,0.85)');
  star(c, 292, 330, 8, '#fff3d6');
  line(c, 258, 200, 176, 410, 'rgba(60,50,40,0.55)', 1.6);
  line(c, 258, 200, 344, 410, 'rgba(60,50,40,0.55)', 1.6);
  poly(c, [[258, 190], [258, 208], [284, 199]], d.has('h-flag') ? '#7d4fc9' : '#d84f3d');
  poly(c, [[172, 404], [348, 404], [322, 438], [198, 438]], '#a03d2e');
  poly(c, [[172, 404], [348, 404], [342, 416], [180, 416]], '#f2e3c8');
  for (let i = 0; i < 5; i++) circ(c, 212 + i * 26, 426, 5.5, '#ffe6a1');
  rr(c, 238, 384, 44, 20, 3); c.fillStyle = '#7c5227'; c.fill();
  windowPane(c, 252, 394, 12, 12, true);
  windowPane(c, 270, 394, 12, 12, true);

  // Small fishing boat, right.
  ell(c, 430, 484, 62, 8, 'rgba(20,60,80,0.35)');
  line(c, 428, 398, 428, 462, '#6b4a2f', 4);
  poly(c, [[432, 410], [432, 458], [470, 458]], '#eef3f0');
  poly(c, [[424, 418], [424, 458], [396, 458]], '#dfe9e4');
  poly(c, [[428, 394], [428, 406], [444, 400]], '#1f8a8c');
  poly(c, [[378, 458], [482, 458], [464, 482], [394, 482]], '#2e6f7e');
  poly(c, [[378, 458], [482, 458], [476, 468], [386, 468]], '#f2e3c8');
  circ(c, 428, 474, 4.5, '#ffe6a1');
  circ(c, 448, 474, 4.5, '#ffe6a1');

  // Buoy — it drifts in the right postcard.
  const bx = d.has('h-buoy') ? 380 : 340;
  const by = d.has('h-buoy') ? 500 : 490;
  ell(c, bx, by + 14, 24, 5, 'rgba(20,60,80,0.4)');
  poly(c, [[bx - 15, by + 12], [bx + 15, by + 12], [bx + 8, by - 12], [bx - 8, by - 12]], '#d84f3d');
  c.fillStyle = '#f4efe4';
  c.fillRect(bx - 11, by - 2, 22, 7);
  circ(c, bx, by - 17, 5, '#ffd97a');
  glow(c, bx, by - 17, 18, 'rgba(255,214,130,0.5)');

  // Dock foreground.
  grad(c, 0, 508, 600, 112, [[0, '#9a6b3d'], [1, '#7a5128']]);
  for (let i = 0; i < 9; i++) line(c, 0, 520 + i * 13, 600, 520 + i * 13, 'rgba(70,45,20,0.45)', 2);
  for (let i = 0; i < 12; i++) line(c, i * 54 + (i % 2) * 20, 508, i * 54 + (i % 2) * 20 - 8, 620, 'rgba(70,45,20,0.35)', 2);
  c.fillStyle = '#5e4630';
  for (const x of [36, 210, 392, 566]) c.fillRect(x, 492, 13, 42);
  // Crates, barrels, rope, sacks.
  crate(c, 66, 514, 104, 78, d.has('h-crate-number') ? '9' : '7');
  crate(c, 176, 540, 66, 54, null);
  crate(c, 92, 468, 58, 48, null);
  barrel(c, 272, 596, 1.05);
  barrel(c, 312, 600, 0.9);
  barrel(c, 548, 598, 1);
  ell(c, 372, 590, 34, 13, '#c9a86a');
  ell(c, 372, 590, 24, 9, '#b8945a');
  ell(c, 372, 590, 14, 5.5, '#a37f47');
  ell(c, 492, 588, 30, 24, '#d8c49a');
  ell(c, 492, 566, 13, 9, '#c9b184');
  line(c, 478, 574, 506, 574, '#a37f47', 3);
  // Lamp posts with bunting between them.
  for (const x of [300, 540]) {
    line(c, x, 610, x, 478, '#33414f', 5);
    circ(c, x, 468, 10, '#ffe6a1');
    glow(c, x, 468, 34, 'rgba(255,220,150,0.5)');
    poly(c, [[x - 13, 462], [x + 13, 462], [x, 448]], '#33414f');
  }
  c.beginPath();
  c.moveTo(300, 486);
  c.quadraticCurveTo(420, 532, 540, 486);
  c.strokeStyle = 'rgba(60,50,40,0.7)';
  c.lineWidth = 2;
  c.stroke();
  const flagCols = ['#d84f3d', '#ffb454', '#1f8a8c', '#f2e3c8', '#7d4fc9'];
  for (let i = 0; i < 9; i++) {
    const t = (i + 0.5) / 9;
    const x = 300 + 240 * t;
    const y = 486 + 46 * 2 * t * (1 - t) + 2;
    poly(c, [[x - 9, y], [x + 9, y], [x, y + 17]], flagCols[i % flagCols.length]);
  }
  // Standing gull on a post, shells, and the starfish difference.
  ell(c, 216, 484, 13, 8, '#f4f7f9');
  circ(c, 228, 476, 6, '#f4f7f9');
  poly(c, [[233, 476], [242, 479], [233, 481]], '#ffb454');
  circ(c, 230, 475, 1.6, '#22303c');
  poly(c, [[204, 482], [190, 476], [202, 490]], '#c8d6de');
  for (let i = 0; i < 14; i++) ell(c, 30 + R() * 540, 596 + R() * 18, 5, 3, 'rgba(243,226,194,0.8)');
  if (d.has('h-starfish')) star(c, 455, 575, 14, '#ff8c5a', -0.4);
  else star(c, 428, 600, 11, 'rgba(255,170,120,0.75)', 0.3);
  // Dock dressing: nail heads along the plank seams, a coiled mooring
  // rope by the left post, a fish basket, and lamp-light pooling on the
  // boards so the foreground stops reading as flat stripes.
  for (let i = 0; i < 26; i++) circ(c, 18 + (i % 13) * 47, 526 + Math.floor(i / 13) * 78, 1.9, 'rgba(46,30,14,0.55)');
  ell(c, 250, 606, 26, 9, '#b8945a');
  ell(c, 250, 606, 17, 6, '#a37f47');
  ell(c, 250, 606, 8, 3.4, '#8a6a3a');
  poly(c, [[18, 592], [58, 592], [50, 562], [26, 562]], '#8a5f30');
  for (let i = 0; i < 3; i++) line(c, 22 + i * 2, 572 + i * 8, 54 - i * 2, 572 + i * 8, '#6e4a24', 2.2);
  ell(c, 38, 560, 15, 6, '#c8d6de');
  poly(c, [[24, 560], [12, 552], [14, 566]], '#a9bfca');
  circ(c, 46, 558, 1.8, '#22303c');
  glow(c, 300, 592, 74, 'rgba(255,220,150,0.16)');
  glow(c, 540, 592, 74, 'rgba(255,220,150,0.16)');
  groundShadow(c, 118, 596, 58, 8, 0.2);
  vignette(c, 600, 620, 0.14);
  grain(c, R, 600, 620);
}

/* ----------------------------------------------------------------- market */

function stall(c, x, awningA, awningB, stripeDiffAt) {
  // posts + back wall
  c.fillStyle = 'rgba(30,20,40,0.55)';
  c.fillRect(x + 6, 262, 158, 160);
  c.fillStyle = '#5e4630';
  c.fillRect(x + 2, 250, 9, 262);
  c.fillRect(x + 159, 250, 9, 262);
  // striped awning with scalloped edge
  for (let i = 0; i < 6; i++) {
    let col = i % 2 ? awningB : awningA;
    if (stripeDiffAt === i) col = awningB; // merges with its neighbours: stripe gone
    poly(c, [[x - 8 + i * 31, 252], [x + 23 + i * 31, 252], [x + 17 + i * 31, 212], [x - 2 + i * 31, 212]], col);
    c.beginPath();
    c.arc(x + 7 + i * 31, 252, 15.5, 0, Math.PI);
    c.closePath();
    c.fillStyle = col;
    c.fill();
  }
  poly(c, [[x - 10, 214], [x + 180, 214], [x + 170, 204], [x, 204]], 'rgba(0,0,0,0.25)');
  // counter
  rr(c, x - 2, 408, 174, 104, 5);
  c.fillStyle = '#7a5128';
  c.fill();
  for (let i = 0; i < 5; i++) line(c, x + 8, 428 + i * 19, x + 162, 428 + i * 19, 'rgba(50,32,14,0.5)', 2.4);
  // Wood grain knots and a warm wash of lantern light down the counter.
  for (const [kx, ky] of [[34, 448], [96, 478], [140, 442]]) {
    ell(c, x + kx, ky, 6, 3.4, 'rgba(50,32,14,0.4)');
    ell(c, x + kx, ky, 2.6, 1.6, 'rgba(50,32,14,0.55)');
  }
  grad(c, x - 2, 408, 174, 44, [[0, 'rgba(255,205,130,0.20)'], [1, 'rgba(255,205,130,0)']]);
  rr(c, x - 8, 398, 186, 16, 4);
  c.fillStyle = '#96683a';
  c.fill();
  line(c, x - 4, 402, x + 174, 402, 'rgba(255,230,190,0.35)', 2);
}

function jar(c, x, y, s, body, lid) {
  rr(c, x - 11 * s, y - 26 * s, 22 * s, 28 * s, 6 * s);
  c.fillStyle = body;
  c.fill();
  // Paper label with two ruled lines, same on every jar.
  rr(c, x - 7 * s, y - 15 * s, 14 * s, 10 * s, 2 * s);
  c.fillStyle = 'rgba(247,238,214,0.92)';
  c.fill();
  line(c, x - 4.5 * s, y - 11.5 * s, x + 4.5 * s, y - 11.5 * s, 'rgba(90,64,40,0.6)', 1.3 * s);
  line(c, x - 4.5 * s, y - 8 * s, x + 2.5 * s, y - 8 * s, 'rgba(90,64,40,0.45)', 1.3 * s);
  ell(c, x - 4 * s, y - 16 * s, 4 * s, 8 * s, 'rgba(255,255,255,0.4)');
  rr(c, x - 8 * s, y - 33 * s, 16 * s, 8 * s, 3 * s);
  c.fillStyle = lid;
  c.fill();
}

function paintMarket(c, d) {
  const R = rng(9202);
  grad(c, 0, 0, 600, 620, [[0, '#1c1a3e'], [0.4, '#33265c'], [0.72, '#4a2c5e'], [1, '#2c1e3e']]);
  for (let i = 0; i < 70; i++) {
    const x = R() * 600, y = R() * 200;
    circ(c, x, y, R() * 1.6 + 0.5, `rgba(255,246,220,${0.35 + R() * 0.6})`);
  }
  if (!d.has('m-star')) star(c, 452, 54, 9, '#fff3cf');
  star(c, 120, 40, 6, 'rgba(255,243,207,0.9)');
  star(c, 330, 30, 5, 'rgba(255,243,207,0.8)');
  // Crescent moon.
  glow(c, 528, 68, 62, 'rgba(255,240,200,0.4)');
  circ(c, 528, 68, 27, '#f7ecc8');
  circ(c, 541, 60, 23, '#241d47');
  // Rooftops with lit windows.
  poly(c, [[0, 216], [0, 150], [60, 128], [120, 150], [120, 216]], '#241a3e');
  poly(c, [[470, 216], [470, 140], [535, 118], [600, 142], [600, 216]], '#241a3e');
  poly(c, [[180, 216], [180, 162], [240, 144], [300, 162], [300, 216]], '#2a2048');
  poly(c, [[330, 216], [330, 158], [395, 140], [455, 160], [455, 216]], '#2a2048');
  for (let i = 0; i < 26; i++) {
    const x = 14 + R() * 572, y = 140 + R() * 62;
    if (R() > 0.35) { c.fillStyle = 'rgba(255,205,110,0.85)'; c.fillRect(x, y, 7, 10); }
  }
  // Lantern strings. One lantern on the first string is a difference.
  const strings = [
    { y: 84, sag: 52, cols: ['#ff9e57', '#ff7a9e', '#ffd166', '#7fe0a8', '#ff9e57', '#9ecbff', '#ff7a9e'] },
    { y: 132, sag: 40, cols: ['#ffd166', '#ff7a9e', '#9ecbff', '#ff9e57', '#7fe0a8', '#ffd166'] },
  ];
  strings.forEach((s, si) => {
    c.beginPath();
    c.moveTo(-10, s.y);
    c.quadraticCurveTo(300, s.y + s.sag * 2, 610, s.y);
    c.strokeStyle = 'rgba(10,8,24,0.8)';
    c.lineWidth = 2;
    c.stroke();
    s.cols.forEach((col, i) => {
      const t = (i + 0.5) / s.cols.length;
      const x = -10 + 620 * t;
      const y = s.y + s.sag * 2 * t * (1 - t) * 2 * 0.5 + 16;
      let body = col;
      if (si === 0 && i === 1) {
        // pinned to the difference position
        lantern(c, 150, 116, 17, d.has('m-lantern') ? '#2ec4b6' : '#ff7a9e');
        line(c, 150, 84, 150, 100, 'rgba(10,8,24,0.8)', 2);
        return;
      }
      line(c, x, y - 22, x, y - 14, 'rgba(10,8,24,0.8)', 2);
      lantern(c, x, y, 15, body);
    });
  });

  // Stall signs.
  const signs = [
    { x: 110, label: 'SPICE', col: '#8a4b2a' },
    { x: 300, label: d.has('m-sign') ? 'TEA · 8' : 'TEA · 5', col: '#275e63' },
    { x: 490, label: 'SILK', col: '#6e2f4e' },
  ];
  for (const s of signs) {
    line(c, s.x - 34, 160, s.x - 34, 172, '#1a1430', 2.4);
    line(c, s.x + 34, 160, s.x + 34, 172, '#1a1430', 2.4);
    rr(c, s.x - 56, 170, 112, 44, 8);
    c.fillStyle = s.col;
    c.fill();
    c.strokeStyle = '#e8c98a';
    c.lineWidth = 2.4;
    c.stroke();
    txt(c, s.label, s.x, 193, 25, '#ffe9bd', 'center', 800, 'Georgia, serif');
  }

  stall(c, 25, '#c94f6d', '#f6e3ce', d.has('m-awning') ? 2 : -1);
  stall(c, 215, '#2e7d7b', '#f2e8c9', -1);
  stall(c, 405, '#7d4fc9', '#f6dcc0', -1);

  // Left stall: fruit pyramids. The top orange is a difference.
  const fruitPile = (cx, cy, col, hi) => {
    const rows = [4, 3, 2, 1];
    rows.forEach((n, r) => {
      for (let i = 0; i < n; i++) {
        const x = cx + (i - (n - 1) / 2) * 21;
        const y = cy - r * 17;
        circ(c, x, y, 11, col);
        circ(c, x - 3.5, y - 3.5, 3.4, hi);
      }
    });
  };
  // top orange of the left pile sits at (105, 383)
  fruitPile(105, 434, '#f28c28', 'rgba(255,255,255,0.5)');
  if (d.has('m-orange')) circ(c, 105, 383, 11, '#33265c');
  fruitPile(162, 434, '#c93b4e', 'rgba(255,255,255,0.45)');
  // grapes + melons + scales on the left counter
  for (let i = 0; i < 9; i++) circ(c, 52 + (i % 3) * 13, 386 + Math.floor(i / 3) * 12, 7, '#7d4fc9');
  ell(c, 58, 350, 20, 15, '#3f9e63');
  ell(c, 92, 346, 18, 14, '#57b877');
  line(c, 150, 398, 150, 344, '#c9a86a', 3.4);
  line(c, 122, 352, 178, 352, '#c9a86a', 3);
  ell(c, 122, 366, 17, 6, '#e8c98a');
  ell(c, 178, 366, 17, 6, '#e8c98a');
  circ(c, 122, 358, 8, '#f28c28');
  // sacks of spice in front of the left stall
  for (const [x, col] of [[52, '#e0a458'], [96, '#c94f3d'], [140, '#d9b23c']]) {
    poly(c, [[x - 20, 512], [x + 20, 512], [x + 14, 472], [x - 14, 472]], '#a98a5f');
    ell(c, x, 472, 15, 7, col);
  }

  // Middle stall: teapots, cups, steam, tassels (one tassel is a difference).
  for (let i = 0; i < 7; i++) {
    const x = 232 + i * 20;
    if (x === 252 && d.has('m-tassel')) continue;
    line(c, x, 266, x, 282, '#e8c98a', 2);
    poly(c, [[x - 5, 282], [x + 5, 282], [x, 298]], i % 2 ? '#ff7a9e' : '#ffd166');
  }
  c.fillStyle = '#4a3220';
  c.fillRect(228, 322, 144, 8);
  const potCols = ['#c94f6d', '#2e7d7b', '#e0a458', '#7d4fc9', '#c93b4e'];
  potCols.forEach((col, i) => {
    const x = 246 + i * 28;
    ell(c, x, 308, 12, 10, col);
    circ(c, x, 297, 4, '#e8c98a');
    poly(c, [[x + 10, 304], [x + 19, 298], [x + 11, 312]], col);
  });
  for (let i = 0; i < 6; i++) {
    const x = 240 + i * 24;
    poly(c, [[x - 8, 380], [x + 8, 380], [x + 6, 394], [x - 6, 394]], i % 2 ? '#f2e8c9' : '#9ecbff');
  }
  ell(c, 300, 368, 30, 17, '#8a5a34'); // big kettle
  circ(c, 300, 350, 6, '#e8c98a');
  poly(c, [[326, 360], [344, 350], [328, 374]], '#8a5a34');
  c.beginPath();
  c.arc(300, 362, 26, Math.PI * 1.05, Math.PI * 1.95);
  c.strokeStyle = '#5e4630'; c.lineWidth = 4; c.stroke();
  for (const dx of [-12, 0, 12]) {
    c.beginPath();
    c.moveTo(300 + dx, 338);
    c.bezierCurveTo(292 + dx, 324, 308 + dx, 316, 300 + dx, 302);
    c.strokeStyle = 'rgba(255,255,255,0.5)';
    c.lineWidth = 2.6;
    c.stroke();
  }
  jar(c, 248, 440, 1.1, '#c94f3d', '#5e4630');
  jar(c, 282, 440, 1.1, '#d9b23c', '#5e4630');
  jar(c, 316, 440, 1.1, '#3f9e63', '#5e4630');
  jar(c, 350, 440, 1.1, '#7d4fc9', '#5e4630');

  // Right stall: silk bolts + spice jars (one jar is a difference).
  const silks = ['#c94f6d', '#2ec4b6', '#ffb454', '#7d4fc9', '#ff7a9e', '#3f9e63'];
  silks.forEach((col, i) => {
    const x = 424 + i * 24;
    rr(c, x, 292, 18, 104, 7);
    c.fillStyle = col;
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.28)';
    c.fillRect(x + 3, 296, 4, 96);
    ell(c, x + 9, 292, 9, 5, 'rgba(0,0,0,0.25)');
  });
  c.fillStyle = '#4a3220';
  c.fillRect(414, 388, 152, 8);
  const jarCols = ['#e0a458', '#c93b4e', '#3f9e63', '#d9b23c', '#c94f6d', '#2e7d7b'];
  jarCols.forEach((col, i) => {
    const x = 430 + i * 25;
    if (i === 3 && d.has('m-jar')) return; // the jar at (505, 358)
    jar(c, x, 388, 0.95, col, '#e8c98a');
  });
  // the difference jar drawn at its exact spot when present
  if (!d.has('m-jar')) jar(c, 505, 388, 0.95, '#d9b23c', '#e8c98a');
  for (let i = 0; i < 4; i++) {
    rr(c, 428 + i * 36, 428, 30, 22, 4);
    c.fillStyle = silks[(i + 2) % silks.length];
    c.fill();
    line(c, 428 + i * 36, 439, 458 + i * 36, 439, 'rgba(255,255,255,0.5)', 2.4);
  }

  // Ground: cobbles, rugs, baskets.
  grad(c, 0, 512, 600, 108, [[0, '#3a2a52'], [1, '#241a3a']]);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 11; i++) {
      const x = 28 + i * 56 + (row % 2) * 26;
      const y = 534 + row * 24;
      ell(c, x, y, 25, 9, row % 2 ? 'rgba(120,100,160,0.35)' : 'rgba(140,118,180,0.3)');
    }
  }
  poly(c, [[196, 560], [404, 560], [428, 606], [172, 606]], '#7a2f4e');
  poly(c, [[212, 568], [388, 568], [404, 598], [196, 598]], '#93395e');
  for (let i = 0; i < 7; i++) star(c, 232 + i * 23, 583, 6, 'rgba(255,217,160,0.8)');
  // baskets
  for (const [x, col] of [[70, '#f28c28'], [520, '#c93b4e']]) {
    poly(c, [[x - 30, 596], [x + 30, 596], [x + 22, 556], [x - 22, 556]], '#a9743f');
    for (let i = 0; i < 3; i++) line(c, x - 26 + i * 3, 568 + i * 11, x + 26 - i * 3, 568 + i * 11, '#7c5227', 2.4);
    for (let i = 0; i < 5; i++) circ(c, x - 16 + i * 8, 552 - (i % 2) * 7, 8.5, col);
  }
  crate(c, 448, 548, 52, 46, null);
  lantern(c, 186, 556, 15, '#ffd166');
  lantern(c, 420, 540, 13, '#ff7a9e');

  // The cat, sitting centre stage. Its collar is a difference.
  const cx = 330, cy = 566;
  ell(c, cx, cy + 26, 34, 9, 'rgba(0,0,0,0.35)');
  c.beginPath();
  c.moveTo(cx + 16, cy + 22);
  c.quadraticCurveTo(cx + 52, cy + 18, cx + 44, cy - 16);
  c.strokeStyle = '#2b2440';
  c.lineWidth = 9;
  c.lineCap = 'round';
  c.stroke();
  ell(c, cx, cy + 6, 21, 24, '#332b4d');
  ell(c, cx, cy + 14, 12, 15, '#453a66');
  circ(c, cx, cy - 22, 16, '#332b4d');
  poly(c, [[cx - 14, cy - 32], [cx - 4, cy - 34], [cx - 12, cy - 46]], '#332b4d');
  poly(c, [[cx + 14, cy - 32], [cx + 4, cy - 34], [cx + 12, cy - 46]], '#332b4d');
  poly(c, [[cx - 11, cy - 35], [cx - 6, cy - 35], [cx - 10, cy - 42]], '#ff9eb5');
  poly(c, [[cx + 11, cy - 35], [cx + 6, cy - 35], [cx + 10, cy - 42]], '#ff9eb5');
  ell(c, cx - 6, cy - 23, 2.6, 3.6, '#ffd166');
  ell(c, cx + 6, cy - 23, 2.6, 3.6, '#ffd166');
  poly(c, [[cx - 2.4, cy - 17], [cx + 2.4, cy - 17], [cx, cy - 14.4]], '#ff9eb5');
  c.beginPath();
  c.arc(cx, cy - 12, 13, Math.PI * 0.18, Math.PI * 0.82);
  c.strokeStyle = d.has('m-cat') ? '#2ec4b6' : '#e0483e';
  c.lineWidth = 5;
  c.stroke();
  circ(c, cx, cy - 1, 4, '#ffd166');
  ell(c, cx - 13, cy + 27, 9, 5, '#332b4d');
  ell(c, cx + 13, cy + 27, 9, 5, '#332b4d');
  // Lantern light pooling on the cobbles, paper stars strung over the
  // rug, and scattered petals — the foreground gets its own layer.
  glow(c, 120, 566, 96, 'rgba(255,170,90,0.15)');
  glow(c, 300, 580, 110, 'rgba(255,190,110,0.14)');
  glow(c, 486, 562, 92, 'rgba(255,150,170,0.13)');
  c.beginPath();
  c.moveTo(150, 504);
  c.quadraticCurveTo(300, 534, 452, 504);
  c.strokeStyle = 'rgba(10,8,24,0.55)';
  c.lineWidth = 1.8;
  c.stroke();
  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const x = 150 + 302 * t;
    const y = 504 + 30 * 2 * t * (1 - t) + 8;
    star(c, x, y, 7, ['#ffd166', '#ff9eb5', '#9ecbff'][i % 3]);
  }
  for (let i = 0; i < 22; i++) {
    ell(c, 30 + R() * 540, 528 + R() * 82, 4.6, 2.6, `rgba(255,${150 + (i % 3) * 30},180,0.4)`, R() * 3);
  }
  vignette(c, 600, 620, 0.2);
  grain(c, R, 600, 620);
}

/* ------------------------------------------------------------- greenhouse */

function pot(c, x, y, s, body = '#c96f4a', band = null) {
  poly(c, [[x - 20 * s, y - 30 * s], [x + 20 * s, y - 30 * s], [x + 15 * s, y], [x - 15 * s, y]], body);
  rr(c, x - 23 * s, y - 40 * s, 46 * s, 12 * s, 3 * s);
  c.fillStyle = body;
  c.fill();
  c.fillStyle = 'rgba(0,0,0,0.14)';
  c.fillRect(x - 23 * s, y - 31 * s, 46 * s, 3 * s);
  if (band) { c.fillStyle = band; c.fillRect(x - 18 * s, y - 18 * s, 36 * s, 8 * s); }
  ell(c, x, y - 40 * s, 20 * s, 5 * s, '#5e4630');
}

function fern(c, x, y, s, col = '#2e8b57') {
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.34;
    const len = (44 - Math.abs(i - 3) * 6) * s;
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.75,
      x + Math.cos(a) * len, y + Math.sin(a) * len + 12 * s);
    c.strokeStyle = col;
    c.lineWidth = 3.4 * s;
    c.lineCap = 'round';
    c.stroke();
    for (let j = 1; j <= 3; j++) {
      const t = j / 4;
      leaf(c, x + Math.cos(a) * len * t, y + Math.sin(a) * len * t + 8 * s * t * t,
        13 * s, a + 0.7, col);
    }
  }
}

function flowerHead(c, x, y, r, petal, centre = '#ffd166') {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ell(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.52, r * 0.34, petal, a);
  }
  circ(c, x, y, r * 0.42, centre);
  circ(c, x - r * 0.12, y - r * 0.12, r * 0.14, 'rgba(255,255,255,0.55)');
}

function butterfly(c, x, y, s, col) {
  ell(c, x - 11 * s, y - 6 * s, 12 * s, 8 * s, col, -0.6);
  ell(c, x + 11 * s, y - 6 * s, 12 * s, 8 * s, col, 0.6);
  ell(c, x - 9 * s, y + 7 * s, 9 * s, 6.5 * s, col, 0.5);
  ell(c, x + 9 * s, y + 7 * s, 9 * s, 6.5 * s, col, -0.5);
  ell(c, x, y, 3 * s, 11 * s, '#33414f');
  circ(c, x, y - 12 * s, 3.6 * s, '#33414f');
  line(c, x, y - 14 * s, x - 8 * s, y - 22 * s, '#33414f', 1.6);
  line(c, x, y - 14 * s, x + 8 * s, y - 22 * s, '#33414f', 1.6);
  circ(c, x - 12 * s, y - 7 * s, 3 * s, 'rgba(255,255,255,0.75)');
  circ(c, x + 12 * s, y - 7 * s, 3 * s, 'rgba(255,255,255,0.75)');
}

function paintGreenhouse(c, d) {
  const R = rng(3303);
  grad(c, 0, 0, 600, 620, [[0, '#cdeeda'], [0.45, '#eaf6df'], [1, '#cfe3c0']]);
  glow(c, 84, 74, 120, 'rgba(255,236,160,0.8)');
  circ(c, 84, 74, 30, '#fff0b3');
  cloud(c, 300, 52, 0.62, 'rgba(255,255,255,0.75)');
  cloud(c, 508, 96, 0.5, 'rgba(255,255,255,0.65)');
  // Glasshouse frame: arches + mullions over everything behind the plants.
  c.strokeStyle = 'rgba(74,110,96,0.5)';
  c.lineWidth = 5;
  for (const inset of [6, 66, 126]) {
    c.beginPath();
    c.moveTo(inset, 620);
    c.lineTo(inset, 190);
    c.quadraticCurveTo(inset, 26, 300, 18);
    c.quadraticCurveTo(600 - inset, 26, 600 - inset, 190);
    c.lineTo(600 - inset, 620);
    c.stroke();
  }
  c.lineWidth = 3;
  for (const y of [150, 262, 386, 500]) line(c, 6, y, 594, y, 'rgba(74,110,96,0.35)', 3);
  for (const x of [186, 300, 414]) line(c, x, 30, x, 620, 'rgba(74,110,96,0.3)', 3);
  poly(c, [[60, 620], [230, 60], [300, 60], [150, 620]], 'rgba(255,255,255,0.13)');
  poly(c, [[360, 620], [500, 90], [545, 90], [430, 620]], 'rgba(255,255,255,0.1)');
  // A third, warmer sun shaft and drifting pollen motes in the light.
  poly(c, [[210, 620], [330, 120], [368, 120], [272, 620]], 'rgba(255,244,190,0.12)');
  for (let i = 0; i < 26; i++) {
    circ(c, 60 + R() * 480, 120 + R() * 420, 1.5 + R() * 1.6, 'rgba(255,250,210,0.55)');
  }

  // Hanging sign — the house number is a difference.
  line(c, 232, 40, 244, 82, '#5e4630', 2.6);
  line(c, 368, 40, 356, 82, '#5e4630', 2.6);
  rr(c, 192, 80, 216, 46, 9);
  c.fillStyle = '#2e5e4e';
  c.fill();
  c.strokeStyle = '#e8c98a'; c.lineWidth = 2.6; c.stroke();
  txt(c, d.has('g-sign') ? 'FERN HOUSE · No. 8' : 'FERN HOUSE · No. 3', 300, 104, 20, '#ffe9bd', 'center', 800, 'Georgia, serif');

  // Hanging planters; the left one swings over in the right postcard.
  const hang = (x, y, col) => {
    line(c, x, 24, x - 16, y - 18, '#5e4630', 2);
    line(c, x, 24, x + 16, y - 18, '#5e4630', 2);
    line(c, x, 24, x, y - 18, '#5e4630', 2);
    poly(c, [[x - 24, y - 20], [x + 24, y - 20], [x + 15, y + 12], [x - 15, y + 12]], col);
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.08 + i * 0.17);
      c.beginPath();
      c.moveTo(x, y - 20);
      c.quadraticCurveTo(x + Math.cos(a) * 30, y - 6, x + Math.cos(a) * 38, y + 20 + (i % 3) * 9);
      c.strokeStyle = '#2e8b57';
      c.lineWidth = 3;
      c.stroke();
      leaf(c, x + Math.cos(a) * 34, y + 12 + (i % 3) * 9, 12, a + 0.8, '#3fae6a');
    }
    fern(c, x, y - 20, 0.55, '#3fae6a');
  };
  hang(d.has('g-planter') ? 208 : 176, d.has('g-planter') ? 190 : 176, '#c96f4a');
  hang(500, 140, '#2e7d7b');
  hang(84, 150, '#b5503c');

  // Butterflies — one is a difference.
  if (!d.has('g-butterfly')) butterfly(c, 432, 148, 1.05, '#ff9e57');
  butterfly(c, 138, 292, 0.8, '#7d9fe0');
  butterfly(c, 522, 252, 0.72, '#ff7a9e');
  // A bee doing its rounds.
  ell(c, 352, 318, 9, 7, '#ffd166');
  line(c, 349, 312, 349, 324, '#33414f', 3);
  line(c, 355, 312, 355, 324, '#33414f', 3);
  ell(c, 350, 308, 7, 4, 'rgba(255,255,255,0.75)', -0.5);

  // Back shelf with a row of plants, and the clock (a difference).
  c.fillStyle = '#8a5a34';
  c.fillRect(36, 404, 528, 10);
  c.fillRect(52, 414, 10, 42);
  c.fillRect(538, 414, 10, 42);
  const shelfPlants = [70, 140, 210, 390, 460, 530];
  shelfPlants.forEach((x, i) => {
    pot(c, x, 404, 0.72, ['#c96f4a', '#2e7d7b', '#b5503c', '#7d6a4f', '#c96f4a', '#44617e'][i]);
    if (i % 2) fern(c, x, 376, 0.8, i === 3 ? '#57b877' : '#2e8b57');
    else {
      for (let j = 0; j < 5; j++) leaf(c, x, 378, 34, -Math.PI / 2 + (j - 2) * 0.42, j % 2 ? '#3fae6a' : '#2e8b57');
      flowerHead(c, x + 8, 352, 11, ['#ff7a9e', '#ffb454', '#c9a0e8'][i % 3]);
    }
  });
  // clock
  circ(c, 300, 232, 27, '#f7f1de');
  c.strokeStyle = '#5e4630'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 300 + Math.cos(a) * 21, 232 + Math.sin(a) * 21, 300 + Math.cos(a) * 24.5, 232 + Math.sin(a) * 24.5, '#5e4630', 2);
  }
  const hourA = d.has('g-clock') ? Math.PI * 0.22 : -Math.PI * 0.72;
  const minA = d.has('g-clock') ? -Math.PI * 0.5 : Math.PI * 0.12;
  line(c, 300, 232, 300 + Math.cos(hourA) * 13, 232 + Math.sin(hourA) * 13, '#33414f', 4);
  line(c, 300, 232, 300 + Math.cos(minA) * 19, 232 + Math.sin(minA) * 19, '#33414f', 3);
  circ(c, 300, 232, 3.4, '#b5503c');

  // The great flower, left — its colour is a difference.
  line(c, 95, 452, 95, 374, '#2e7d4f', 5);
  leaf(c, 95, 420, 40, 2.7, '#3fae6a');
  leaf(c, 95, 436, 36, 0.45, '#2e8b57');
  flowerHead(c, 95, 358, 27, d.has('g-flower') ? '#ffd166' : '#ff7a9e', d.has('g-flower') ? '#e07b39' : '#ffd166');
  flowerHead(c, 52, 402, 15, '#c9a0e8');
  flowerHead(c, 140, 410, 13, '#ffb454');
  pot(c, 95, 492, 1.15, '#b5503c');

  // Tall plant, right — one great leaf is a difference.
  line(c, 520, 470, 520, 330, '#2e7d4f', 6);
  const bigLeaves = [[-2.5, 74], [-1.95, 88], [-1.35, 80], [-0.8, 70], [-2.85, 58]];
  bigLeaves.forEach(([a, len], i) => {
    if (i === 1 && d.has('g-leaf')) return; // leaf reaching toward (518, 298)
    leaf(c, 520, 392 - i * 16, len, a, i % 2 ? '#2e8b57' : '#3fae6a');
  });
  if (!d.has('g-leaf')) leaf(c, 520, 376, 92, -1.95, '#35a05f');
  pot(c, 520, 512, 1.2, '#44617e');

  // Front tables with pots, tools and seed packets.
  for (const tx of [36, 392]) {
    c.fillStyle = '#96683a';
    c.fillRect(tx, 492, 172, 12);
    c.fillStyle = '#7a5128';
    c.fillRect(tx + 10, 504, 11, 62);
    c.fillRect(tx + 151, 504, 11, 62);
    c.fillRect(tx, 540, 172, 8);
  }
  pot(c, 76, 492, 0.85, '#c96f4a');
  fern(c, 76, 462, 0.75);
  pot(c, 140, 492, 0.7, '#2e7d7b');
  for (let j = 0; j < 5; j++) leaf(c, 140, 466, 30, -Math.PI / 2 + (j - 2) * 0.45, '#3fae6a');
  flowerHead(c, 140, 440, 10, '#ff7a9e');
  // cactus in a striped pot (front right) — the band colour is a difference.
  pot(c, 485, 520, 1.05, '#c96f4a', d.has('g-pot') ? '#2ec4b6' : '#e0483e');
  ell(c, 485, 452, 15, 30, '#2e8b57');
  ell(c, 462, 462, 9, 17, '#2e8b57');
  ell(c, 508, 458, 9, 19, '#35965f');
  flowerHead(c, 485, 418, 9, '#ffb454');
  for (let i = 0; i < 8; i++) circ(c, 476 + R() * 18, 432 + R() * 38, 1.7, 'rgba(255,255,255,0.8)');
  pot(c, 428, 492, 0.8, '#b5503c');
  fern(c, 428, 464, 0.7, '#57b877');
  pot(c, 540, 492, 0.75, '#7d6a4f');
  for (let j = 0; j < 4; j++) leaf(c, 540, 466, 28, -Math.PI / 2 + (j - 1.5) * 0.5, '#2e8b57');
  // seed packets + trowel + spray bottle
  const packetCols = ['#ff7a9e', '#ffb454', '#7fe0a8'];
  packetCols.forEach((col, i) => {
    rr(c, 176 + i * 24, 452, 20, 40, 3);
    c.fillStyle = col; c.fill();
    flowerHead(c, 186 + i * 24, 466, 6, '#fff3d6', '#e07b39');
  });
  line(c, 402, 486, 424, 462, '#8a8f96', 5);
  poly(c, [[424, 462], [440, 448], [432, 466]], '#b9c4cc');
  rr(c, 238, 456, 17, 36, 5); c.fillStyle = '#9ecbff'; c.fill();
  poly(c, [[240, 456], [262, 446], [264, 454], [250, 458]], '#44617e');


  // Centre shelf plants, vine garlands and a terrarium pedestal fill the
  // middle of the house so differences have somewhere to hide.
  pot(c, 268, 404, 0.72, '#7d6a4f');
  fern(c, 268, 376, 0.8, '#57b877');
  pot(c, 340, 404, 0.72, '#c96f4a');
  for (let j = 0; j < 5; j++) leaf(c, 340, 378, 32, -Math.PI / 2 + (j - 2) * 0.42, j % 2 ? '#3fae6a' : '#2e8b57');
  flowerHead(c, 348, 350, 10, '#ffb454');
  for (const [gx, gy] of [[66, 196], [534, 196]]) {
    c.beginPath();
    c.moveTo(gx - 52, gy - 34);
    c.quadraticCurveTo(gx, gy + 26, gx + 52, gy - 34);
    c.strokeStyle = '#2e8b57';
    c.lineWidth = 3;
    c.stroke();
    for (let i = 0; i < 7; i++) {
      const tt = i / 6;
      const lx = gx - 52 + tt * 104;
      const ly = gy - 34 + Math.sin(tt * Math.PI) * 34;
      leaf(c, lx, ly, 15, 0.9 + tt * 1.4, i % 2 ? '#3fae6a' : '#57b877');
      if (i % 2) flowerHead(c, lx, ly + 8, 5.5, '#ff7a9e');
    }
  }
  // terrarium on a stand, centre stage
  line(c, 278, 566, 290, 518, '#5e4630', 6);
  line(c, 322, 566, 310, 518, '#5e4630', 6);
  ell(c, 300, 518, 52, 10, '#8a5a34');
  ell(c, 300, 512, 46, 8, '#5e4630');
  fern(c, 300, 508, 0.85, '#2e8b57');
  flowerHead(c, 282, 472, 9, '#ff7a9e');
  flowerHead(c, 320, 480, 8, '#ffd166');
  ell(c, 300, 502, 30, 9, '#7a9a5f');
  c.beginPath();
  c.arc(300, 512, 50, Math.PI, Math.PI * 2);
  c.closePath();
  c.fillStyle = 'rgba(190,230,240,0.28)';
  c.fill();
  c.strokeStyle = 'rgba(110,160,170,0.75)';
  c.lineWidth = 3;
  c.stroke();
  circ(c, 300, 458, 6, '#8a5a34');
  c.beginPath();
  c.arc(300, 512, 40, Math.PI * 1.18, Math.PI * 1.5);
  c.strokeStyle = 'rgba(255,255,255,0.75)';
  c.lineWidth = 5;
  c.stroke();

  // Stone path, ground cover, watering can (colour difference), mushroom.
  grad(c, 0, 560, 600, 60, [[0, '#b7d3a2'], [1, '#93bd7f']]);
  const slabs = [[300, 614, 120], [300, 586, 92], [300, 562, 68]];
  for (const [x, y, w] of slabs) {
    ell(c, x, y, w / 2, 15, '#cfc8b4');
    ell(c, x, y - 3, w / 2 - 5, 12, '#ddd6c2');
  }
  for (let i = 0; i < 40; i++) {
    const x = R() * 600, y = 566 + R() * 50;
    line(c, x, y, x - 3 + R() * 6, y - 9 - R() * 7, '#5da873', 2);
  }
  for (let i = 0; i < 12; i++) flowerHead(c, 24 + R() * 552, 578 + R() * 34, 5.5, ['#ff7a9e', '#ffd166', '#ffffff'][i % 3]);
  // watering can
  const canCol = d.has('g-can') ? '#d84f3d' : '#1f8a8c';
  ell(c, 148, 556, 40, 7, 'rgba(60,90,50,0.35)');
  rr(c, 118, 504, 62, 50, 10);
  c.fillStyle = canCol; c.fill();
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.fillRect(126, 510, 10, 38);
  poly(c, [[178, 516], [222, 492], [228, 504], [182, 534]], canCol);
  ell(c, 226, 498, 9, 13, canCol, 0.7);
  c.beginPath();
  c.arc(148, 504, 24, Math.PI, Math.PI * 2);
  c.strokeStyle = canCol; c.lineWidth = 7; c.stroke();
  circ(c, 148, 528, 11, 'rgba(255,255,255,0.85)');
  flowerHead(c, 148, 528, 7, '#ff7a9e');
  // frog on a stone
  ell(c, 238, 584, 15, 10, '#57b877');
  circ(c, 230, 574, 5.5, '#57b877');
  circ(c, 244, 574, 5.5, '#57b877');
  circ(c, 230, 573, 2.4, '#22303c');
  circ(c, 244, 573, 2.4, '#22303c');
  c.beginPath(); c.arc(237, 582, 7, Math.PI * 0.15, Math.PI * 0.85);
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 2; c.stroke();
  if (d.has('g-mushroom')) {
    rr(c, 362, 572, 12, 20, 5); c.fillStyle = '#f2e8c9'; c.fill();
    c.beginPath(); c.arc(368, 574, 19, Math.PI, Math.PI * 2); c.closePath();
    c.fillStyle = '#d84f3d'; c.fill();
    circ(c, 358, 564, 3.4, '#fff3d6');
    circ(c, 374, 558, 2.8, '#fff3d6');
    circ(c, 368, 568, 2.2, '#fff3d6');
  } else {
    ell(c, 368, 588, 16, 8, '#a8c69a');
    flowerHead(c, 368, 580, 6, '#ffffff');
  }
  // Finishing layer: condensation beads on the glass, sun pools on the
  // path, fallen petals, and two small floor pots framing the doorway.
  for (let i = 0; i < 34; i++) {
    const x = 24 + R() * 552, y = 40 + R() * 300;
    circ(c, x, y, 1.6 + R() * 1.8, 'rgba(255,255,255,0.5)');
    sparkle(c, x, y, 3.4, 'rgba(255,255,255,0.35)');
  }
  ell(c, 196, 596, 74, 13, 'rgba(255,240,180,0.35)');
  ell(c, 418, 606, 62, 11, 'rgba(255,240,180,0.3)');
  for (let i = 0; i < 16; i++) {
    ell(c, 36 + R() * 528, 574 + R() * 38, 4.4, 2.5, `rgba(255,${140 + (i % 3) * 34},170,0.45)`, R() * 3);
  }
  pot(c, 44, 612, 0.8, '#2e7d7b');
  fern(c, 44, 582, 0.72, '#57b877');
  pot(c, 560, 612, 0.8, '#b5503c');
  for (let j = 0; j < 5; j++) leaf(c, 560, 586, 30, -Math.PI / 2 + (j - 2) * 0.44, j % 2 ? '#3fae6a' : '#2e8b57');
  flowerHead(c, 560, 562, 8, '#ffb454');
  vignette(c, 600, 620, 0.1);
  grain(c, R, 600, 620);
}

/* ------------------------------------------------------------ observatory */

function paintObservatory(c, d) {
  const R = rng(4404);
  grad(c, 0, 0, 600, 620, [[0, '#0d1533'], [0.5, '#1c2a52'], [0.78, '#2c3d63'], [1, '#1a2440']]);
  // Milky way: a soft diagonal band of faint blobs and dense stars.
  for (let i = 0; i < 26; i++) {
    const t = i / 25;
    glow(c, 90 + t * 430, 250 - t * 210 + Math.sin(t * 9) * 14, 46, 'rgba(190,205,255,0.10)');
  }
  for (let i = 0; i < 190; i++) {
    const x = R() * 600, y = R() * 330;
    circ(c, x, y, R() * 1.5 + 0.4, `rgba(255,250,230,${0.3 + R() * 0.7})`);
  }
  // Aurora ribbons curling over the left peaks, kept clear of the moon,
  // the constellation and the ringed planet so no difference hides in it.
  const aurora = (yBase, amp, colour) => {
    c.beginPath();
    c.moveTo(-10, yBase);
    for (let x = 0; x <= 420; x += 30) {
      c.lineTo(x, yBase + Math.sin(x / 74) * amp - x * 0.1);
    }
    for (let x = 420; x >= 0; x -= 30) {
      c.lineTo(x, yBase + 26 + Math.sin(x / 74 + 0.7) * amp - x * 0.1);
    }
    c.closePath();
    c.fillStyle = colour;
    c.fill();
  };
  aurora(196, 15, 'rgba(94,234,190,0.09)');
  aurora(220, 12, 'rgba(125,211,252,0.07)');
  aurora(174, 17, 'rgba(167,139,250,0.06)');
  // Faint vertical rays hanging from the brightest ribbon.
  for (let i = 0; i < 18; i++) {
    const x = 16 + i * 23;
    const y = 196 + Math.sin(x / 74) * 15 - x * 0.1;
    line(c, x, y + 8, x - 4, y + 40 + (i % 3) * 9, 'rgba(94,234,190,0.07)', 5);
  }
  // Constellation — one star is a difference.
  const cons = [[238, 84], [300, 118], [352, 82], [398, 128], [446, 96]];
  c.beginPath();
  cons.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = 'rgba(180,205,255,0.45)';
  c.lineWidth = 1.6;
  c.stroke();
  cons.forEach(([x, y]) => {
    if (x === 300 && d.has('o-star')) return;
    star(c, x, y, 7, '#eaf2ff');
  });
  // Shooting star.
  line(c, 150, 168, 208, 140, 'rgba(255,255,255,0.85)', 2.6);
  line(c, 150, 168, 192, 146, 'rgba(190,205,255,0.4)', 5);
  circ(c, 150, 168, 3, '#ffffff');
  // Moon — an extra crater is a difference.
  glow(c, 95, 92, 84, 'rgba(240,240,210,0.35)');
  circ(c, 95, 92, 38, '#f2ecd8');
  circ(c, 82, 104, 8, '#ddd2b4');
  circ(c, 112, 80, 6, '#e2d8bc');
  circ(c, 104, 112, 5, '#ddd2b4');
  if (d.has('o-crater')) circ(c, 80, 72, 9, '#cbbd97');
  else circ(c, 80, 72, 4, '#e8dfc6');
  // Ringed planet — the ring is a difference.
  glow(c, 500, 95, 58, 'rgba(255,205,150,0.3)');
  if (!d.has('o-ring')) {
    c.save();
    c.translate(500, 95);
    c.rotate(-0.32);
    c.beginPath();
    c.ellipse(0, 0, 46, 13, 0, 0, Math.PI * 2);
    c.strokeStyle = '#e8c98a';
    c.lineWidth = 6;
    c.stroke();
    c.beginPath();
    c.ellipse(0, 0, 56, 17, 0, 0, Math.PI * 2);
    c.strokeStyle = 'rgba(232,201,138,0.45)';
    c.lineWidth = 3;
    c.stroke();
    c.restore();
  }
  circ(c, 500, 95, 24, '#e8a86b');
  c.save();
  c.beginPath(); c.arc(500, 95, 24, 0, Math.PI * 2); c.clip();
  c.fillStyle = '#d98f52'; c.fillRect(474, 88, 52, 7);
  c.fillStyle = '#f2c184'; c.fillRect(474, 100, 52, 6);
  c.fillStyle = 'rgba(0,0,0,0.16)'; c.fillRect(508, 70, 20, 52);
  c.restore();
  if (!d.has('o-ring')) {
    c.save();
    c.translate(500, 95);
    c.rotate(-0.32);
    c.beginPath();
    c.ellipse(0, 0, 46, 13, 0, 0.15, Math.PI - 0.15);
    c.strokeStyle = '#f0d49a';
    c.lineWidth = 6;
    c.stroke();
    c.restore();
  }

  // Mountain ranges with snow caps.
  poly(c, [[0, 400], [90, 282], [170, 356], [255, 268], [340, 362], [430, 292], [520, 372], [600, 316], [600, 430], [0, 430]], '#33477a');
  for (const [x, y, s] of [[90, 282, 30], [255, 268, 34], [430, 292, 28]]) {
    poly(c, [[x - s, y + s * 0.85], [x, y], [x + s, y + s * 0.85], [x + s * 0.4, y + s * 0.62], [x, y + s * 0.95], [x - s * 0.45, y + s * 0.6]], '#e8f1fb');
  }
  poly(c, [[0, 452], [70, 368], [150, 424], [300, 380], [420, 436], [600, 392], [600, 470], [0, 470]], '#24365e');
  poly(c, [[52, 392], [70, 368], [90, 394], [78, 402], [64, 400]], '#dbe9f8');
  // Mist band.
  ell(c, 180, 442, 190, 17, 'rgba(200,218,245,0.16)');
  ell(c, 450, 456, 170, 14, 'rgba(200,218,245,0.13)');

  // Snowy ground.
  grad(c, 0, 452, 600, 168, [[0, '#dfeaf6'], [1, '#b9cfe6']]);
  ell(c, 110, 520, 170, 34, 'rgba(255,255,255,0.5)');
  ell(c, 490, 548, 180, 38, 'rgba(255,255,255,0.45)');
  for (let i = 0; i < 60; i++) circ(c, R() * 600, 470 + R() * 140, 1.4, 'rgba(255,255,255,0.9)');

  // Pine forest backdrop.
  const backPines = [[26, 500, 96], [238, 486, 78], [330, 492, 88], [566, 488, 84], [292, 500, 64]];
  for (const [x, y, h] of backPines) pine(c, x, y, h, '#1d3a34', '#26503f', true);

  // Cabin, left. A window and a smoke puff are differences.
  ell(c, 135, 528, 104, 13, 'rgba(90,120,160,0.35)');
  c.fillStyle = '#6e4a2c';
  c.fillRect(58, 428, 154, 92);
  for (let i = 0; i < 6; i++) line(c, 58, 442 + i * 14, 212, 442 + i * 14, 'rgba(40,24,10,0.45)', 2.4);
  poly(c, [[44, 432], [226, 432], [192, 384], [78, 384]], '#4a3220');
  poly(c, [[44, 432], [226, 432], [214, 418], [56, 418]], '#eef4fb');
  poly(c, [[78, 384], [192, 384], [184, 396], [86, 396]], '#eef4fb');
  c.fillStyle = '#7a7f87';
  c.fillRect(94, 368, 20, 34);
  c.fillStyle = '#eef4fb';
  c.fillRect(92, 364, 24, 8);
  // smoke puffs (the lowest is a difference)
  const puffs = [[104, 348, 11], [112, 326, 14], [126, 300, 18], [146, 272, 22]];
  puffs.forEach(([x, y, r], i) => {
    if (i === 0 && d.has('o-smoke')) return;
    circ(c, x, y, r, 'rgba(226,234,246,0.75)');
    circ(c, x + r * 0.5, y + 3, r * 0.66, 'rgba(226,234,246,0.6)');
  });
  windowPane(c, 90, 462, 24, 30, true);
  windowPane(c, 135, 462, 24, 30, !d.has('o-window'));
  rr(c, 172, 452, 32, 68, 4); c.fillStyle = '#4a3220'; c.fill();
  circ(c, 188, 470, 11, '#2e6b4f');
  circ(c, 188, 470, 7, '#4a3220');
  for (let i = 0; i < 6; i++) circ(c, 188 + Math.cos(i * 1.05) * 9, 470 + Math.sin(i * 1.05) * 9, 2.4, '#e0483e');
  circ(c, 198, 490, 3, '#e8c98a');
  // wood pile + sled
  for (let r2 = 0; r2 < 3; r2++) for (let i = 0; i < 4 - r2; i++) {
    circ(c, 66 + i * 17 + r2 * 8, 512 - r2 * 13, 7.5, '#a9743f');
    circ(c, 66 + i * 17 + r2 * 8, 512 - r2 * 13, 3.6, '#d8b184');
  }
  line(c, 222, 528, 262, 528, '#b5503c', 4);
  line(c, 228, 528, 234, 512, '#8a5a34', 3.4);
  line(c, 254, 528, 250, 512, '#8a5a34', 3.4);
  rr(c, 226, 504, 34, 9, 3); c.fillStyle = '#c96f4a'; c.fill();

  // Observatory, right. The telescope band is a difference.
  ell(c, 465, 528, 112, 13, 'rgba(90,120,160,0.35)');
  rr(c, 382, 404, 166, 118, 8);
  c.fillStyle = '#8d99ad';
  c.fill();
  for (let i = 0; i < 5; i++) line(c, 382, 428 + i * 22, 548, 428 + i * 22, 'rgba(50,62,84,0.35)', 2.2);
  c.beginPath();
  c.arc(465, 408, 86, Math.PI, Math.PI * 2);
  c.closePath();
  c.fillStyle = '#c7d3e4';
  c.fill();
  c.beginPath();
  c.arc(465, 408, 86, Math.PI * 1.5, Math.PI * 2);
  c.lineTo(465, 408);
  c.closePath();
  c.fillStyle = 'rgba(90,110,145,0.35)';
  c.fill();
  ell(c, 465, 408, 88, 12, '#aebdd2');
  // dome slit + telescope tube angled up-left
  poly(c, [[446, 408], [484, 408], [452, 316], [428, 328]], '#141d33');
  c.save();
  c.translate(465, 392);
  c.rotate(-0.72);
  rr(c, -14, -118, 28, 118, 9);
  c.fillStyle = '#e8edf4';
  c.fill();
  c.fillStyle = d.has('o-telescope') ? '#e0483e' : '#2e7d7b';
  c.fillRect(-14, -92, 28, 17);
  c.fillStyle = '#33414f';
  c.fillRect(-17, -126, 34, 12);
  rr(c, -8, -6, 16, 26, 4);
  c.fillStyle = '#33414f';
  c.fill();
  c.restore();
  circ(c, 465, 398, 13, '#33414f');
  line(c, 465, 398, 442, 446, '#33414f', 6);
  line(c, 465, 398, 490, 446, '#33414f', 6);
  windowPane(c, 416, 452, 22, 28, true);
  windowPane(c, 514, 452, 22, 28, true);
  rr(c, 448, 462, 34, 60, 5); c.fillStyle = '#33414f'; c.fill();
  circ(c, 465, 482, 7, '#9ecbff');
  circ(c, 474, 496, 3, '#e8c98a');
  for (let i = 0; i < 3; i++) { c.fillStyle = '#aebdd2'; c.fillRect(440 - i * 7, 522 + i * 9, 50 + i * 14, 8); }

  // Owl pine (the owl is a difference) + foreground pines.
  pine(c, 285, 528, 150, '#1d3a34', '#2a5a45', true);
  if (!d.has('o-owl')) {
    const ox = 285, oy = 428;
    line(c, ox - 30, oy + 20, ox + 26, oy + 16, '#4a3220', 5);
    ell(c, ox, oy, 14, 18, '#8a6a48');
    ell(c, ox, oy + 6, 9, 11, '#d8c49a');
    circ(c, ox - 6, oy - 9, 6, '#f2e8c9');
    circ(c, ox + 6, oy - 9, 6, '#f2e8c9');
    circ(c, ox - 6, oy - 9, 2.8, '#22303c');
    circ(c, ox + 6, oy - 9, 2.8, '#22303c');
    poly(c, [[ox - 3, oy - 3], [ox + 3, oy - 3], [ox, oy + 1]], '#e0a458');
    poly(c, [[ox - 12, oy - 18], [ox - 5, oy - 16], [ox - 11, oy - 25]], '#8a6a48');
    poly(c, [[ox + 12, oy - 18], [ox + 5, oy - 16], [ox + 11, oy - 25]], '#8a6a48');
  }
  pine(c, 44, 606, 128, '#18302b', '#22483a', true);
  // The right foreground pine loses its snow in the right postcard.
  pine(c, 552, 596, 150, '#18302b', '#22483a', !d.has('o-snow'));

  // Path with lantern posts (one lantern colour is a difference) + sign.
  poly(c, [[268, 620], [332, 620], [318, 528], [292, 528]], 'rgba(160,185,215,0.55)');
  for (let i = 0; i < 7; i++) {
    ell(c, 296 + (i % 2) * 13, 606 - i * 12, 5, 8, 'rgba(120,150,190,0.5)', i % 2 ? 0.3 : -0.3);
  }
  const pathLamp = (x, y, col) => {
    line(c, x, y + 34, x, y - 14, '#33414f', 4.4);
    rr(c, x - 10, y - 30, 20, 24, 4);
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = '#22303c'; c.lineWidth = 2.2; c.stroke();
    poly(c, [[x - 13, y - 30], [x + 13, y - 30], [x, y - 42]], '#22303c');
    glow(c, x, y - 18, 34, col === '#7fe7f2' ? 'rgba(120,230,245,0.4)' : 'rgba(255,205,110,0.45)');
  };
  pathLamp(268, 540, '#ffd97a');
  pathLamp(332, 576, d.has('o-lantern') ? '#7fe7f2' : '#ffd97a');
  pathLamp(352, 512, '#ffd97a');
  // altitude sign
  line(c, 202, 620, 202, 588, '#5e4630', 6);
  rr(c, 138, 550, 128, 42, 7);
  c.fillStyle = '#4a3220';
  c.fill();
  c.strokeStyle = '#e8c98a'; c.lineWidth = 2.4; c.stroke();
  txt(c, d.has('o-sign') ? 'ALT 2900 m' : 'ALT 2400 m', 202, 572, 22, '#ffe9bd', 'center', 800, 'Georgia, serif');
  // A fox crossing the snow, bottom right.
  const fx = 452, fy = 584;
  ell(c, fx, fy, 26, 13, '#d97b3f');
  circ(c, fx + 27, fy - 10, 11, '#d97b3f');
  poly(c, [[fx + 20, fy - 18], [fx + 27, fy - 19], [fx + 21, fy - 28]], '#d97b3f');
  poly(c, [[fx + 31, fy - 19], [fx + 38, fy - 18], [fx + 34, fy - 28]], '#d97b3f');
  poly(c, [[fx + 34, fy - 6], [fx + 46, fy - 2], [fx + 34, fy + 2]], '#f2e8c9');
  circ(c, fx + 30, fy - 12, 2.2, '#22303c');
  poly(c, [[fx - 24, fy - 4], [fx - 52, fy - 16], [fx - 46, fy + 6], [fx - 22, fy + 8]], '#d97b3f');
  poly(c, [[fx - 52, fy - 16], [fx - 46, fy + 6], [fx - 38, fy - 6]], '#f2e8c9');
  for (const dx of [-16, -6, 12, 20]) line(c, fx + dx, fy + 10, fx + dx, fy + 26, '#b85f2c', 5);
  // Warm light spilling from cabin and observatory windows onto the
  // snow, fox paw-prints trailing behind it, and a field of glints.
  glow(c, 122, 528, 92, 'rgba(255,205,110,0.20)');
  glow(c, 470, 532, 96, 'rgba(255,214,140,0.16)');
  for (let i = 0; i < 8; i++) {
    ell(c, fx - 62 - i * 17, fy + 24 + (i % 2) * 7, 3.6, 5, 'rgba(120,150,190,0.55)', 0.5);
  }
  for (let i = 0; i < 16; i++) {
    sparkle(c, 24 + R() * 552, 478 + R() * 128, 3.6 + R() * 2.6, 'rgba(255,255,255,0.8)');
  }
  vignette(c, 600, 620, 0.18);
  grain(c, R, 600, 620);
}

export const PAINTERS = {
  harbour: paintHarbour,
  market: paintMarket,
  greenhouse: paintGreenhouse,
  observatory: paintObservatory,
};
