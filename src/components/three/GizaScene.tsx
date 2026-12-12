"use client";

import { useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/**
 * Stylized Giza Plateau: three pyramids at true relative proportions and layout,
 * the Sphinx, wind-shaped dunes, drifting dust and a sun that moves with scroll.
 * `progress` is a ref (0 → 1) updated by the hero's scroll position.
 */

// Real dimensions in metres (base side, height) scaled by 1/10.
const PYRAMIDS = [
  { name: "Khufu", base: 23.0, height: 14.6, pos: [0, 0, 0] },
  { name: "Khafre", base: 21.5, height: 14.3, pos: [-33, 0.9, 38] }, // stands on higher bedrock
  { name: "Menkaure", base: 10.3, height: 6.5, pos: [-56, 0.2, 80] },
  // Queens' pyramids
  { name: "Q1", base: 4.6, height: 3.0, pos: [26, 0, -6] },
  { name: "Q2", base: 4.6, height: 3.0, pos: [26, 0, 0] },
  { name: "Q3", base: 4.6, height: 3.0, pos: [26, 0, 6] },
  { name: "Q4", base: 3.2, height: 2.0, pos: [-48, 0, 94] },
  { name: "Q5", base: 3.2, height: 2.0, pos: [-56, 0, 94] },
  { name: "Q6", base: 3.2, height: 2.0, pos: [-64, 0, 94] },
] as const;

const SPHINX_POS = new THREE.Vector3(18, 0, 46);

function hash(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}
function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function Terrain({ detail }: { detail: number }) {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(900, 900, detail, detail);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    const colors: number[] = [];
    const sand = new THREE.Color("#d8b98a"), shade = new THREE.Color("#b88f5e"), pale = new THREE.Color("#ead3aa");
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i);
      const dist = Math.hypot(x + 20, z - 40);
      // Flat plateau around the monuments, dunes rising beyond.
      const flat = THREE.MathUtils.smoothstep(dist, 90, 220);
      const dunes = (noise(x * 0.012, z * 0.02) * 9 + noise(x * 0.04, z * 0.05) * 2.5) * flat;
      const ripples = noise(x * 0.3, z * 0.08) * 0.12;
      const y = dunes + ripples - (dist < 70 ? 0 : 0.2);
      p.setY(i, y);
      const t = THREE.MathUtils.clamp(dunes / 10, 0, 1);
      c.copy(sand).lerp(pale, t * 0.6).lerp(shade, noise(x * 0.05, z * 0.05) * 0.35);
      colors.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }, [detail]);
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial vertexColors roughness={1} metalness={0} />
    </mesh>
  );
}

function Pyramid({ base, height, pos }: { base: number; height: number; pos: readonly number[] }) {
  const geo = useMemo(() => {
    // 4-sided cone; radius to corner = base / √2.
    const g = new THREE.ConeGeometry(base / Math.SQRT2, height, 4, 6);
    g.rotateY(Math.PI / 4);
    g.translate(0, height / 2, 0);
    // Weathered stone: subtle per-vertex jitter so faces catch light unevenly.
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i);
      if (y > 0.05 && y < height - 0.05) {
        p.setX(i, p.getX(i) + (hash(i, 1) - 0.5) * 0.12);
        p.setZ(i, p.getZ(i) + (hash(i, 2) - 0.5) * 0.12);
      }
    }
    g.computeVertexNormals();
    return g;
  }, [base, height]);
  return (
    <mesh geometry={geo} position={pos as [number, number, number]} castShadow receiveShadow>
      <meshStandardMaterial color="#e2c08c" roughness={0.9} flatShading />
    </mesh>
  );
}

