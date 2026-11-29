import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const boxShape = new RoundedBoxGeometry(1, 1, 1, 3, .16);
const ovalShape = new THREE.SphereGeometry(1, 18, 12);
const materials = new Map();
const up = new THREE.Vector3(0, 1, 0);
const direction = new THREE.Vector3();
const mix = THREE.MathUtils.lerp;

function mesh(parent, geometry, color, size, position) {
  if (!materials.has(color)) materials.set(color, new THREE.MeshStandardMaterial({ color, roughness: .78 }));
  const object = new THREE.Mesh(geometry, materials.get(color));
  object.scale.set(...size);
  object.position.set(...position);
  parent.add(object);
  return object;
}

const box = (parent, color, size, position) => mesh(parent, boxShape, color, size, position);
const oval = (parent, color, size, position) => mesh(parent, ovalShape, color, size, position);

function link(object, from, to) {
  direction.subVectors(to, from);
  object.position.copy(from).addScaledVector(direction, .5);
  object.scale.y = direction.length() + .04;
  object.quaternion.setFromUnitVectors(up, direction.normalize());
}

function buildHead(root, { skin, hair, style }) {
  const head = new THREE.Group();
  const face = oval(head, skin, [.145, .168, .128], [0, 0, .003]);
  face.castShadow = true;
  oval(head, hair, [.149, .101, .130], [0, .098, -.011]);
  if (style === 'bun') {
    oval(head, hair, [.074, .078, .071], [-.075, .164, -.109]);
    oval(head, hair, [.055, .105, .099], [-.109, .055, .008]).rotation.z = -.29;
  } else {
    for (let index = 0; index < 5; index += 1) {
      oval(head, hair, [.050, .057, .064], [(index - 2) * .047, .128 + Math.sin(index) * .012, .069]);
    }
  }
  for (const side of [-1, 1]) {
    oval(head, skin, [.025, .045, .030], [side * .137, -.016, .006]);
    oval(head, '#262731', [.016, .019, .009], [side * .055, .010, .120]);
    box(head, hair, [.048, .013, .009], [side * .055, .047, .119]).rotation.z = -side * .10;
  }
  oval(head, skin, [.026, .030, .031], [0, -.020, .119]);
  oval(head, '#79463d', [.034, .009, .009], [0, -.069, .117]);
  root.add(head);
  return head;
}

export function createOfficeCharacter(scene, appearance) {
  const { shirt, skin, accent = '#e9c09c' } = appearance;
  const root = new THREE.Group();
  scene.add(root);
  const torso = box(root, shirt, [.35, .4, .20], [0, 0, 0]);
  torso.castShadow = true;
  const collar = box(root, accent, [.09, .021, .018], [0, 0, .101]);
  const head = buildHead(root, appearance);
  const limbs = [-1, 1].map(side => ({
    side,
    upper: box(root, shirt, [.09, .2, .092], [0, 0, 0]),
    lower: box(root, skin, [.066, .2, .07], [0, 0, 0]),
    hand: oval(root, skin, [.046, .031, .066], [0, 0, 0]),
    thigh: box(root, '#31384d', [.116, .3, .135], [0, 0, 0]),
    shin: box(root, '#373d51', [.102, .3, .114], [0, 0, 0]),
    shoe: box(root, '#282b38', [.115, .075, .205], [0, 0, 0]),
  }));
  return { root, head, torso, collar, limbs };
}

const shoulder = new THREE.Vector3();
const elbow = new THREE.Vector3();
const wrist = new THREE.Vector3();
const hips = new THREE.Vector3();
const knee = new THREE.Vector3();
const ankle = new THREE.Vector3();
const shoeOffset = new THREE.Vector3(0, -.025, .052);

export function poseOfficeCharacter(actor, time, standing, step = 0, gaze = 0, speaking = false) {
  const bob = Math.abs(step) * .018;
  const hipY = mix(.41, .77, standing) + bob;
  const shoulderY = mix(.81, 1.24, standing) + bob;
  actor.torso.position.y = (hipY + shoulderY) / 2;
  actor.torso.scale.y = shoulderY - hipY + .055;
  actor.collar.position.y = shoulderY - .035;
  actor.head.position.set(0, shoulderY + .19, (1 - standing) * .035);
  actor.head.rotation.set(mix(.16, .035, standing) + Math.sin(time * (speaking ? 4 : 1.45)) * (speaking ? .049 : .017),
    gaze + Math.sin(time * 1.4) * .046, speaking ? Math.sin(time * 1.9) * .026 : 0);

  for (const { side, upper, lower, hand, thigh, shin, shoe } of actor.limbs) {
    const typing = (Math.sin(time * 15 + side * 2.6) + 1) * .012 * (1 - standing);
    shoulder.set(side * .178, shoulderY, 0);
    elbow.set(side * mix(.164, .216, standing), mix(.779, 1.02, standing) + bob, mix(.102, -side * step * .19, standing));
    wrist.set(side * mix(.094, .225, standing), mix(.765 + typing, .80, standing) + bob, mix(.254, -side * step * .28, standing));
    link(upper, shoulder, elbow);
    link(lower, elbow, wrist);
    hand.position.copy(wrist);
    hand.rotation.x = .12 * (1 - standing);
    hips.set(side * .091, hipY, 0);
    knee.set(side * .10, mix(.37, .39, standing), mix(.255, .04 + side * step * .17, standing));
    ankle.set(side * .104, .06 + Math.max(0, side * step) * .081, mix(.223, side * step * .27, standing));
    link(thigh, hips, knee);
    link(shin, knee, ankle);
    shoe.position.copy(ankle).add(shoeOffset);
  }
}
