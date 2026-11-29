import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import officeUrl from '../assets/isometric_office.glb?url';
import { officeRoute, sampleWalk, turnToward } from './OfficeMovement.js';
import { createOfficeCharacter, poseOfficeCharacter } from './OfficeCharacters.js';

const monitorPoint = new THREE.Vector3(-8.47, .89, .81);
const menuPosition = [-9.68, 1.43, .92];
const menuLook = [-7.95, .93, 1.20];
const menuPortraitLook = [-8.03, .91, .42];
const deskPosition = [-8.33, 1.22, .23];
const deskLook = [-8.27, .98, 1.33];
const paperworkLook = [-8.86, .70, .65];
const teamPosition = [-8.33, 1.23, .16];
const teamLook = [-8.23, 1.30, 1.57];
const boardPath = officeRoute([[-8.73,2.05],[-8.34,2.20],[-7.96,2.35],[-7.78,2.27],[-7.77,1.78],[-7.79,1.52],[-8.04,1.46],[-8.28,1.48]]);
const teamStages = new Set(['meeting', 'review']);
const smooth = THREE.MathUtils.smoothstep;
const mix = THREE.MathUtils.lerp;

const cast = [
  {
    shirt: '#915d78', skin: '#b97652', hair: '#352b32', style: 'curl',
    seat: [-8.32, .36, .11],
  },
  {
    shirt: '#bc775a', skin: '#ac6949', hair: '#33272b', style: 'bun',
    seat: [-8.19, 3.43, Math.PI / 2],
    name: 'Lia', chair: 'OfficeChair_Modern005_274', start: 0, end: .71,
    route: officeRoute([[-8.19,3.43],[-8.29,2.88],[-8.18,2.54],[-7.78,2.22],[-7.78,1.78],[-7.83,1.49],[-8.32,1.43],[-8.94,1.43]]),
  },
  {
    shirt: '#518582', skin: '#dbac7d', hair: '#402c2c',
    seat: [-6.40, 3.94, -Math.PI / 2],
    name: 'Rafa', chair: 'OfficeChair_Modern006_283', start: .20, end: 1,
    route: officeRoute([[-6.40,3.94],[-6.32,3.33],[-6.31,2.73],[-6.70,2.65],[-7.41,2.68],[-7.77,2.43],[-7.77,1.78],[-7.69,1.38],[-7.33,1.15]]),
  },
  {
    shirt: '#8175aa', skin: '#a66c52', hair: '#292734', style: 'bun',
    seat: [-5.04, .46, Math.PI / 2],
  },
];

function createCanvasTexture(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { ctx: canvas.getContext('2d'), texture };
}

function paintMonitor(surface, stage) {
  const { ctx, texture } = surface;
  const { width: w, height: h } = ctx.canvas;
  const desktop = ctx.createLinearGradient(0, 0, w, h);
  desktop.addColorStop(0, '#426c96');
  desktop.addColorStop(1, '#152747');
  ctx.fillStyle = desktop;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#b7d5e7';
  ctx.fillRect(46, 45, w - 93, 45);
  ctx.fillStyle = '#fbba86';
  for (let index = 0; index < 3; index += 1) ctx.fillRect(64 + index * 22, 61, 11, 11);

  if (stage === 'menu' || stage === 'intro' || stage === 'typing') {
    const widths = [310, 217, 359, 156, 242, 302];
    widths.forEach((width, index) => {
      ctx.fillStyle = ['#a7d4e4', '#e3b78a', '#b5c2ee'][index % 3];
      ctx.fillRect(77 + index % 3 * 22, 128 + index * 28, width, 7);
    });
  } else {
    ctx.fillStyle = '#edf5fa';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(stage === 'ready' ? 'Demo pronta' : stage === 'accepted' ? 'Enviado' : 'E-mail', 73, 185);
    ctx.font = '28px sans-serif';
    ctx.fillText(stage === 'ready' ? 'O roubo da Estrela de Âmbar' : 'Instituto Reconhecer', 76, 245);
  }
  texture.needsUpdate = true;
}

