function polygon(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function rectangle(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}

function label(ctx, text, x, y, size, color = '#e7d8b0') {
  ctx.fillStyle = color;
  ctx.font = `bold ${size}px monospace`;
  ctx.fillText(text, x, y);
}

function paintWindow(ctx) {
  const opening = [[26, 109], [157, 164], [157, 343], [26, 363]];
  const sky = ctx.createLinearGradient(20, 110, 154, 338);
  sky.addColorStop(0, '#354663');
  sky.addColorStop(.55, '#617f9a');
  sky.addColorStop(1, '#9a97a8');
  polygon(ctx, '#232738', [[17, 96], [167, 157], [167, 354], [17, 383]]);
  polygon(ctx, sky, opening);
  ctx.save();
  ctx.clip();
  for (let index = 0; index < 13; index += 1) {
    const x = 23 + index * 12;
    const top = 307 - (index * 23 % 37);
    rectangle(ctx, '#43546c', x, top, 11, 110);
    if (index % 3) rectangle(ctx, '#e8b58e', x + 5, top + 7, 2, 4);
  }
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = '#b8d9ec73';
  for (let index = 0; index < 48; index += 1) {
    const x = (index * 53) % 165;
    const y = 112 + (index * 41) % 224;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 23);
    ctx.stroke();
  }
  ctx.restore();
  polygon(ctx, '#30364a', [[87, 136], [94, 140], [94, 352], [87, 354]]);
  polygon(ctx, '#30364a', [[26, 232], [158, 244], [158, 251], [26, 243]]);
  polygon(ctx, '#7a7883', [[16, 365], [167, 342], [178, 358], [26, 388], [16, 381]]);
}

function paintGrain(ctx) {
  ctx.save();
  ctx.globalAlpha = .07;
  let seed = 1812;
  for (let index = 0; index < 18000; index += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const x = seed % 960;
    const y = (seed >>> 12) % 640;
    rectangle(ctx, index % 5 ? '#b9a7a1' : '#0e1323', x, y, index % 3 + 1, 1);
  }
  ctx.restore();
}

