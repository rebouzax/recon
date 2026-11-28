import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const materials = new Map();
const geometry = new RoundedBoxGeometry(1, 1, 1, 3, 0.065);
const sphere = new THREE.SphereGeometry(1, 24, 16);

function material(color) {
  if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.82 }));
  return materials.get(color);
}

function solid(parent, color, shape, size, position) {
  const mesh = new THREE.Mesh(shape, material(color));
  mesh.scale.set(...size);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const box = (parent, color, size, position) => solid(parent, color, geometry, size, position);
const oval = (parent, color, size, position) => solid(parent, color, sphere, size, position);

function artwork(parent, width, height, position, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = Math.round(canvas.width * height / width);
  const ctx = canvas.getContext('2d');
  paint(ctx, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  panel.position.set(...position);
  parent.add(panel);
  return panel;
}

function paintCity(ctx, w, h) {
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#334b76');
  sky.addColorStop(.68, '#948295');
  sky.addColorStop(1, '#f0b37c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  const sun = ctx.createRadialGradient(w * .72, h * .48, h * .08, w * .72, h * .48, h * .32);
  sun.addColorStop(0, '#ffd8a6');
  sun.addColorStop(.40, '#f8c688');
  sun.addColorStop(1, '#ffb38900');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);
  for (const [layer, ink] of ['#646782', '#505470', '#333f58'].entries()) {
    for (let index = 0; index < 17; index += 1) {
      const x = index * 55 - 8 - layer * 12;
      const top = h * (.68 + layer * .067) - (index * 61 + layer * 17) % 62;
      ctx.fillStyle = ink;
      ctx.fillRect(x, top, 57, h - top);
      if (layer < 2 && (index + layer) % 3 === 0) continue;
      ctx.fillStyle = layer === 2 ? '#edb179' : '#bd9c8a';
      for (let floor = 0; floor < 3; floor += 1) {
        for (let window = 0; window < 3; window += 1) {
          if ((window + floor + index) % 3) ctx.fillRect(x + 9 + window * 14, top + 12 + floor * 20, 4, 8);
        }
      }
    }
  }
  ctx.strokeStyle = '#f4bd9430';
  ctx.lineWidth = 2;
  for (let index = 0; index < 7; index += 1) {
    ctx.beginPath();
    ctx.moveTo(w * .63 + index * 17, 0);
    ctx.lineTo(w * .19 + index * 17, h);
    ctx.stroke();
  }
}

function poster(scene, x, y) {
  box(scene, '#282b36', [.80, 1.08, .10], [x, y, -4.738]);
  artwork(scene, .72, .99, [x, y, -4.678], (ctx, w, h) => {
    ctx.fillStyle = '#bf8065';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f1bf87';
    ctx.beginPath();
    ctx.arc(w * .64, h * .38, w * .23, 0, Math.PI * 2);
    ctx.fill();
    for (let index = 0; index < 5; index += 1) {
      const baseline = h * (.53 + index * .13);
      ctx.fillStyle = ['#8e656d', '#625a70', '#45566d', '#38495c', '#28384b'][index];
      ctx.beginPath();
      ctx.moveTo(0, baseline + 110);
      ctx.lineTo(w * .36, baseline - 74);
      ctx.lineTo(w * .61, baseline + 45);
      ctx.lineTo(w * .80, baseline - 35);
      ctx.lineTo(w, baseline + 38);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
    }
  });
}

function plant(parent, x, y, z, size) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  group.scale.setScalar(size);
  parent.add(group);
  solid(group, '#b96740', new THREE.CylinderGeometry(0.34, 0.23, 0.44, 10), [1, 1, 1], [0, .22, 0]);
  for (let index = 0; index < 10; index += 1) {
    const angle = index * 2.4;
    const leaf = oval(group, ['#51663e', '#78914c', '#354e3e'][index % 3], [.15, .46, .065],
      [Math.sin(angle) * .29, .55 + index % 4 * .12, Math.cos(angle) * .23]);
    leaf.rotation.set(.38, angle, -Math.sin(angle) * .78);
  }
}

function developer(parent, { x, z, shirt, skin, hair, style }) {
  const person = new THREE.Group();
  person.position.set(x, 0, z);
  parent.add(person);
  box(person, shirt, [.62, .74, .34], [0, 1.25, 0]);
  box(person, '#dfbc75', [.035, .27, .035], [0, 1.46, .18]);
  box(person, '#e0d7b4', [.12, .10, .04], [0, 1.29, .19]);
  for (const side of [-1, 1]) {
    box(person, '#29333a', [.22, .75, .27], [side * .16, .55, 0]);
    box(person, '#292923', [.25, .15, .44], [side * .16, .15, .075]);
    const arm = box(person, shirt, [.19, .66, .20], [side * .35, 1.23, .013]);
    arm.rotation.z = side * .19;
    oval(person, skin, [.093, .105, .092], [side * .409, .89, .03]);
    oval(person, skin, [.055, .09, .06], [side * .255, 1.88, .02]);
  }
  oval(person, skin, [.255, .30, .22], [0, 1.88, .045]);
  oval(person, hair, [.268, .177, .222], [0, 2.074, .02]);
  if (style === 'bun') {
    oval(person, hair, [.141, .145, .126], [-.15, 2.23, -.16]);
    oval(person, hair, [.092, .194, .16], [-.197, 2.01, .043]).rotation.z = -.32;
  } else {
    for (let index = 0; index < 5; index += 1) {
      oval(person, hair, [.087, .105, .13], [index * .081 - .162, 2.14 + Math.sin(index) * .02, .135]);
    }
  }
  for (const side of [-1, 1]) {
    oval(person, '#271d19', [.025, .035, .015], [side * .094, 1.906, .248]);
    box(person, hair, [.087, .022, .025], [side * .092, 1.971, .243]).rotation.z = -side * .10;
  }
  oval(person, skin, [.049, .047, .052], [0, 1.854, .242]);
  oval(person, '#713f39', [.061, .014, .013], [0, 1.794, .246]);
  return person;
}

function buildRoom(scene) {
  const wood = '#a46c4e';
  box(scene, '#644633', [21, .2, 16], [0, -.13, 0]);
  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 5; column += 1) {
      box(scene, ['#76543f', '#805a43', '#6c4d3c'][(row + column) % 3], [2.04, .06, .66],
        [(column - 2) * 2.05 + (row % 2) * .55, -.065, -5 + row * .67]);
    }
  }
  box(scene, '#394652', [16, 5.5, .24], [0, 2.74, -4.92]);
  box(scene, '#31354a', [.22, 5.5, 12], [-5.4, 2.74, -.25]);
  box(scene, '#354654', [.22, 5.5, 12], [5.65, 2.74, -.25]);
  box(scene, '#263340', [16, 1.12, .09], [0, .6, -4.77]);
  box(scene, '#786054', [16, .065, .15], [0, 1.19, -4.72]);
  box(scene, '#263340', [16, .16, .16], [0, .12, -4.735]);

  box(scene, '#362e37', [3.24, 2.35, .16], [-3.16, 2.85, -4.74]);
  artwork(scene, 3.02, 2.13, [-3.16, 2.85, -4.645], paintCity);
  box(scene, '#604332', [.07, 2.19, .08], [-3.16, 2.85, -4.59]);
  box(scene, '#604332', [3.05, .07, .08], [-3.16, 2.82, -4.59]);
  box(scene, wood, [3.35, .09, .35], [-3.16, 1.71, -4.55]);

  box(scene, '#292c38', [2.55, .62, .11], [.38, 3.62, -4.74]);
  artwork(scene, 2.43, .49, [.38, 3.62, -4.677], (ctx, w, h) => {
    ctx.fillStyle = '#303446';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f4b37b';
    [28, 49, 68, 49, 28].forEach((height, index) => ctx.fillRect(52 + index * 15, (h - height) / 2, 6, height));
    ctx.font = 'bold 63px sans-serif';
    ctx.fillStyle = '#f9c796';
    ctx.fillText('BOCA JUNINHOS', 158, h * .63);
  });
  poster(scene, .91, 2.50);
  for (let index = 0; index < 14; index += 1) {
    box(scene, index % 2 ? '#4a5060' : '#2a3544', [.075, .76, .048], [3.26 + index * .124, 3.18, -4.752]);
  }
  box(scene, '#67513b', [1.21, 2.47, .20], [2.55, 1.27, -4.71]);
  box(scene, '#83704a', [1.01, 2.28, .11], [2.55, 1.23, -4.57]);
  box(scene, '#b8a26a', [.12, .06, .15], [2.92, 1.19, -4.5]);
  for (let shelf = 0; shelf < 3; shelf += 1) {
    const y = .62 + shelf * .65;
    box(scene, wood, [1.65, .10, .45], [4.12, y, -4.51]);
    for (let book = 0; book < 5; book += 1) {
      box(scene, ['#8e523c', '#b09a57', '#557266', '#997050'][book % 4], [.14, .25 + book % 3 * .06, .28],
        [3.48 + book * .24, y + .19, -4.46]).rotation.z = book * .018;
    }
  }
  plant(scene, 3.98, 1.98, -4.42, .49);
  plant(scene, 4.42, 0, -2.55, 1.05);
  plant(scene, -4.19, 0, -2.75, 1.23);
  plant(scene, -4.38, 1.79, -4.54, .39);

  box(scene, '#41455d', [4.40, .055, 2.92], [.82, -.025, -1.57]);
  for (const z of [-.29, -2.85]) {
    box(scene, '#bb8d74', [4.17, .025, .035], [.82, .006, z]);
    box(scene, '#766174', [4.08, .025, .028], [.82, .006, z + .08]);
  }

  box(scene, wood, [4.26, .22, 1.39], [.16, .98, .04]);
  for (const x of [-1.72, 1.99]) {
    for (const z of [-.47, .58]) box(scene, '#524138', [.11, .98, .11], [x, .48, z]);
  }
  box(scene, '#3f4352', [1.80, .02, .75], [-.61, 1.105, .31]);
  box(scene, '#bc8061', [4.16, .025, .032], [.16, 1.028, .73]);
  const monitor = new THREE.Group();
  monitor.position.x = -.78;
  scene.add(monitor);
  box(monitor, '#2c3028', [1.53, .89, .14], [.14, 1.77, -.24]);
  box(monitor, '#292e27', [.22, .22, .12], [.14, 1.215, -.25]);
  box(monitor, '#333a32', [.57, .07, .32], [.14, 1.13, -.22]);
  function paintMonitor(ctx, w, h, state) {
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#26364f');
    gradient.addColorStop(1, '#14232d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8395a5';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.fillStyle = '#506176';
    ctx.fillRect(28, 28, w - 56, 54);
    ctx.fillStyle = '#ffbb86';
    for (let index = 0; index < 3; index += 1) ctx.fillRect(54 + index * 25, 48, 11, 11);
    ctx.fillStyle = '#e7eeeb';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText(state === 'ready' ? 'Demo pronta' : 'E-mail', 58, 196);
    ctx.fillStyle = '#b7c6d3';
    ctx.font = '32px sans-serif';
    ctx.fillText({ inbox: 'Nova proposta', mail: 'Proposta do cliente', ready: 'A cópia desaparecida' }[state], 60, 255);
    ctx.fillStyle = '#ffbb86';
    ctx.fillRect(60, 308, state === 'mail' ? 54 : 118, 5);
  }
  const display = Object.fromEntries(['inbox', 'mail', 'ready'].map(state => [state, artwork(monitor, 1.42, .78,
    [.14, 1.77, -.164], (ctx, w, h) => paintMonitor(ctx, w, h, state))]));
  box(scene, '#b9a9a0', [1.15, .055, .30], [-.54, 1.124, .38]);
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 13; column += 1) {
      box(scene, (row + column) % 4 ? '#dbcec5' : '#a9a2b8', [.059, .024, .05],
        [-.99 + column * .074, 1.157, .30 + row * .069]);
    }
  }
  oval(scene, '#b7aabd', [.09, .045, .135], [.22, 1.139, .36]);
  box(scene, '#b98167', [.46, .027, .39], [-1.33, 1.13, .28]).rotation.y = .14;
  box(scene, '#e3cdad', [.39, .023, .33], [-1.33, 1.151, .28]).rotation.y = .14;
  solid(scene, '#ca8b50', new THREE.CylinderGeometry(.095, .079, .17, 18), [1, 1, 1], [1.35, 1.16, .20]);
  oval(scene, '#5e3d2f', [.078, .012, .078], [1.35, 1.249, .20]);
  plant(scene, -1.52, 1.10, -.29, .43);

  const lamp = '#bc8149';
  box(scene, '#3b4033', [.35, .06, .35], [1.88, 1.13, -.33]);
  box(scene, lamp, [.065, .59, .066], [1.93, 1.45, -.31]).rotation.z = .17;
  box(scene, lamp, [.46, .06, .06], [1.73, 1.73, -.31]).rotation.z = -.28;
  solid(scene, lamp, new THREE.CylinderGeometry(.11, .22, .19, 14), [1, 1, 1], [1.54, 1.64, -.31]).rotation.z = -.29;
  const glow = new THREE.PointLight('#ffba6f', 7, 5, 2);
  glow.position.set(1.54, 1.53, -.20);
  scene.add(glow);
  const screenGlow = new THREE.PointLight('#9bc8ff', 1.9, 3.5, 2);
  screenGlow.position.set(-.64, 1.78, .04);
  scene.add(screenGlow);

  const meeting = new THREE.Group();
  scene.add(meeting);
  developer(meeting, { x: -1.34, z: -2.01, shirt: '#c17951', skin: '#b77550', hair: '#2f2623', style: 'bun' }).rotation.y = .28;
  developer(meeting, { x: 1.34, z: -2.13, shirt: '#607d72', skin: '#d39b70', hair: '#352923', style: 'curl' }).rotation.y = -.28;
  box(meeting, '#d0ab70', [.08, 2.44, .11], [-.81, 1.22, -2.36]);
  box(meeting, '#d0ab70', [.08, 2.44, .11], [.81, 1.22, -2.36]);
  box(meeting, '#323747', [1.92, 1.15, .13], [0, 2.19, -2.32]);
  function paintBoard(ctx, w, h, state) {
    ctx.fillStyle = '#e4d9bf';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#344153';
    ctx.font = 'bold 49px sans-serif';
    ctx.fillText(state === 'review' ? 'TESTE CONCLUÍDO' : 'DIFICULDADE', 50, 89);
    ctx.fillRect(50, 116, w - 100, 4);
    const lines = state === 'review' ? ['A CÓPIA DESAPARECIDA'] : ['DEDUÇÃO DIRETA', 'CRUZAR TRÊS PISTAS'];
    lines.forEach((line, index) => {
      const y = 155 + index * 102;
      const focused = state === (index ? 'layered' : 'simple');
      ctx.fillStyle = focused ? '#edb181' : '#b9c6c5';
      ctx.fillRect(50, y, w - 100, 77);
      ctx.fillStyle = '#303d4e';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText(state === 'review' ? line : `${index + 1}  ${line}`, 77, y + 52);
    });
  }
  const boards = Object.fromEntries(['default', 'simple', 'layered', 'review'].map(state => [state,
    artwork(meeting, 1.80, 1.03, [0, 2.19, -2.245], (ctx, w, h) => paintBoard(ctx, w, h, state))]));
  return { meeting, display, boards };
}