function paintBoard(surface, state) {
  const { ctx, texture } = surface;
  ctx.fillStyle = '#efe8d8';
  ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  ctx.fillStyle = '#2c3d55';
  ctx.font = 'bold 43px sans-serif';
  ctx.fillText(state === 'review' ? 'Teste concluído' : state === 'dialogue' ? 'Fase 1' : 'Dificuldade do caso', 40, 70);
  ctx.fillRect(41, 90, 559, 3);
  const lines = state === 'review' ? ['A Estrela de Âmbar'] :
    state === 'dialogue' ? ['Marlote Golmes'] : ['Dedução direta', 'Cruzar evidências'];
  lines.forEach((line, index) => {
    const y = 125 + index * 93;
    ctx.fillStyle = state === (index ? 'layered' : 'simple') ? '#f2bc8d' : '#ccdadb';
    ctx.fillRect(41, y, 559, 69);
    ctx.fillStyle = '#2e3b50';
    ctx.font = 'bold 33px sans-serif';
    ctx.fillText(line, 64, y + 46);
  });
  texture.needsUpdate = true;
}

function buildBoard(scene) {
  const root = new THREE.Group();
  const frameMaterial = new THREE.MeshStandardMaterial({ color: '#404853', roughness: .8 });
  const frame = (width, height, depth, x, y, z = 0) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), frameMaterial);
    mesh.position.set(x, y, z);
    root.add(mesh);
  };
  frame(.94, .57, .055, 0, 0);
  for (const side of [-1, 1]) {
    frame(.045, 1.39, .047, side * .41, -.67);
    frame(.14, .055, .23, side * .41, -1.35);
  }
  const surface = createCanvasTexture(640, 372);
  const display = new THREE.Mesh(new THREE.PlaneGeometry(.89, .52), new THREE.MeshBasicMaterial({ map: surface.texture }));
  display.position.z = .029;
  root.add(display);
  scene.add(root);
  return { root, surface };
}

function addCeiling(scene) {
  const plaster = new THREE.MeshStandardMaterial({ color: '#b7baa9', roughness: .94 });
  const trim = new THREE.MeshStandardMaterial({ color: '#737b7d', roughness: .87 });
  const panels = new THREE.MeshBasicMaterial({ color: '#fbebcf' });
  const add = (material, size, position) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    scene.add(mesh);
  };
  add(plaster, [10.13, .08, 10.13], [-5.04, 2.06, 4.95]);
  for (const x of [-8.62, -6.05, -3.5]) {
    for (const z of [1.1, 3.64, 6.15, 8.62]) {
      add(trim, [.68, .046, .37], [x, 2.00, z]);
      add(panels, [.61, .013, .29], [x, 1.973, z]);
    }
  }
}

function buildPaperwork(scene) {
  const { ctx, texture } = createCanvasTexture(384, 290);
  ctx.fillStyle = '#efe4cb';
  ctx.fillRect(0, 0, 384, 290);
  ctx.fillStyle = '#846c5b';
  ctx.fillRect(34, 31, 174, 10);
  for (let index = 0; index < 9; index += 1) {
    ctx.fillRect(34, 65 + index * 20, 285 - index % 4 * 24, 3);
  }
  texture.needsUpdate = true;
  const sheet = new THREE.PlaneGeometry(.32, .24);
  const backing = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ color: '#cbbf9f', roughness: .97 }));
  backing.rotation.set(-Math.PI / 2, 0, .18);
  backing.position.set(-8.87, .708, .64);
  const page = new THREE.Mesh(sheet, new THREE.MeshStandardMaterial({ map: texture, roughness: .95 }));
  page.rotation.set(-Math.PI / 2, 0, -.08);
  page.position.set(-8.88, .711, .63);
  const hand = new THREE.Group();
  const shape = new THREE.SphereGeometry(1, 14, 10);
  const skin = new THREE.MeshStandardMaterial({ color: cast[0].skin });
  const shirt = new THREE.MeshStandardMaterial({ color: cast[0].shirt });
  const limb = (material, position, size) => {
    const part = new THREE.Mesh(shape, material);
    part.position.set(...position);
    part.scale.set(...size);
    hand.add(part);
    return part;
  };
  const sleeve = limb(shirt, [.145, .029, -.205], [.047, .032, .203]);
  sleeve.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(-.29, -.031, .26).normalize());
  limb(skin, [.013, .007, -.066], [.033, .020, .085]);
  limb(skin, [0, 0, .013], [.033, .017, .035]);
  limb(skin, [-.032, -.002, .018], [.013, .010, .021]);
  for (let finger = 0; finger < 4; finger += 1) {
    limb(skin, [-.021 + finger * .016, -.002, .045 + .003 * (2 - Math.abs(finger - 1))], [.009, .008, .025 - finger * .002]);
  }
  hand.rotation.y = -.19;
  hand.position.set(-8.80, .739, .56);
  scene.add(backing, page, hand);
  return { page, hand };
}