export function drawInvestigation(canvas, solved = false) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.setTransform(width / 960, 0, 0, height / 640, 0, 0);

  const wall = ctx.createLinearGradient(0, 0, 960, 450);
  wall.addColorStop(0, '#35445a');
  wall.addColorStop(.48, '#656477');
  wall.addColorStop(1, '#333844');
  rectangle(ctx, wall, 0, 0, 960, 640);
  polygon(ctx, '#424d6b', [[0, 0], [176, 112], [176, 432], [0, 650]]);
  polygon(ctx, '#343d51', [[960, 0], [834, 108], [834, 431], [960, 650]]);
  polygon(ctx, '#272b3c', [[0, 0], [960, 0], [834, 108], [176, 112]]);
  const floor = ctx.createLinearGradient(0, 432, 960, 640);
  floor.addColorStop(0, '#4e4a60');
  floor.addColorStop(.43, '#70574e');
  floor.addColorStop(1, '#383440');
  polygon(ctx, floor, [[176, 432], [834, 430], [960, 640], [0, 640]]);
  for (let index = 0; index < 16; index += 1) {
    ctx.strokeStyle = '#3b3646';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50 + index * 64, 648);
    ctx.lineTo(298 + index * 27, 431);
    ctx.stroke();
  }
  for (const y of [464, 507, 563, 632]) rectangle(ctx, '#3b3646', 0, y, 960, 3);
  rectangle(ctx, '#8d7d79', 176, 111, 658, 6);
  rectangle(ctx, '#2c3346', 176, 422, 659, 14);
  paintWindow(ctx);
  polygon(ctx, '#718bb241', [[37, 356], [158, 331], [285, 465], [160, 539], [25, 542]]);
  polygon(ctx, '#c2c0dc22', [[40, 360], [149, 340], [267, 467], [142, 520]]);

  rectangle(ctx, '#323341', 204, 144, 252, 193);
  rectangle(ctx, '#b68d73', 194, 135, 255, 194);
  rectangle(ctx, '#856451', 202, 143, 240, 179);
  for (let index = 0; index < 380; index += 1) {
    const x = 205 + (index * 113) % 232;
    const y = 145 + (index * 83) % 175;
    rectangle(ctx, index % 2 ? '#99745e' : '#75574b', x, y, 2, 2);
  }
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = '#c06354';
  ctx.beginPath();
  ctx.moveTo(268, 204);
  ctx.bezierCurveTo(290, 228, 320, 200, 352, 218);
  ctx.lineTo(384, 162);
  ctx.stroke();
  for (const [index, x, y, tilt] of [[0, 269, 228, -.12], [1, 354, 243, .13], [2, 389, 195, -.15], [3, 300, 167, .08]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    rectangle(ctx, '#3e3427', -34, -18, 68, 62);
    rectangle(ctx, ['#d8c8a3', '#e1c68f', '#aeb994', '#c5bb96'][index], -36, -24, 67, 60);
    if (index === 0) {
      rectangle(ctx, '#385452', -29, -17, 53, 37);
      rectangle(ctx, '#a69d7a', -25, 9, 44, 7);
      rectangle(ctx, '#75958e', 1, -12, 18, 27);
    } else {
      for (let line = 0; line < 4; line += 1) rectangle(ctx, '#877650', -29, -11 + line * 8, 31 + (line % 2) * 9, 2);
    }
    rectangle(ctx, '#a45746', -4, -28, 8, 8);
    ctx.restore();
  }

  rectangle(ctx, '#353b32', 481, 137, 70, 233);
  for (let shelf = 0; shelf < 3; shelf += 1) {
    for (let book = 0; book < 6; book += 1) {
      const bookHeight = 27 + (book * 17) % 23;
      rectangle(ctx, ['#bda46c', '#7c5641', '#647765', '#917850'][book % 4],
        486 + book * 9, 207 + shelf * 72 - bookHeight, 7, bookHeight);
    }
    rectangle(ctx, '#766045', 473, 207 + shelf * 72, 86, 7);
  }

  rectangle(ctx, '#272d42', 637, 161, 137, 288);
  const cabinet = ctx.createLinearGradient(627, 151, 774, 439);
  cabinet.addColorStop(0, '#7794ae');
  cabinet.addColorStop(.56, '#516e8f');
  cabinet.addColorStop(1, '#3e516b');
  rectangle(ctx, cabinet, 627, 151, 137, 288);
  rectangle(ctx, '#95aabe', 633, 155, 125, 7);
  rectangle(ctx, '#344059', 690, 168, 3, 263);
  rectangle(ctx, '#8397ad', 636, 174, 1, 252);
  if (solved) {
    rectangle(ctx, '#222a3a', 695, 167, 63, 254);
    rectangle(ctx, '#465671', 699, 275, 55, 4);
    polygon(ctx, '#7893ab', [[758, 168], [795, 150], [795, 417], [758, 431]]);
    rectangle(ctx, '#34475d', 780, 302, 5, 19);
    const glow = ctx.createRadialGradient(722, 242, 3, 722, 242, 56);
    glow.addColorStop(0, '#ffce8dff');
    glow.addColorStop(1, '#ffa66e00');
    rectangle(ctx, glow, 671, 191, 102, 102);
    rectangle(ctx, '#d6b777', 709, 230, 27, 25);
    rectangle(ctx, '#f9dfad', 713, 234, 19, 9);
    rectangle(ctx, '#9b855a', 714, 246, 17, 9);
  } else {
    rectangle(ctx, '#3d5777', 698, 175, 53, 70);
    for (let vent = 0; vent < 4; vent += 1) rectangle(ctx, '#829ab3', 707, 183 + vent * 9, 34, 2);
    rectangle(ctx, '#d1c5a5', 703, 270, 40, 15);
    label(ctx, 'B-04', 707, 282, 11, '#293937');
    rectangle(ctx, '#aaa17f', 701, 309, 6, 20);
  }

  polygon(ctx, '#675244', [[816, 309], [889, 346], [877, 563], [809, 487]]);
  polygon(ctx, '#874e41', [[821, 360], [880, 393], [870, 444], [817, 403]]);
  polygon(ctx, '#71443b', [[817, 411], [870, 453], [865, 500], [814, 454]]);
  rectangle(ctx, '#ceb78d', 829, 395, 22, 9);

  polygon(ctx, '#241f1b', [[263, 510], [824, 506], [910, 576], [223, 587]]);
  polygon(ctx, '#4a382c', [[258, 401], [730, 391], [816, 496], [208, 509]]);
  const desktop = ctx.createLinearGradient(210, 419, 817, 488);
  desktop.addColorStop(0, '#936c61');
  desktop.addColorStop(.44, '#bd8d66');
  desktop.addColorStop(1, '#835d58');
  polygon(ctx, desktop, [[268, 388], [733, 381], [816, 485], [208, 499]]);
  polygon(ctx, '#a98253', [[268, 388], [733, 381], [744, 392], [263, 402]]);
  polygon(ctx, '#523c2e', [[236, 497], [251, 497], [255, 568], [238, 575]]);
  polygon(ctx, '#523c2e', [[767, 493], [782, 492], [789, 563], [772, 566]]);
  polygon(ctx, '#47362a', [[378, 421], [469, 416], [513, 448], [405, 457]]);
  polygon(ctx, '#e4d1a3', [[381, 416], [467, 412], [508, 442], [404, 451]]);
  for (let line = 0; line < 4; line += 1) {
    polygon(ctx, '#867855', [[397 + line * 4, 421 + line * 5], [459 + line * 4, 418 + line * 5],
      [464 + line * 4, 420 + line * 5], [399 + line * 4, 424 + line * 5]]);
  }

  polygon(ctx, '#2f3530', [[651, 380], [765, 376], [790, 416], [643, 430]]);
  polygon(ctx, '#4c5850', [[660, 336], [759, 332], [767, 385], [647, 391]]);
  polygon(ctx, '#273b39', [[663, 345], [751, 342], [757, 376], [658, 382]]);
  label(ctx, '> LOG', 669, 365, 14, '#abc9a4');
  for (let key = 0; key < 9; key += 1) rectangle(ctx, '#7f8876', 661 + key * 11, 400, 7, 4);

  polygon(ctx, '#ab8158', [[305, 391], [332, 391], [350, 412], [285, 413]]);
  polygon(ctx, '#ac895d', [[313, 385], [308, 282], [319, 271], [323, 386]]);
  polygon(ctx, '#a78155', [[310, 280], [328, 258], [382, 270], [383, 300], [317, 285]]);
  polygon(ctx, '#cfaa71', [[317, 277], [336, 262], [385, 272], [387, 295]]);
  polygon(ctx, '#f8d29e', [[323, 287], [386, 295], [381, 303], [330, 293]]);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const light = ctx.createRadialGradient(376, 381, 5, 383, 383, 199);
  light.addColorStop(0, '#cf8a4a9a');
  light.addColorStop(1, '#ac703000');
  rectangle(ctx, light, 164, 195, 430, 386);
  ctx.restore();

  const vignette = ctx.createRadialGradient(480, 350, 215, 480, 350, 572);
  vignette.addColorStop(0, '#14152600');
  vignette.addColorStop(1, '#151925b5');
  rectangle(ctx, vignette, 0, 0, 960, 640);
  paintGrain(ctx);
}