export class OfficeSceneView {
  constructor(surface, onMonitorPosition) {
    this.surface = surface;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      surface.dataset.renderer = 'unavailable';
      return;
    }
    surface.dataset.renderer = 'webgl';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.29;
    surface.prepend(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#34463c');
    this.camera = new THREE.PerspectiveCamera(51, 1, .05, 40);
    this.target = new THREE.Vector3();
    this.destination = new THREE.Vector3();
    this.lookAt = new THREE.Vector3();
    this.monitorPoint = new THREE.Vector3();
    this.meetingTarget = new THREE.Vector3();
    this.onMonitorPosition = onMonitorPosition;
    const sun = new THREE.DirectionalLight('#ffc898', 2.6);
    sun.position.set(-4.5, 4.6, -1.5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.normalBias = .035;
    const fill = new THREE.DirectionalLight('#b3c8ff', 1.15);
    fill.position.set(3, 3, 4);
    this.scene.add(new THREE.HemisphereLight('#d7dbfb', '#705345', 1.38), sun, fill);
    this.room = buildRoom(this.scene);
    this.room.meeting.position.set(3.3, 0, -1.7);
    this.room.meeting.visible = false;
    this.show('office');
    this.camera.position.copy(this.destination);
    this.target.copy(this.lookAt);
    new ResizeObserver(() => this.resize()).observe(surface);
    this.resize();
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.surface;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.render();
  }

  show(stage, preview) {
    if (!this.renderer) return;
    this.stage = stage;
    const { meeting, display, boards } = this.room;
    this.showTeam = stage === 'meeting' || stage === 'review';
    if (this.showTeam) meeting.visible = true;
    this.meetingTarget.set(this.showTeam ? 1.45 : 3.3, 0, this.showTeam ? 0 : -1.7);
    const screen = { ready: 'ready', transition: 'ready', mail: 'mail' }[stage] ?? 'inbox';
    for (const [id, mesh] of Object.entries(display)) mesh.visible = id === screen;
    const board = stage === 'review' ? 'review' : preview ?? 'default';
    for (const [id, mesh] of Object.entries(boards)) mesh.visible = id === board;
    if (stage === 'transition') {
      this.destination.set(-.64, 1.77, .56);
      this.lookAt.set(-.64, 1.77, -.17);
    } else if (this.showTeam) {
      this.destination.set(.25, 2.08, 3.07);
      this.lookAt.set(1.39, 1.99, -2.20);
    } else {
      this.destination.set(-.10, 2.20, 3.08);
      this.lookAt.set(-.46, 1.91, -1.65);
    }
    this.renderer.setAnimationLoop(stage === 'demo' ? null : () => this.render());
  }

  render() {
    if (this.stage === 'demo') return;
    const meeting = this.room.meeting;
    const settled = this.camera.position.distanceToSquared(this.destination) < .000025 &&
      this.target.distanceToSquared(this.lookAt) < .000025 &&
      meeting.position.distanceToSquared(this.meetingTarget) < .000025;
    const ease = this.reducedMotion.matches || settled ? 1 : .10;
    this.camera.position.lerp(this.destination, ease);
    this.target.lerp(this.lookAt, ease);
    meeting.position.lerp(this.meetingTarget, ease);
    if (ease === 1 && !this.showTeam) meeting.visible = false;
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);
    this.monitorPoint.set(-.12, 1.53, -.155).project(this.camera);
    this.onMonitorPosition((this.monitorPoint.x + 1) * 50, (1 - this.monitorPoint.y) * 50);
    if (ease === 1) this.renderer.setAnimationLoop(null);
  }
}