function batchStaticMeshes(model, reserved) {
  const batches = new Map();
  const output = new THREE.Group();
  model.traverse(mesh => {
    if (!mesh.isMesh || reserved.has(mesh) || Array.isArray(mesh.material)) return;
    const { material, geometry } = mesh;
    if (material.transparent && material.opacity === 0) return;
    if (material.transparent) {
      material.depthWrite = false;
      return;
    }
    const format = Object.keys(geometry.attributes).sort().join(',');
    const key = [material.id, format, Boolean(geometry.index)].join(':');
    if (!batches.has(key)) batches.set(key, { material, sources: [] });
    batches.get(key).sources.push(mesh);
  });
  for (const { material, sources } of batches.values()) {
    if (sources.length < 2) continue;
    const parts = sources.map(source => source.geometry.clone().applyMatrix4(source.matrixWorld));
    const geometry = mergeGeometries(parts);
    parts.forEach(part => part.dispose());
    if (!geometry) continue;
    const mesh = new THREE.Mesh(geometry, material);
    mesh.receiveShadow = true;
    output.add(mesh);
    sources.forEach(source => source.removeFromParent());
  }
  return output;
}

function bindOffice(scene, model) {
  scene.add(model);
  model.updateMatrixWorld(true);
  const leaf = model.getObjectByName('Door001_401');
  const screen = model.getObjectByName('Object_853');
  if (!leaf || !screen?.isMesh) throw new Error('O modelo não contém a porta e o monitor esperados.');

  const door = new THREE.Group();
  leaf.getWorldPosition(door.position);
  scene.add(door);
  for (const name of ['Object_789', 'Object_790', 'Handle_Back001_399', 'Handle_Front001_400']) {
    const part = leaf.getObjectByName(name);
    if (!part) throw new Error('A folha móvel da porta está incompleta.');
    door.attach(part);
  }
  const display = createCanvasTexture(640, 376);
  const position = screen.geometry.getAttribute('position');
  screen.geometry.computeBoundingBox();
  const { min, max } = screen.geometry.boundingBox;
  const coordinates = new Float32Array(position.count * 2);
  for (let i = 0; i < position.count; i += 1) {
    coordinates[i * 2] = 1 - (position.getX(i) - min.x) / (max.x - min.x);
    coordinates[i * 2 + 1] = (position.getY(i) - min.y) / (max.y - min.y);
  }
  screen.geometry.setAttribute('uv', new THREE.BufferAttribute(coordinates, 2));
  screen.material = new THREE.MeshBasicMaterial({ map: display.texture, side: THREE.DoubleSide });
  const chairs = cast.map(member => {
    const chair = member.chair && model.getObjectByName(member.chair);
    if (!chair) return null;
    scene.attach(chair);
    return { root: chair, restX: chair.position.x };
  });
  scene.add(batchStaticMeshes(model, new Set([screen])));
  model.traverse(mesh => {
    if (mesh.isMesh && !mesh.material.transparent) mesh.receiveShadow = true;
  });
  return { door, display, chairs, board: buildBoard(scene), paperwork: buildPaperwork(scene),
    cast: cast.map(dev => createOfficeCharacter(scene, dev)) };
}

function placeTeamMember(actor, config, chair, progress, entering, time, blend, other, speaking) {
  const [x, z, seatAngle] = config.seat;
  if (!config.route) {
    actor.root.position.set(x, -.018, z);
    actor.root.rotation.y = seatAngle;
    poseOfficeCharacter(actor, time, 0);
    return;
  }
  const position = actor.root.position;
  const walk = sampleWalk(config.route, progress, entering, seatAngle, position);
  position.y = -.018;
  if (chair) chair.root.position.x = chair.restX - Math.sin(seatAngle) * walk.chairOffset;
  actor.root.rotation.y = progress === 0 ? seatAngle : turnToward(actor.root.rotation.y, walk.heading, blend);
  const target = other ? other.route.getPoint(1) : null;
  const gazeAngle = target ? Math.atan2(target.x-position.x, target.z-position.z) : walk.heading;
  const relative = Math.atan2(Math.sin(gazeAngle-actor.root.rotation.y), Math.cos(gazeAngle-actor.root.rotation.y));
  const gaze = THREE.MathUtils.clamp(relative, -.87, .87) * smooth(progress, .83, 1);
  actor.gaze = mix(actor.gaze || 0, gaze, blend);
  poseOfficeCharacter(actor, time, walk.standing, walk.stride, actor.gaze, speaking && progress === 1);
}