/** A restrained, sculptural Sphinx built from softened volumes. */
function Sphinx() {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d8b583", roughness: 1 }), []);
  return (
    <group position={SPHINX_POS} rotation={[0, Math.PI / 2, 0]} scale={0.5}>
      <mesh position={[0, -0.3, -1]} receiveShadow>
        <boxGeometry args={[12, 0.6, 24]} />
        <meshStandardMaterial color="#c49d68" roughness={1} />
      </mesh>
      <RoundedBox args={[3.8, 2.6, 13]} position={[0, 1.3, -2.4]} radius={0.9} smoothness={3} material={mat} castShadow receiveShadow />
      <RoundedBox args={[4.2, 3.2, 3.6]} position={[0, 1.6, -7.6]} radius={1.2} smoothness={3} material={mat} castShadow receiveShadow />
      <RoundedBox args={[3.6, 3.8, 3]} position={[0, 2.6, 3.4]} radius={0.8} smoothness={3} material={mat} castShadow receiveShadow />
      <RoundedBox args={[1.15, 0.9, 5.2]} position={[-1.1, 0.45, 6.6]} radius={0.4} smoothness={3} material={mat} castShadow receiveShadow />
      <RoundedBox args={[1.15, 0.9, 5.2]} position={[1.1, 0.45, 6.6]} radius={0.4} smoothness={3} material={mat} castShadow receiveShadow />
      {/* nemes headdress and lappets */}
      <mesh position={[0, 5.3, 3.5]} castShadow material={mat}><cylinderGeometry args={[0.9, 1.8, 2.4, 4, 1]} /></mesh>
      <RoundedBox args={[0.5, 2.4, 1.2]} position={[-1.35, 4.2, 4.1]} radius={0.2} smoothness={3} material={mat} castShadow receiveShadow />
      <RoundedBox args={[0.5, 2.4, 1.2]} position={[1.35, 4.2, 4.1]} radius={0.2} smoothness={3} material={mat} castShadow receiveShadow />
      <RoundedBox args={[1.5, 2.1, 1.3]} position={[0, 4.9, 4.5]} radius={0.45} smoothness={3} material={mat} castShadow receiveShadow />
    </group>
  );
}

function Dust({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const a = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      a[i * 3] = (hash(i, 3) - 0.5) * 260;
      a[i * 3 + 1] = hash(i, 4) * 30;
      a[i * 3 + 2] = (hash(i, 5) - 0.5) * 260 + 40;
    }
    return a;
  }, [count]);
  useFrame((_, dt) => {
    if (!ref.current) return;
    ref.current.rotation.y += dt * 0.006;
    ref.current.position.x = Math.sin(performance.now() * 0.00005) * 6;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.35} color="#f3dfb8" transparent opacity={0.55} depthWrite={false} sizeAttenuation />
    </points>
  );
}

