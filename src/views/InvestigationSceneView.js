import { characters } from '../config/case.js';

function shape(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function box(ctx, color, x, y, w, h, radius = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function ellipse(ctx, color, x, y, rx, ry, turn = 0) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  ctx.fill();
}

function line(ctx, color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.stroke();
}

function gradient(ctx, x1, y1, x2, y2, colors) {
  const fill = ctx.createLinearGradient(x1, y1, x2, y2);
  colors.forEach((color, index) => fill.addColorStop(index / (colors.length - 1), color));
  return fill;
}

function face(ctx, character, x, y, scale, standing = false) {
  const { skin, hair, coat, accent, style } = character;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (standing) {
    ellipse(ctx, '#19232bbe', 0, 132, 47, 8);
    shape(ctx, '#293848', [[-29, 69], [30, 69], [23, 125], [6, 125], [0, 87], [-9, 126], [-27, 124]]);
    shape(ctx, '#354b56', [[-28, 75], [-11, 78], [-17, 120], [-26, 120]]);
    box(ctx, '#1b2631', -32, 122, 25, 9, 4);
    box(ctx, '#1b2631', 7, 122, 25, 9, 4);
  } else {
    ellipse(ctx, '#20242d80', 0, 75, 54, 8);
  }
  shape(ctx, coat, [[-47, 75], [-40, 42], [-33, 35], [-13, 29], [15, 29], [38, 37], [45, 75]]);
  shape(ctx, '#202e3999', [[16, 29], [38, 37], [45, 75], [16, 75], [26, 46]]);
  box(ctx, skin, -10, 14, 20, 23, 5);
  shape(ctx, '#f9e3c9', [[-14, 31], [1, 38], [13, 30], [9, 65], [-7, 65]]);
  shape(ctx, accent, [[-5, 40], [4, 39], [7, 45], [1, 54], [-6, 47]]);
  const lapel = style === 'detective' ? '#527688' : accent;
  shape(ctx, lapel, [[-33, 36], [-15, 29], [-6, 61], [-24, 50]]);
  shape(ctx, lapel, [[14, 30], [32, 36], [22, 54], [8, 64]]);
  ellipse(ctx, hair, 0, -3, 28, 35);
  if (style === 'bun') {
    ellipse(ctx, hair, -22, -31, 16, 17, -.3);
    ellipse(ctx, '#634a54', -26, -38, 8, 6, -.3);
  }
  if (style === 'waves') {
    ellipse(ctx, hair, -23, 13, 9, 27, .3);
    ellipse(ctx, hair, 23, 15, 9, 25, -.3);
  }
  const lit = gradient(ctx, -22, -10, 20, 24, [skin, skin, '#663f48']);
  ellipse(ctx, lit, 0, 5, 22, 28);
  ellipse(ctx, skin, -21, 9, 5, 7, -.23);
  ellipse(ctx, skin, 21, 9, 5, 7, .23);
  if (style === 'bun' || style === 'waves') {
    ellipse(ctx, '#f5cf92', -22, 16, 2.4, 3.5);
    ellipse(ctx, '#f5cf92', 22, 16, 2.4, 3.5);
  }
  if (style === 'detective' || style === 'cap') {
    const hat = style === 'detective' ? '#2a414d' : '#514851';
    shape(ctx, hat, [[-29, -12], [-22, -34], [18, -33], [25, -12], [33, -7], [-32, -8]]);
    line(ctx, accent, 3, [[-24, -15], [23, -15]]);
  } else {
    ellipse(ctx, hair, -9, -19, 20, 11, -.34);
    ellipse(ctx, hair, 15, -17, 12, 9, .42);
  }
  for (const side of [-1, 1]) {
    const cx = side * 9;
    line(ctx, hair, 2.1, [[cx - 4, -3], [cx + 4, -4]]);
    ellipse(ctx, '#272933', cx, 3.7, 2.5, 3.4);
    ellipse(ctx, '#f5e4d0', cx + .55, 2.7, .7, .7);
  }
  line(ctx, '#763e3f', 1.6, [[-1, 7], [-3, 12], [1, 13]]);
  line(ctx, '#672f35', 1.7, [[-4, 21], [3, 21.4], [7, 19.5]]);
  if (style === 'glasses') {
    ctx.strokeStyle = '#493f47';
    ctx.lineWidth = 2;
    for (const cx of [-10, 10]) {
      ctx.beginPath();
      ctx.roundRect(cx - 7, -1, 14, 11, 3);
      ctx.stroke();
    }
    line(ctx, '#493f47', 1.7, [[-3, 3], [3, 3]]);
    box(ctx, '#2d3338', -13, 53, 26, 15, 4);
    ellipse(ctx, '#111e29', 1, 60, 6, 6);
    ellipse(ctx, '#78a19b', 1, 60, 3, 3);
  }
  ctx.restore();
}

function arch(ctx, x, y, w, h) {
  box(ctx, '#262f3a', x - 5, y - 6, w + 10, h + 13, [w / 2, w / 2, 0, 0]);
  box(ctx, '#a48159', x, y, w, h, [w / 2, w / 2, 0, 0]);
  box(ctx, gradient(ctx, 0, y, 0, y + h, ['#263f59', '#547376', '#a67c74']), x + 5, y + 6, w - 10, h - 10, [w / 2, w / 2, 0, 0]);
  for (const shift of [.28, .67]) {
    line(ctx, '#b2a18380', 3, [[x + w * shift, y + 31], [x + w * shift, y + h - 4]]);
  }
  line(ctx, '#b2a183a0', 4, [[x + 4, y + h * .54], [x + w - 4, y + h * .54]]);
  for (let index = 0; index < 20; index++) {
    const px = x + 9 + (index * 23) % (w - 16);
    const py = y + 45 + (index * 13) % (h - 58);
    line(ctx, '#c1d3dd4d', 1, [[px, py], [px - 3, py + 8]]);
  }
}

function amber(ctx, x, y, size) {
  const flare = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
  flare.addColorStop(0, '#f7b354ba');
  flare.addColorStop(1, '#f7b35400');
  ellipse(ctx, flare, x, y, size * 3, size * 3);
  shape(ctx, '#e89c52', [[x - size, y - size * .25], [x - size * .45, y - size], [x + size * .53, y - size], [x + size, y - size * .25], [x, y + size]]);
  shape(ctx, '#fff0b0', [[x - size * .48, y - size], [x + size * .49, y - size], [x + size * .34, y - size * .18], [x - size * .34, y - size * .18]]);
  shape(ctx, '#b94f4b', [[x + size, y - size * .25], [x, y + size], [x + size * .34, y - size * .18]]);
  line(ctx, '#fff0b0', 1.7, [[x - size, y - size * .25], [x + size, y - size * .25]]);
}

export function drawPortrait(canvas, character) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  box(ctx, gradient(ctx, 0, 0, canvas.width, canvas.height, ['#526878', '#2a374c']), 0, 0, canvas.width, canvas.height, 12);
  ellipse(ctx, '#dbb38630', 76, 49, 46, 40);
  face(ctx, character, 76, 54, 1.17);
}

