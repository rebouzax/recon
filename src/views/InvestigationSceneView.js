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

export function drawInvestigation(canvas) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  ctx.scale(width / 960, height / 640);

  const wall = ctx.createLinearGradient(0, 0, 960, 450);
  wall.addColorStop(0, '#292d27');
  wall.addColorStop(.5, '#58604a');
  wall.addColorStop(1, '#242c2a');
  rectangle(ctx, wall, 0, 0, 960, 640);
  polygon(ctx, '#26302c', [[0, 0], [176, 112], [176, 432], [0, 650]]);
  polygon(ctx, '#33413c', [[960, 0], [834, 108], [834, 431], [960, 650]]);
  polygon(ctx, '#232723', [[0, 0], [960, 0], [834, 108], [176, 112]]);
  polygon(ctx, '#493d2e', [[176, 432], [834, 430], [960, 640], [0, 640]]);
  polygon(ctx, '#68543b', [[329, 438], [677, 440], [800, 640], [173, 640]]);
  for (let index = 0; index < 16; index += 1) {
    ctx.strokeStyle = '#392f26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50 + index * 64, 648);
    ctx.lineTo(298 + index * 27, 431);
    ctx.stroke();
  }
  for (const y of [464, 507, 563, 632]) rectangle(ctx, '#372e25', 0, y, 960, 3);
  rectangle(ctx, '#69644a', 176, 111, 658, 6);
  rectangle(ctx, '#2b312a', 176, 422, 659, 14);

  rectangle(ctx, '#2c2924', 204, 144, 252, 193);
  rectangle(ctx, '#ac875b', 194, 135, 255, 194);
  rectangle(ctx, '#795d3c', 202, 143, 240, 179);
  for (let index = 0; index < 380; index += 1) {
    const x = 205 + (index * 113) % 232;
    const y = 145 + (index * 83) % 175;
    rectangle(ctx, index % 2 ? '#856a44' : '#6d5338', x, y, 2, 2);
  }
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

  rectangle(ctx, '#22302f', 637, 161, 137, 288);
  rectangle(ctx, '#5a817e', 627, 151, 137, 288);
  rectangle(ctx, '#71928b', 633, 156, 125, 10);
  rectangle(ctx, '#432e2b', 690, 170, 3, 263);
  rectangle(ctx, '#466866', 636, 174, 1, 252);
  rectangle(ctx, '#456966', 698, 175, 53, 70);
  for (let vent = 0; vent < 4; vent += 1) rectangle(ctx, '#7d9b90', 707, 183 + vent * 9, 34, 2);
  rectangle(ctx, '#d1c5a5', 703, 270, 40, 15);
  label(ctx, 'B-04', 707, 282, 11, '#293937');
  rectangle(ctx, '#aaa17f', 701, 309, 6, 20);

  polygon(ctx, '#675244', [[816, 309], [889, 346], [877, 563], [809, 487]]);
  polygon(ctx, '#874e41', [[821, 360], [880, 393], [870, 444], [817, 403]]);
  polygon(ctx, '#71443b', [[817, 411], [870, 453], [865, 500], [814, 454]]);
  rectangle(ctx, '#ceb78d', 829, 395, 22, 9);

  polygon(ctx, '#241f1b', [[263, 510], [824, 506], [910, 576], [223, 587]]);
  polygon(ctx, '#4a382c', [[258, 401], [730, 391], [816, 496], [208, 509]]);
  polygon(ctx, '#946f48', [[268, 388], [733, 381], [816, 485], [208, 499]]);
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
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const light = ctx.createRadialGradient(376, 381, 5, 383, 383, 199);
  light.addColorStop(0, '#ad703a7e');
  light.addColorStop(1, '#ac703000');
  rectangle(ctx, light, 164, 195, 430, 386);
  ctx.restore();

  const vignette = ctx.createRadialGradient(480, 350, 215, 480, 350, 572);
  vignette.addColorStop(0, '#171b1800');
  vignette.addColorStop(1, '#111412bd');
  rectangle(ctx, vignette, 0, 0, 960, 640);
}