/** Gradient sky dome with a soft sun glow; colours shift from late afternoon to sunset. */
const skyVert = /* glsl */ `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
const skyFrag = /* glsl */ `
  uniform vec3 uSun; uniform vec3 uHorizon; uniform vec3 uZenith; uniform vec3 uGlow; varying vec3 vDir;
  void main(){
    float h = clamp(vDir.y, 0., 1.);
    vec3 col = mix(uHorizon, uZenith, pow(h, .55));
    float d = max(dot(normalize(vDir), normalize(uSun)), 0.);
    col += uGlow * (pow(d, 90.) * .8 + pow(d, 6.) * .22) * (1. - h * .6);
    col += vec3(1., .93, .8) * smoothstep(.99965, .99985, d);
    gl_FragColor = vec4(col, 1.);
  }`;

function SkyDome({ uniforms }: { uniforms: Record<string, { value: THREE.Vector3 | THREE.Color }> }) {
  return (
    <mesh scale={2000} renderOrder={-1}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial vertexShader={skyVert} fragmentShader={skyFrag} uniforms={uniforms} side={THREE.BackSide} depthWrite={false} fog={false} toneMapped={false} />
    </mesh>
  );
}

const PALETTE = {
  horizonA: new THREE.Color("#f0cf9c"), horizonB: new THREE.Color("#e98f4e"),
  zenithA: new THREE.Color("#a99a93"), zenithB: new THREE.Color("#3b3346"),
  glowA: new THREE.Color("#ffd9a0"), glowB: new THREE.Color("#ff9a52"),
};

// Camera path: wide aerial approach → low view across the plateau → toward the Sphinx.
const CAM = [
  { p: new THREE.Vector3(78, 20, -52), t: new THREE.Vector3(-28, 9, 48) },
  { p: new THREE.Vector3(70, 9, 18), t: new THREE.Vector3(-30, 9, 50) },
  { p: new THREE.Vector3(62, 6.5, 84), t: new THREE.Vector3(-22, 9, 34) },
];

function Rig({ progress }: { progress: RefObject<number> }) {
  const { camera, pointer, size } = useThree();
  const look = useRef(new THREE.Vector3());
  const sun = useRef(new THREE.Vector3());
  const light = useRef<THREE.DirectionalLight>(null);
  const uniforms = useMemo(() => ({
    uSun: { value: new THREE.Vector3() }, uHorizon: { value: PALETTE.horizonA.clone() },
    uZenith: { value: PALETTE.zenithA.clone() }, uGlow: { value: PALETTE.glowA.clone() },
  }), []);
  const smooth = useRef(0);

  useFrame((state, dt) => {
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current ?? 0, 3, dt);
    const s = smooth.current;
    const seg = s < 0.5 ? 0 : 1;
    const k = THREE.MathUtils.smootherstep(seg === 0 ? s / 0.5 : (s - 0.5) / 0.5, 0, 1);
    const a = CAM[seg], b = CAM[seg + 1];
    const idle = state.clock.elapsedTime;
    camera.position.lerpVectors(a.p, b.p, k);
    camera.position.x += pointer.x * 3 + Math.sin(idle * 0.1) * 1.5;
    camera.position.y += pointer.y * 1.5;
    look.current.lerpVectors(a.t, b.t, k);
    camera.lookAt(look.current);
    // Desktop: frame the monuments to the right of the headline.
    const cam = camera as THREE.PerspectiveCamera;
    const offset = size.width >= 1024 ? -9 * (1 - s * 0.6) : 0;
    if (cam.filmOffset !== offset) { cam.filmOffset = offset; cam.updateProjectionMatrix(); }

    // Sun: warm morning light descending toward a low golden sunset as you scroll.
    const elevation = THREE.MathUtils.lerp(11, 2.5, s) * (Math.PI / 180);
    // Sun in the west-south-west, behind the plateau as seen from the camera.
    const azimuth = THREE.MathUtils.lerp(-1.25, -1.55, s);
    sun.current.setFromSphericalCoords(1, Math.PI / 2 - elevation, azimuth);
    if (light.current) {
      light.current.position.copy(sun.current).multiplyScalar(200);
      light.current.intensity = THREE.MathUtils.lerp(3.2, 2.2, s);
      light.current.color.setHSL(THREE.MathUtils.lerp(0.09, 0.06, s), 0.85, THREE.MathUtils.lerp(0.74, 0.62, s));
    }
    uniforms.uSun.value.copy(sun.current);
    (uniforms.uHorizon.value as THREE.Color).lerpColors(PALETTE.horizonA, PALETTE.horizonB, s);
    (uniforms.uZenith.value as THREE.Color).lerpColors(PALETTE.zenithA, PALETTE.zenithB, s);
    (uniforms.uGlow.value as THREE.Color).lerpColors(PALETTE.glowA, PALETTE.glowB, s);
    const fog = state.scene.fog as THREE.Fog | null;
    if (fog) fog.color.lerpColors(PALETTE.horizonA, PALETTE.horizonB, s * 0.8);
  });

  return (
    <>
      <SkyDome uniforms={uniforms} />
      <hemisphereLight args={["#f6dcb2", "#6b4528", 0.9]} />
      {/* soft fill from the east so the shaded faces keep their stone colour */}
      <directionalLight position={[120, 40, -60]} intensity={0.55} color="#f2d3a8" />
      <directionalLight
        ref={light}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
        shadow-camera-far={500}
        shadow-bias={-0.0005}
      />
    </>
  );
}

export default function GizaScene({ progress, active, lowPower }: { progress: RefObject<number>; active: boolean; lowPower: boolean }) {
  return (
    <Canvas
      shadows={!lowPower}
      dpr={lowPower ? [1, 1.25] : [1, 1.75]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: 36, near: 0.5, far: 5000, position: [78, 20, -52] }}
      gl={{ antialias: !lowPower, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; }}
    >
      <fog attach="fog" args={["#e3bf8c", 160, 900]} />
      <Rig progress={progress} />
      <Terrain detail={lowPower ? 90 : 180} />
      {PYRAMIDS.map((p) => <Pyramid key={p.name} base={p.base} height={p.height} pos={p.pos} />)}
      <Sphinx />
      <Dust count={lowPower ? 250 : 700} />
    </Canvas>
  );
}
