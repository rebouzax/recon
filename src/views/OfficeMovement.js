import { CatmullRomCurve3, MathUtils, Vector3 } from 'three';

const { clamp, smoothstep, lerp } = MathUtils;
const angleDelta = (a,b) => Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function turnToward(a,b,fraction) { return a + angleDelta(a,b)*fraction; }

// World-space waypoints run through the centre of the 72 cm door leaf.
export function officeRoute(points) {
  return new CatmullRomCurve3(points.map(([x,z]) => new Vector3(x,0,z)), false, 'centripetal');
}
const tangent = new Vector3();
export function sampleWalk(route, progress, entering, seatAngle, position) {
  const t = clamp((progress-.14)/.75,0,1);
  // Short acceleration ramps with constant walking speed through the doorway.
  const ramp = .12;
  const distance = (t<ramp ? t*t/(2*ramp) : t>1-ramp ?
    1-ramp-(1-t)*(1-t)/(2*ramp) : t-ramp/2)/(1-ramp);
  route.getPointAt(distance,position);
  route.getTangentAt(distance,tangent);
  const heading = Math.atan2(tangent.x,tangent.z) + (entering ? 0 : Math.PI);
  const faceDesk = Math.atan2(-8.32-position.x,.36-position.z);
  const turn = turnToward(seatAngle,heading,smoothstep(progress,.05,.23));
  return {
    heading: turnToward(turn,faceDesk,smoothstep(progress,.85,1)),
    standing: smoothstep(progress,0,.14),
    stride: Math.sin(distance*route.getLength()*Math.PI/.34)*(entering?1:-1)*
      smoothstep(t,0,ramp)*(1-smoothstep(t,1-ramp,1)),
    chairOffset: lerp(0,.43,smoothstep(progress,0,.14)),
  };
}
