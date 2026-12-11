'use client';

import { Environment, Lightformer } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { introTiming, reveal } from '@/lib/sequence-timing';

export type SceneInput = {
  progress: number;
  x: number;
  y: number;
  visible: boolean;
  invalidate?: () => void;
};

const sectorAngle = Math.PI / 4;
const radius = 2.04;
const pieceSpecs = [
  { metal: 'blue', distance: 0.58, depth: 0.77, twist: 0.48 },
  { metal: 'gold', distance: 0.52, depth: 0.64, twist: -0.39 },
  { metal: 'blue', distance: 0.54, depth: -0.43, twist: 0.38 },
  { metal: 'gold', distance: 0.37, depth: 0.35, twist: -0.28 },
  { metal: 'blue', distance: 0.62, depth: 0.61, twist: 0.44 },
  { metal: 'gold', distance: 0.48, depth: -0.48, twist: 0.40 },
  { metal: 'blue', distance: 0.44, depth: 0.58, twist: -0.47 },
  { metal: 'gold', distance: 0.55, depth: 0.12, twist: -0.39 },
] as const;

const nodes = [
  [0, -0.92, 0.26, 0.33],
  [-0.44, -0.32, 0.15, 0.19], [0.44, -0.32, 0.15, 0.19],
  [0, 0.12, 0.04, 0.20],
  [-0.63, 0.36, 0.10, 0.31], [0.64, 0.36, 0.10, 0.31],
  [0, 0.90, -0.04, 0.24],
  [-0.98, 1.12, -0.01, 0.30], [0.98, 1.12, -0.01, 0.30],
  [0.63, 1.59, -0.12, 0.13], [0, 1.65, -0.05, 0.22],
  [-1.43, 1.86, -0.05, 0.27], [1.43, 1.86, -0.05, 0.27],
  [-0.72, 2.01, -0.13, 0.13], [0.66, 2.28, -0.18, 0.13],
  [-1.84, 2.57, -0.12, 0.20], [1.84, 2.57, -0.12, 0.20],
  [-0.77, 2.65, -0.18, 0.13], [0.81, 3.05, -0.19, 0.13],
  [-2.24, 3.23, -0.13, 0.15], [2.29, 3.23, -0.13, 0.15],
] as const;
const entryOrder = [2, 6, 0, 4, 7, 1, 5, 3];

function sectorGeometry(inner: number, outer: number, halfAngle: number, depth: number, bevel: number) {
  const shape = new THREE.Shape();
  const intervals = 18;
  const point = (offset: number, edge: number, first = false) => {
    const angle = (offset / intervals * 2 - 1) * halfAngle;
    const x = edge * Math.cos(angle) - radius;
    const y = edge * Math.sin(angle);
    if (first) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  };
  for (let i = 0; i <= intervals; i += 1) point(i, outer, i === 0);
  for (let i = intervals; i >= 0; i -= 1) point(i, inner);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth, steps: 1, bevelEnabled: true, bevelSegments: 3,
    bevelSize: bevel, bevelThickness: bevel,
  }).translate(0, 0, -depth / 2);
}