export function drawInvestigation(canvas, solved = false) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(canvas.width / 960, 0, 0, canvas.height / 640, 0, 0);
  box(ctx, gradient(ctx, 0, 0, 960, 600, ['#17222e', '#39505a', '#252b38']), 0, 0, 960, 640);
  shape(ctx, '#202938', [[0, 0], [960, 0], [836, 93], [126, 93]]);
  shape(ctx, '#263943', [[0, 0], [125, 93], [125, 361], [0, 580]]);
  shape(ctx, '#293846', [[960, 0], [837, 93], [837, 367], [960, 580]]);
  shape(ctx, gradient(ctx, 0, 366, 0, 640, ['#354a4d', '#26343e']), [[126, 361], [837, 366], [960, 600], [960, 640], [0, 640], [0, 582]]);
  for (let index = -6; index < 17; index++) line(ctx, '#8f988430', 1.5, [[470 + index * 41, 361], [480 + index * 91, 640]]);
  for (const y of [372, 400, 437, 486, 553, 630]) line(ctx, '#8f988435', 1.7, [[0, y], [960, y]]);
  shape(ctx, '#2a3c4b', [[417, 371], [552, 369], [706, 640], [260, 640]]);
  line(ctx, '#cb9b6491', 3, [[413, 379], [281, 640]]);
  line(ctx, '#cb9b6491', 3, [[555, 379], [686, 640]]);

  for (const x of [173, 319, 514, 676]) arch(ctx, x, 103, x === 514 ? 128 : 113, 240);
  box(ctx, '#5f6b6b', 130, 88, 708, 5);
  box(ctx, '#9d8a67', 126, 351, 712, 4);
  box(ctx, '#26343e', 355, 64, 257, 30, 3);
  ctx.fillStyle = '#f1cb91';
  ctx.font = 'bold 16px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('C A S A   V E L L O R I A', 484, 85);
  ctx.textAlign = 'left';

  for (const x of [120, 434, 808]) {
    line(ctx, '#bca270', 3, [[x, 36], [x, x === 434 ? 115 : 77]]);
    const glow = ctx.createRadialGradient(x, 87, 8, x, 87, 86);
    glow.addColorStop(0, '#efa65e60');
    glow.addColorStop(1, '#efa65e00');
    ellipse(ctx, glow, x, 87, 86, 79);
    ellipse(ctx, '#f5deab', x, x === 434 ? 121 : 79, 13, 6);
  }

  const caseGlass = gradient(ctx, 358, 195, 548, 387, ['#c1e0da53', '#94bcc42b', '#c4e0d552']);
  ellipse(ctx, '#17252bc7', 471, 447, 147, 20);
  box(ctx, '#1b343d', 357, 368, 226, 77, 4);
  box(ctx, gradient(ctx, 0, 364, 0, 446, ['#537476', '#24474f']), 367, 373, 204, 65, 2);
  box(ctx, '#c5a472', 353, 359, 232, 15, 3);
  box(ctx, '#658c8a', 370, 205, 198, 155, 3);
  box(ctx, '#30454e', 375, 210, 188, 147, 2);
  shape(ctx, '#4d675f', [[378, 338], [401, 314], [531, 314], [560, 338], [560, 356], [378, 356]]);
  ellipse(ctx, '#172832', 470, 331, 39, 13);
  ellipse(ctx, '#92764f', 470, 328, 29, 9);
  ellipse(ctx, '#524b4b', 470, 326, 20, 5);
  box(ctx, caseGlass, 375, 210, 188, 147);
  for (const x of [386, 407, 535]) line(ctx, '#c1d6d369', 2, [[x, 224], [x + 14, 252]]);
  box(ctx, '#c5a472', 361, 196, 217, 11, 2);

  face(ctx, characters.dalia, 179, 183, .85, true);
  box(ctx, '#3b424b', 143, 253, 83, 99, 3);
  box(ctx, '#71585a', 148, 258, 72, 87, 2);
  box(ctx, '#af8765', 138, 248, 93, 10, 3);
  face(ctx, characters.celia, 134, 293, 1.07, true);
  face(ctx, characters.nilo, 658, 264, .96, true);
  face(ctx, characters.marlote, 321, 439, 1.27, true);
  if (solved) face(ctx, characters.bento, 839, 291, 1.04, true);

  ellipse(ctx, '#19252ebb', 195, 489, 102, 18);
  shape(ctx, '#604838', [[119, 411], [277, 396], [272, 481], [120, 489]]);
  shape(ctx, '#aa7955', [[119, 410], [175, 378], [306, 383], [277, 411]]);
  shape(ctx, '#e3c6a0', [[160, 397], [200, 384], [248, 388], [215, 407]]);
  shape(ctx, '#eee0b8', [[215, 407], [248, 388], [279, 392], [249, 410]]);
  line(ctx, '#846850', 2, [[200, 386], [215, 407]]);
  for (let index = 0; index < 4; index++) line(ctx, '#a4836d', 1, [[175 + index * 3, 397 - index], [206 + index * 3, 400 - index]]);

  ellipse(ctx, '#17232baf', 799, 553, 99, 13);
  shape(ctx, '#61464a', [[716, 462], [780, 432], [879, 446], [877, 521], [796, 550], [717, 526]]);
  shape(ctx, '#806153', [[717, 463], [796, 481], [796, 550], [718, 526]]);
  shape(ctx, '#987850', [[796, 481], [879, 446], [877, 521], [796, 550]]);
  shape(ctx, solved ? '#2e4058' : '#b18b61', [[717, 462], [780, 433], [879, 446], [796, 482]]);
  if (solved) {
    shape(ctx, '#9d7d56', [[780, 433], [879, 446], [886, 400], [788, 394]]);
    amber(ctx, 797, 459, 19);
  } else {
    line(ctx, '#d4b181', 3, [[748, 450], [830, 469]]);
    box(ctx, '#d9b78c', 805, 477, 40, 16, 2);
    box(ctx, '#b48468', 821, 480, 10, 10, 4);
  }

  const vignette = ctx.createRadialGradient(484, 319, 200, 484, 319, 610);
  vignette.addColorStop(0, '#12172500');
  vignette.addColorStop(1, '#131824bb');
  box(ctx, vignette, 0, 0, 960, 640);
  ctx.globalAlpha = .07;
  let seed = 3785;
  ctx.fillStyle = '#c5b6ac';
  for (let index = 0; index < 12000; index++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    ctx.fillRect(seed % 960, (seed >>> 12) % 640, index % 3 + 1, 1);
  }
  ctx.globalAlpha = 1;
}
