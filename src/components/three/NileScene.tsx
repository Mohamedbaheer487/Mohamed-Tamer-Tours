"use client";

import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Sunset on the Nile: a shader river, a felucca under a lateen sail, and city lights on the far bank. */

const waterVert = /* glsl */ `
  varying vec2 vUv; varying vec3 vPos;
  void main() { vUv = uv; vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
`;
const waterFrag = /* glsl */ `
  uniform float uTime; varying vec2 vUv; varying vec3 vPos;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  void main(){
    float depth = smoothstep(-60., 30., vPos.y);
    vec3 deep = vec3(.10,.10,.13), warm = vec3(.86,.52,.27);
    float w = n(vec2(vPos.x*.18 + uTime*.15, vPos.y*1.4 - uTime*.4)) * n(vec2(vPos.x*.05, vPos.y*.6 + uTime*.1));
    // Sun glitter path down the centre of the frame
    float path = exp(-pow(vPos.x*.045, 2.)) * depth;
    vec3 col = mix(deep, vec3(.35,.24,.22), depth);
    col += warm * path * (0.25 + w * 1.6);
    col += vec3(.9,.6,.35) * pow(w, 6.) * path * 2.5;
    gl_FragColor = vec4(col, 1.);
  }
`;

const skyFrag = /* glsl */ `
  varying vec2 vUv;
  void main(){
    vec3 top = vec3(.16,.13,.17), mid = vec3(.72,.38,.24), low = vec3(.98,.74,.45);
    vec3 col = mix(low, mid, smoothstep(0., .35, vUv.y));
    col = mix(col, top, smoothstep(.3, 1., vUv.y));
    float sun = smoothstep(.06, .0, distance(vUv * vec2(2.2,1.), vec2(1.1,.12)));
    col += vec3(1.,.85,.6) * sun;
    gl_FragColor = vec4(col, 1.);
  }
`;

function Water() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((_, dt) => { if (mat.current) mat.current.uniforms.uTime.value += dt; });
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20]}>
      <planeGeometry args={[240, 120, 1, 1]} />
      <shaderMaterial ref={mat} vertexShader={waterVert} fragmentShader={waterFrag} uniforms={uniforms} />
    </mesh>
  );
}

function Sky() {
  return (
    <mesh position={[0, 22, -80]}>
      <planeGeometry args={[320, 60]} />
      <shaderMaterial vertexShader={`varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);} `} fragmentShader={skyFrag} depthWrite={false} />
    </mesh>
  );
}

function Skyline() {
  const { boxes, lights } = useMemo(() => {
    const b: { x: number; w: number; h: number }[] = [];
    const l: number[] = [];
    let x = -150;
    let i = 0;
    while (x < 150) {
      const w = 2 + ((i * 7) % 5);
      const h = 2 + Math.abs(Math.sin(i * 1.7)) * 9 + (i % 9 === 0 ? 8 : 0);
      b.push({ x, w, h });
      for (let k = 0; k < 3; k++) l.push(x + Math.sin(i + k) * w * 0.3, 0.6 + ((i + k * 3) % 7) / 7 * h * 0.8, -55);
      x += w + 0.4; i++;
    }
    return { boxes: b, lights: new Float32Array(l) };
  }, []);
  return (
    <group position={[0, 0, -56]}>
      {boxes.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2, 0]}><boxGeometry args={[b.w, b.h, 1]} /><meshBasicMaterial color="#2a1f1f" /></mesh>
      ))}
      <points position={[0, 0, 56.6]}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[lights, 3]} /></bufferGeometry>
        <pointsMaterial size={0.35} color="#ffcf8a" transparent opacity={0.85} />
      </points>
    </group>
  );
}

function Felucca() {
  const ref = useRef<THREE.Group>(null);
  const sail = useMemo(() => {
    // Lateen sail: a tall triangle hung from a long, angled yard.
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(7.5, 11.5); s.quadraticCurveTo(5.2, 4.6, 0.2, 0.1);
    return new THREE.ShapeGeometry(s, 16);
  }, []);
  const hull = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-4.2, 0.9); s.quadraticCurveTo(-3.2, -0.6, 0, -0.7); s.quadraticCurveTo(3.4, -0.6, 4.6, 1.1); s.lineTo(-4.2, 0.9);
    return new THREE.ExtrudeGeometry(s, { depth: 1.8, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.2, bevelSegments: 2 });
  }, []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (!ref.current) return;
    ref.current.position.y = Math.sin(t * 0.9) * 0.12;
    ref.current.rotation.z = Math.sin(t * 0.7) * 0.025;
    ref.current.position.x = -6 + Math.sin(t * 0.05) * 3;
  });
  return (
    <group ref={ref} position={[-6, 0, -6]} rotation={[0, 0.35, 0]}>
      <mesh geometry={hull} position={[0, 0, -0.9]}><meshStandardMaterial color="#3a2417" roughness={0.8} /></mesh>
      <mesh position={[0.4, 4, 0]}><cylinderGeometry args={[0.07, 0.1, 7.2, 6]} /><meshStandardMaterial color="#2b1a10" /></mesh>
      <mesh position={[-3.2, 0.8, 0.05]} rotation={[0, 0, 0.05]} geometry={sail}>
        <meshStandardMaterial color="#f2e6cf" emissive="#e3a35f" emissiveIntensity={0.35} side={THREE.DoubleSide} roughness={0.9} />
      </mesh>
      {/* lantern */}
      <pointLight position={[1.5, 1.6, 0.8]} color="#ffb766" intensity={6} distance={9} />
      <mesh position={[1.5, 1.6, 0.8]}><sphereGeometry args={[0.12, 8, 8]} /><meshBasicMaterial color="#ffd49a" /></mesh>
    </group>
  );
}

export default function NileScene({ active }: { active: boolean }) {
  return (
    <Canvas dpr={[1, 1.5]} frameloop={active ? "always" : "never"} camera={{ fov: 40, position: [0, 4.2, 16] }} gl={{ antialias: true, alpha: false }}>
      <color attach="background" args={["#1d1618"]} />
      <fog attach="fog" args={["#5a3a2e", 40, 110]} />
      <ambientLight intensity={0.35} color="#ffcfa0" />
      <directionalLight position={[0, 6, -40]} intensity={2.2} color="#ffb27a" />
      <Sky />
      <Skyline />
      <Water />
      <Felucca />
    </Canvas>
  );
}
