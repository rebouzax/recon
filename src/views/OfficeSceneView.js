import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const materials = new Map();
const geometry = new RoundedBoxGeometry(1, 1, 1, 3, 0.065);
const sphere = new THREE.SphereGeometry(1, 24, 16);

function material(color) {
  if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: 0.82 }));
  return materials.get(color);
}

function solid(parent, shape, color, size, position) {
  const mesh = new THREE.Mesh(shape, material(color));
  mesh.scale.set(...size);
  mesh.position.set(...position);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

const box = (parent, color, size, position) => solid(parent, geometry, color, size, position);
const oval = (parent, color, size, position) => solid(parent, sphere, color, size, position);

function artwork(parent, width, height, position, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = Math.round(canvas.width * height / width);
  const ctx = canvas.getContext('2d');
  paint(ctx, canvas.width, canvas.height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  panel.position.set(...position);
  parent.add(panel);
  return panel;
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
  const wood = '#a66743';
  box(scene, '#644633', [21, .2, 16], [0, -.13, 0]);
  for (let row = 0; row < 10; row += 1) {
    for (let column = 0; column < 5; column += 1) {
      box(scene, ['#76543f', '#805a43', '#6c4d3c'][(row + column) % 3], [2.04, .06, .66],
        [(column - 2) * 2.05 + (row % 2) * .55, -.065, -5 + row * .67]);
    }
  }
  box(scene, '#38483d', [16, 5.5, .24], [0, 2.74, -4.92]);
  box(scene, '#354536', [.22, 5.5, 12], [-5.4, 2.74, -.25]);
  box(scene, '#4e5a42', [.22, 5.5, 12], [5.65, 2.74, -.25]);
  box(scene, '#493b2b', [16, .19, .16], [0, .12, -4.735]);

  box(scene, '#785139', [3.24, 2.35, .16], [-3.16, 2.85, -4.74]);
  artwork(scene, 3.02, 2.13, [-3.16, 2.85, -4.645], (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#4a6669');
    sky.addColorStop(1, '#e2a973');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#edc28b';
    ctx.beginPath();
    ctx.arc(w * .69, h * .53, h * .15, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 38; i += 1) {
      const y = h * (.67 + Math.sin(i * 2.2) * .10 + Math.cos(i * .4) * .05);
      ctx.fillStyle = i % 3 ? '#354b4b' : '#455957';
      ctx.fillRect(i * 22, y, 24, h - y);
      ctx.fillStyle = '#c99a64';
      if (i % 2) ctx.fillRect(i * 22 + 8, y + 23, 5, 10);
    }
  });
  box(scene, '#604332', [.07, 2.19, .08], [-3.16, 2.85, -4.59]);
  box(scene, '#604332', [3.05, .07, .08], [-3.16, 2.82, -4.59]);
  box(scene, wood, [3.35, .09, .35], [-3.16, 1.71, -4.55]);

  box(scene, '#805a3b', [2.62, .73, .10], [.56, 3.38, -4.74]);
  artwork(scene, 2.48, .59, [.56, 3.38, -4.681], (ctx, w, h) => {
    ctx.fillStyle = '#263f38';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#d8a75f';
    ctx.fillRect(28, h * .23, 8, h * .54);
    ctx.font = 'bold 76px sans-serif';
    ctx.fillStyle = '#f4da9a';
    ctx.fillText('BOCA JUNINHOS', 58, h * .52);
    ctx.font = 'bold 28px sans-serif';
    ctx.fillStyle = '#b5bd8e';
    ctx.fillText('E S T Ú D I O   D E   J O G O S', 64, h * .77);
  });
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
  plant(scene, -4.19, 0, -2.75, 1.23);
  plant(scene, -4.38, 1.79, -4.54, .39);

  box(scene, '#374c43', [3.30, .055, 2.55], [.28, -.025, -1.52]);
  box(scene, '#b18a55', [3.12, .025, .05], [.28, .006, -.38]);
  box(scene, '#b18a55', [3.12, .025, .05], [.28, .006, -2.64]);

  box(scene, wood, [4.26, .22, 1.39], [.16, .98, .04]);
  for (const x of [-1.72, 1.99]) {
    for (const z of [-.47, .58]) box(scene, '#524138', [.11, .98, .11], [x, .48, z]);
  }
  box(scene, '#35463e', [1.62, .02, .71], [.06, 1.105, .31]);
  const monitor = new THREE.Group();
  scene.add(monitor);
  box(monitor, '#2c3028', [1.53, .89, .14], [.14, 1.77, -.24]);
  box(monitor, '#292e27', [.22, .22, .12], [.14, 1.215, -.25]);
  box(monitor, '#333a32', [.57, .07, .32], [.14, 1.13, -.22]);
  function paintMonitor(ctx, w, h, ready) {
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#3d5b51');
    gradient.addColorStop(1, '#172f2a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#789280';
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, w - 56, h - 56);
    ctx.fillStyle = '#e2b572';
    ctx.font = 'bold 28px sans-serif';
    ctx.fillText('BOCA JUNINHOS', 57, 83);
    ctx.fillStyle = '#e4e9d5';
    ctx.font = 'bold 78px sans-serif';
    ctx.fillText(ready ? 'DEMO 01' : 'E-MAIL', 55, 188);
    ctx.fillStyle = '#b6c6ab';
    ctx.font = '32px sans-serif';
    ctx.fillText(ready ? 'Build pronta para teste' : 'Uma nova proposta', 58, 244);
    ctx.fillStyle = '#e2b572';
    ctx.fillRect(57, 310, 112, 6);
  }
  const inbox = artwork(monitor, 1.42, .78, [.14, 1.77, -.164], (ctx, w, h) => paintMonitor(ctx, w, h, false));
  const demo = artwork(monitor, 1.42, .78, [.14, 1.77, -.164], (ctx, w, h) => paintMonitor(ctx, w, h, true));
  box(scene, '#bbb097', [1.15, .055, .30], [.14, 1.124, .38]);
  for (let row = 0; row < 3; row += 1) {
    for (let column = 0; column < 13; column += 1) {
      box(scene, '#dad0b2', [.059, .024, .05], [-.31 + column * .074, 1.157, .30 + row * .069]);
    }
  }
  oval(scene, '#d6c6a7', [.09, .045, .135], [.92, 1.139, .36]);
  box(scene, '#b98149', [.52, .027, .39], [-.92, 1.13, .28]).rotation.y = .14;
  box(scene, '#e3cd9b', [.45, .023, .33], [-.92, 1.151, .28]).rotation.y = .14;
  solid(scene, '#ca8b50', new THREE.CylinderGeometry(.095, .079, .17, 18), [1, 1, 1], [1.35, 1.16, .20]);
  oval(scene, '#5e3d2f', [.078, .012, .078], [1.35, 1.249, .20]);
  plant(scene, -1.52, 1.10, -.29, .43);

  const lamp = '#bc8149';
  box(scene, '#3b4033', [.35, .06, .35], [1.88, 1.13, -.33]);
  box(scene, lamp, [.065, .79, .066], [1.91, 1.53, -.31]).rotation.z = .24;
  box(scene, lamp, [.63, .06, .06], [1.59, 1.90, -.31]).rotation.z = -.22;
  solid(scene, lamp, new THREE.CylinderGeometry(.13, .27, .23, 14), [1, 1, 1], [1.33, 1.80, -.31]).rotation.z = -.29;
  const glow = new THREE.PointLight('#ffba6f', 7, 5, 2);
  glow.position.set(1.28, 1.68, -.2);
  scene.add(glow);

  const meeting = new THREE.Group();
  scene.add(meeting);
  developer(meeting, { x: -1.34, z: -2.01, shirt: '#c17951', skin: '#b77550', hair: '#2f2623', style: 'bun' }).rotation.y = .28;
  developer(meeting, { x: 1.34, z: -2.13, shirt: '#607d72', skin: '#d39b70', hair: '#352923', style: 'curl' }).rotation.y = -.28;
  box(meeting, '#d0ab70', [.08, 2.18, .11], [-.81, 1.08, -2.36]);
  box(meeting, '#d0ab70', [.08, 2.18, .11], [.81, 1.08, -2.36]);
  box(meeting, '#c09b63', [1.92, 1.15, .13], [0, 1.93, -2.32]);
  artwork(meeting, 1.80, 1.03, [0, 1.93, -2.245], (ctx, w, h) => {
    ctx.fillStyle = '#e1d4a7';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3b4b3d';
    ctx.font = 'bold 55px sans-serif';
    ctx.fillText('DEMO 01', 50, 89);
    ctx.fillRect(50, 116, w - 100, 5);
    ['DEDUÇÃO DIRETA', 'CRUZAR TRÊS PISTAS'].forEach((line, index) => {
      const y = 155 + index * 102;
      ctx.fillStyle = index ? '#b7be93' : '#d4a96d';
      ctx.fillRect(50, y, w - 100, 77);
      ctx.fillStyle = '#26382e';
      ctx.font = 'bold 39px sans-serif';
      ctx.fillText(`${index + 1}  ${line}`, 77, y + 52);
    });
  });
  return { meeting, monitor, inbox, demo };
}

export class OfficeSceneView {
  constructor(surface) {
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
    const sun = new THREE.DirectionalLight('#ffddb1', 2.7);
    sun.position.set(-3.7, 5.3, -2.8);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -7;
    sun.shadow.camera.right = 7;
    sun.shadow.camera.top = 7;
    sun.shadow.camera.bottom = -7;
    sun.shadow.normalBias = .035;
    const fill = new THREE.DirectionalLight('#a0bfaf', 1.3);
    fill.position.set(2, 4, 4);
    this.scene.add(new THREE.HemisphereLight('#e1e6ce', '#6c4d3d', 2), sun, fill);
    this.room = buildRoom(this.scene);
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

  show(stage) {
    if (!this.renderer) return;
    this.stage = stage;
    const { meeting, monitor, inbox, demo } = this.room;
    meeting.visible = stage === 'meeting' || stage === 'review';
    monitor.visible = !meeting.visible;
    demo.visible = stage === 'ready' || stage === 'transition';
    inbox.visible = !demo.visible;
    if (stage === 'transition') {
      this.destination.set(.14, 1.77, .61);
      this.lookAt.set(.14, 1.77, -.17);
    } else if (meeting.visible) {
      this.destination.set(0, 1.96, 2.00);
      this.lookAt.set(0, 1.90, -2.25);
    } else {
      this.destination.set(.12, 2.28, 2.49);
      this.lookAt.set(.14, 1.77, -1.12);
    }
    this.renderer.setAnimationLoop(stage === 'demo' ? null : () => this.render());
  }

  render() {
    if (this.stage === 'demo') return;
    const settled = this.camera.position.distanceToSquared(this.destination) < .000025 &&
      this.target.distanceToSquared(this.lookAt) < .000025;
    const ease = this.reducedMotion.matches || settled ? 1 : .10;
    this.camera.position.lerp(this.destination, ease);
    this.target.lerp(this.lookAt, ease);
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);
    if (ease === 1) this.renderer.setAnimationLoop(null);
  }
}