function couplingGeometry() {
  const crossSection = new THREE.CatmullRomCurve3([
    [1.48, -0.12], [1.50, -0.21], [1.58, -0.27], [1.76, -0.29], [2.18, -0.29],
    [2.35, -0.27], [2.43, -0.21], [2.46, -0.12], [2.45, 0.03], [2.42, 0.15],
    [2.37, 0.23], [2.26, 0.285], [2.07, 0.30], [1.86, 0.272], [1.70, 0.235],
    [1.60, 0.17], [1.53, 0.094], [1.485, -0.011],
  ].map(([r, z]) => new THREE.Vector3(r, z, 0)), true);
  const profile = crossSection.getPoints(48).slice(0, -1);
  const positions: number[] = [];
  const uv: number[] = [];
  const faces: number[] = [];
  const arcSteps = 36;
  const pointsPerStrip = profile.length + 1;

  function sectionVertex(point: THREE.Vector3, fraction: number) {
    const edge = Math.min(fraction, 1 - fraction);
    const chamfer = 1 - 0.085 * (1 - THREE.MathUtils.smoothstep(edge, 0, 0.075));
    const r = 1.97 + (point.x - 1.97) * chamfer;
    const z = point.y * chamfer;
    const angle = (fraction * 2 - 1) * 0.378 + z * 0.09 + (r - 1.97) * 0.035;
    return new THREE.Vector3(r * Math.cos(angle) - radius, r * Math.sin(angle), z);
  }

  for (let arc = 0; arc <= arcSteps; arc += 1) {
    for (let index = 0; index <= profile.length; index += 1) {
      const vertex = sectionVertex(profile[index % profile.length], arc / arcSteps);
      positions.push(vertex.x, vertex.y, vertex.z);
      uv.push(arc / arcSteps, index / profile.length);
      if (arc === arcSteps || index === profile.length) continue;
      const a = arc * pointsPerStrip + index;
      const b = a + pointsPerStrip;
      faces.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const capTriangles = THREE.ShapeUtils.triangulateShape(profile.map(({ x, y }) => new THREE.Vector2(x, y)), []);
  for (const end of [0, 1]) {
    const offset = positions.length / 3;
    for (const point of profile) {
      const vertex = sectionVertex(point, end);
      positions.push(vertex.x, vertex.y, vertex.z);
      uv.push(point.x - 1.48, point.y + 0.3);
    }
    for (const [a, b, c] of capTriangles) faces.push(offset + a, offset + (end ? c : b), offset + (end ? b : c));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  return geometry;
}

function brushedRoughness() {
  const size = 96;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const phase = Math.sin(y * 2.41) * 24 + Math.sin(y * 1.37 + x * 0.1) * 15;
      const value = Math.round(206 + phase);
      const index = (y * size + x) * 4;
      pixels.set([value, value, value, 255], index);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size);
  texture.needsUpdate = true;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  return texture;
}

function createResources() {
  const brush = brushedRoughness();
  const metal = (color: string, roughness: number, metalness: number, intensity = 1, brushed = false) =>
    new THREE.MeshPhysicalMaterial({
      color, roughness, metalness, envMapIntensity: intensity,
      anisotropy: brushed ? 0.44 : 0,
      clearcoat: brushed ? 0.29 : 0.15,
      clearcoatRoughness: 0.25,
      roughnessMap: brushed ? brush : null,
    });
  return {
    brush,
    sector: couplingGeometry(),
    rim: sectorGeometry(2.14, 2.158, 0.315, 0.012, 0.008),
    insert: sectorGeometry(1.795, 1.836, 0.25, 0.008, 0.006),
    bolt: new THREE.CylinderGeometry(0.041, 0.041, 0.035, 16),
    sphere: new THREE.SphereGeometry(1, 48, 28),
    node: new THREE.SphereGeometry(1, 20, 14),
    blue: metal('#214eac', 0.36, 0.84, 1.25, true),
    gold: metal('#e6ad3f', 0.39, 0.87, 1.30, true),
    rimBlue: metal('#729cf0', 0.28, 0.79),
    rimGold: metal('#ffda81', 0.31, 0.83),
    insertMetal: metal('#163055', 0.39, 0.73),
    sphereMetal: metal('#ffbc21', 0.30, 0.78, 1.2),
    coreMetal: new THREE.MeshPhysicalMaterial({
      color: '#ffbb13', emissive: '#dc7903', emissiveIntensity: 0.16, roughness: 0.26,
      metalness: 0.78, envMapIntensity: 1.38, clearcoat: 0.27,
    }),
  };
}

function Sculpture({ inputRef, onReady }: { inputRef: RefObject<SceneInput>; onReady: () => void }) {
  const pieces = useRef<(THREE.Group | null)[]>([]);
  const ring = useRef<THREE.Group>(null);
  const constellation = useRef<THREE.InstancedMesh>(null);
  const core = useRef<THREE.Mesh>(null);
  const ready = useRef(false);
  const eased = useRef({ p: 0, x: 0, y: 0 });
  const invalidate = useThree((state) => state.invalidate);
  const temp = useMemo(() => new THREE.Object3D(), []);
  const objects = useMemo(() => createResources(), []);

  useEffect(() => {
    const signal = inputRef.current;
    signal.invalidate = invalidate;
    invalidate();
    return () => { signal.invalidate = undefined; };
  }, [inputRef, invalidate]);

  useEffect(() => () => {
    Object.values(objects).forEach((resource) => resource.dispose());
  }, [objects]);

  useFrame(({ camera }, delta) => {
    const input = inputRef.current;
    if (!input.visible || document.hidden || !ring.current || !core.current || !constellation.current) return;
    const dt = Math.min(delta, 0.052);
    const motion = eased.current;
    motion.p = !ready.current || Math.abs(input.progress - motion.p) < 0.0005
      ? input.progress : THREE.MathUtils.damp(motion.p, input.progress, 19, dt);
    motion.x = THREE.MathUtils.damp(motion.x, input.x, 7.2, dt);
    motion.y = THREE.MathUtils.damp(motion.y, input.y, 7.2, dt);
    const p = reveal(motion.p, introTiming.alignment);
    const drop = reveal(motion.p, introTiming.sphereDrop);
    const fan = reveal(motion.p, introTiming.goldFan);
    const cameraMove = reveal(motion.p, introTiming.camera);
    const separated = 1 - p;

    camera.position.setZ(16.55 - 4.03 * cameraMove);
    ring.current.rotation.set(
      0.50 - 1.68 * p - 0.10 * motion.y,
      -0.62 + 0.62 * cameraMove + 0.16 * motion.x,
      0.72 - 0.72 * cameraMove - 0.06 * motion.x,
    );
    ring.current.position.set(0.12 * motion.x, -0.12 - 0.91 * p - 0.08 * motion.y, 0);

    pieces.current.forEach((piece, index) => {
      if (!piece) return;
      const { distance, depth, twist } = pieceSpecs[index];
      const start = introTiming.pieceStart + entryOrder[index] * introTiming.pieceStagger;
      const arrival = reveal(motion.p, [start, start + introTiming.pieceDuration]);
      const initialSpin = (1 - arrival) * (index % 2 ? -0.76 : 0.90);
      const angle = index * sectorAngle + initialSpin - 0.38 * separated;
      const pull = Math.cos(angle) * motion.x - Math.sin(angle) * motion.y;
      const edge = radius + separated * (distance + (1 - arrival) * 0.91 + 0.15 * pull);
      piece.visible = arrival > 0;
      piece.scale.setScalar(Math.max(0.001, arrival));
      piece.position.set(Math.cos(angle) * edge, Math.sin(angle) * edge, separated * (depth + 0.32 * Math.max(0, pull)) - (1 - arrival) * 1.2);
      piece.rotation.set(separated * twist * 0.62 + initialSpin * 0.8, separated * twist, angle + separated * twist * 0.18);
    });

    core.current.position.set(0.06 * motion.x, -0.19 - 2.29 * drop, 0.8 - 0.75 * drop);
    const sphere = reveal(motion.p, introTiming.sphere);
    core.current.visible = sphere > 0;
    core.current.scale.setScalar(sphere * (0.46 + 0.50 * drop));
    nodes.forEach(([x, y, z, size], index) => {
      const wave = Math.sin(index * 1.75) * (1 - fan);
      temp.position.set(x * (0.42 + 0.58 * fan) + wave * 0.52 + motion.x * y * 0.04,
        -0.55 + (y + 0.55) * (0.39 + 0.61 * fan), z + wave * 0.54);
      const start = 0.47 + index * 0.014;
      temp.scale.setScalar(size * reveal(motion.p, [start, start + 0.124]));
      temp.updateMatrix();
      constellation.current?.setMatrixAt(index, temp.matrix);
    });
    constellation.current.instanceMatrix.needsUpdate = true;

    if (!ready.current) {
      ready.current = true;
      onReady();
    }
    if (
      Math.abs(input.progress - motion.p) > 0.0005 ||
      Math.abs(input.x - motion.x) > 0.001 || Math.abs(input.y - motion.y) > 0.001
    ) invalidate();
  });

  return (
    <>
      <ambientLight intensity={0.53} />
      <directionalLight position={[-4, 6, 5]} color="#fff0d8" intensity={2.3} />
      <directionalLight position={[5, 2, -3]} color="#5182ff" intensity={2.25} />
      <pointLight position={[-5, -3, 2]} color="#ebc769" intensity={20} distance={11} decay={1.6} />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" position={[-3, 4, 5]} target={[0, 0, 0]} scale={[7, 4.8, 1]} intensity={4.2} color="#fff3d6" />
        <Lightformer form="rect" position={[-4, 0, -2]} target={[0, 0, 0]} scale={[4, 7, 1]} intensity={4.0} color="#86afff" />
        <Lightformer form="rect" position={[3, 1, 3]} target={[0, 0, 0]} scale={[2.8, 7.5, 1]} intensity={2.8} color="#a5c3ff" />
        <Lightformer form="rect" position={[1, -4, 1]} target={[0, 0, 0]} scale={[6, 3.1, 1]} intensity={1.34} color="#d4b579" />
        <Lightformer form="rect" position={[1, 4, -5]} target={[0, 0, 0]} scale={[6, 2, 1]} intensity={1.8} color="#c9dcff" />
      </Environment>
      <group ref={ring} dispose={null}>
        {pieceSpecs.map(({ metal }, index) => (
          <group key={index} ref={(piece) => { pieces.current[index] = piece; }}>
            <mesh geometry={objects.sector} material={objects[metal]} />
            <mesh geometry={objects.rim} material={metal === 'blue' ? objects.rimBlue : objects.rimGold} position-z={0.304} />
            <mesh geometry={objects.insert} material={objects.insertMetal} position-z={0.281} />
            {[-0.52, 0.52].map((y) => <mesh key={y} geometry={objects.bolt} material={metal === 'blue' ? objects.rimBlue : objects.rimGold}
              rotation-x={Math.PI / 2} position={[-0.04, y, 0.293]} />)}
          </group>
        ))}
      </group>
      <mesh ref={core} geometry={objects.sphere} material={objects.coreMetal} dispose={null} />
      <instancedMesh ref={constellation} args={[objects.node, objects.sphereMetal, nodes.length]} frustumCulled={false} dispose={null} />
    </>
  );
}

export default function AssemblyScene({ inputRef, onReady, onLost }: {
  inputRef: RefObject<SceneInput>; onReady: () => void; onLost: () => void;
}) {
  const surface = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = surface.current?.querySelector('canvas');
    if (!canvas) return;
    function lost(event: Event) {
      event.preventDefault();
      onLost();
    }
    canvas.addEventListener('webglcontextlost', lost, { once: true });
    return () => canvas.removeEventListener('webglcontextlost', lost);
  }, [onLost]);

  const handheld = navigator.maxTouchPoints > 0 && window.matchMedia('(pointer: coarse)').matches;
  return (
    <div className="assembly-canvas" ref={surface}>
      <Canvas camera={{ fov: 35, position: [0, 0, 10.85], near: 0.1, far: 40 }}
        dpr={[0.85, handheld || navigator.hardwareConcurrency <= 4 ? 1.15 : 1.55]}
        resize={{ scroll: false }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop="demand">
        <Sculpture inputRef={inputRef} onReady={onReady} />
      </Canvas>
    </div>
  );
}