export class OfficeSceneView {
  constructor(surface, onMonitorPosition) {
    this.surface = surface;
    this.onMonitorPosition = onMonitorPosition;
    this.position = new THREE.Vector3();
    this.target = new THREE.Vector3();
    this.destination = new THREE.Vector3();
    this.lookAt = new THREE.Vector3();
    this.hotspot = new THREE.Vector3();
    this.progress = 0;
    this.stage = 'menu';
    this.motionPreference = 'auto';
    this.media = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.frame = time => this.render(time);
    this.media.addEventListener('change', () => this.requestFrame());

    try {
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
    } catch {
      surface.dataset.renderer = 'unavailable';
      return;
    }
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.13;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    surface.prepend(this.renderer.domElement);
    surface.dataset.renderer = 'loading';

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#8299a4');
    this.scene.fog = new THREE.Fog('#abb5b6', 3.9, 12);
    this.camera = new THREE.PerspectiveCamera(53, 1, .025, 20);
    const sunlight = new THREE.DirectionalLight('#ffe2bc', 2.45);
    sunlight.position.set(-5.9, 7.2, 1.25);
    sunlight.target.position.set(-8, 0, 2);
    sunlight.castShadow = true;
    sunlight.shadow.mapSize.set(1024, 1024);
    const shadow = sunlight.shadow.camera;
    shadow.left = shadow.bottom = -4.2;
    shadow.right = shadow.top = 4.2;
    shadow.near = .1;
    shadow.far = 16;
    sunlight.shadow.normalBias = .016;
    const fill = new THREE.DirectionalLight('#c8dcff', .68);
    fill.position.set(-11, 2, .4);
    this.scene.add(new THREE.HemisphereLight('#e6eeff', '#75635e', 2.1), sunlight, sunlight.target, fill);
    addCeiling(this.scene);
    this.show('menu');
    this.position.copy(this.destination);
    this.target.copy(this.lookAt);
    new ResizeObserver(() => this.resize()).observe(surface);
    this.resize();
    new GLTFLoader().loadAsync(officeUrl).then(({ scene }) => {
      this.room = bindOffice(this.scene, scene);
      this.progress = teamStages.has(this.stage) ? 1 : 0;
      surface.dataset.renderer = 'webgl';
      this.updateDisplays();
      this.requestFrame();
    }).catch(error => {
      surface.dataset.renderer = 'unavailable';
      console.error('Não foi possível renderizar o escritório do Recon.', error);
    });
  }

  get reducedMotion() {
    return this.motionPreference === 'reduce' || this.media.matches;
  }

  setMotionPreference(preference) {
    this.motionPreference = preference;
    this.requestFrame();
  }

  restartPaperwork() {
    if (this.stage !== 'intro') return;
    this.poseAge = 0;
    this.requestFrame();
  }

  setSpeaker(name) {
    this.speaker = name;
    this.requestFrame();
  }

  waitForDeparture(onDeparture) {
    if (this.surface.dataset.renderer !== 'webgl' || this.reducedMotion || this.progress === 0) return false;
    this.onDeparture = onDeparture;
    return true;
  }

  waitForEntrance(onArrival) {
    if (this.surface.dataset.renderer !== 'webgl' || this.reducedMotion || this.progress === 1) return false;
    this.onArrival = onArrival;
    return true;
  }

  resize() {
    const { clientWidth: width, clientHeight: height } = this.surface;
    if (!width || !height) return;
    this.camera.aspect = width / height;
    const portrait = this.camera.aspect < 1;
    const typing = ['menu', 'typing'].includes(this.stage);
    if (typing) this.lookAt.set(...(portrait ? menuPortraitLook : menuLook));
    this.camera.fov = typing ? (portrait ? 67 : 54) : teamStages.has(this.stage) ? 76 : 57;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
    this.requestFrame();
  }

  show(stage, preview) {
    if (stage === 'transition') this.monitorStage = this.stage;
    if (this.stage !== stage || this.poseAge === undefined) this.poseAge = 0;
    this.stage = stage;
    if (!teamStages.has(stage)) this.onArrival = null;
    if (stage !== 'ready') this.onDeparture = null;
    this.preview = preview;
    if (!this.renderer) return;
    if (stage === 'menu' || stage === 'typing') {
      this.destination.set(...menuPosition);
      this.lookAt.set(...menuLook);
    } else if (stage === 'intro') {
      this.destination.set(...deskPosition);
      this.lookAt.set(...paperworkLook);
    } else if (stage === 'transition') {
      this.destination.set(-8.31, .96, .52);
      this.lookAt.set(-8.30, .95, .87);
    } else if (teamStages.has(stage)) {
      this.destination.set(...teamPosition);
      this.lookAt.set(...teamLook);
    } else {
      this.destination.set(...deskPosition);
      this.lookAt.set(...deskLook);
    }
    this.updateDisplays();
    this.resize();
    this.requestFrame();
  }

  updateDisplays() {
    if (!this.room) return;
    paintMonitor(this.room.display, this.stage === 'transition' ? this.monitorStage : this.stage);
    paintBoard(this.room.board.surface, this.stage === 'review' ? 'review' : this.preview);
  }

  requestFrame() {
    if (!this.renderer || !this.camera) return;
    this.lastFrame = null;
    this.renderer.setAnimationLoop(['demo', 'mail'].includes(this.stage) || !this.room ? null : this.frame);
  }

  render(frameTime) {
    const reduced = this.reducedMotion;
    const elapsed = this.lastFrame === null ? 1 / 60 : Math.min(.16, (frameTime - this.lastFrame) / 1000);
    this.lastFrame = frameTime;
    this.poseAge += elapsed;
    const time = reduced ? 0 : frameTime / 1000;
    const team = teamStages.has(this.stage);
    const goal = team ? 1 : 0;
    const speed = elapsed / 6.4;
    this.progress = reduced ? goal : THREE.MathUtils.clamp(this.progress + (team ? speed : -speed), 0, 1);
    const { door, board, paperwork, cast: actors } = this.room;

    const opened = smooth(this.progress, .12, .28) * (1 - smooth(this.progress, .88, 1));
    door.rotation.y = opened * 1.52;
    actors[0].root.visible = ['menu', 'typing'].includes(this.stage);
    const [x, z, rotation] = cast[0].seat;
    actors[0].root.position.set(x, -.018, z);
    actors[0].root.rotation.y = rotation;
    if (actors[0].root.visible) poseOfficeCharacter(actors[0], time, 0);
    paperwork.hand.visible = this.stage === 'intro';
    const pageMove = reduced ? 0 : smooth(this.poseAge, .30, 1.45);
    paperwork.hand.position.z = .56 + pageMove * .069;
    paperwork.page.rotation.z = -.08 + pageMove * .16;
    for (let index = 1; index < actors.length; index += 1) {
      const member = cast[index];
      const local = member.route ? THREE.MathUtils.clamp((this.progress - member.start)/(member.end - member.start), 0, 1) : 0;
      const other = this.speaker && this.speaker !== member.name && cast.find(dev => dev.name === this.speaker);
      placeTeamMember(actors[index], member, this.room.chairs[index], local, team, time + index * .42,
        reduced ? 1 : 1 - Math.exp(-elapsed * 9), other, this.speaker === member.name);
    }
    const carried = smooth(this.progress, .48, .84);
    boardPath.getPointAt(carried, board.root.position);
    board.root.position.y = 1.40;
    board.root.rotation.y = Math.PI * (1 - .5 * smooth(carried, .13, .45) + .5 * smooth(carried, .77, 1));

    if (this.stage === 'ready' && this.progress === 0 && this.onDeparture) {
      const departed = this.onDeparture;
      this.onDeparture = null;
      departed();
    }
    const settled = this.position.distanceToSquared(this.destination) + this.target.distanceToSquared(this.lookAt) < .000008;
    const damping = reduced || settled ? 1 : 1 - Math.exp(-11 * elapsed);
    this.position.lerp(this.destination, damping);
    this.target.lerp(this.lookAt, damping);
    this.camera.position.copy(this.position);
    this.camera.lookAt(this.target);
    this.renderer.render(this.scene, this.camera);
    this.hotspot.copy(monitorPoint).project(this.camera);
    this.onMonitorPosition((this.hotspot.x + 1) * 50, (1 - this.hotspot.y) * 50);
    if (team && this.progress === 1 && this.onArrival) {
      const onArrival = this.onArrival;
      this.onArrival = null;
      onArrival();
    }
    const animating = team || ['menu', 'typing'].includes(this.stage) || (this.stage === 'intro' && this.poseAge < 1.5);
    if (damping === 1 && this.progress === goal && (!animating || reduced)) {
      this.renderer.setAnimationLoop(null);
    }
  }
}
