import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { VillageFallback2D } from './VillageFallback2D.tsx';

export interface VillageSceneProps {
  scrollProgressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
  nightPreviewValue: number;
}

// Probe WebGL availability and software renderer (SwiftShader/llvmpipe) safely
function probeWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') return { supported: false, isSoftwareGl: true };
  try {
    const canvas = document.createElement('canvas');
    const gl = (canvas.getContext('webgl2') || canvas.getContext('webgl')) as
      | WebGLRenderingContext
      | null;
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

// Reusable scratch math objects (zero GC in render loop)
const _camTargetPos = new THREE.Vector3();
const _lookAtTarget = new THREE.Vector3();
const _dayBg = new THREE.Color('#dfeefa');
const _duskBg = new THREE.Color('#273558');
const _nightBg = new THREE.Color('#071226');
const _curBg = new THREE.Color();
const _sunDay = new THREE.Color('#fff3dc');
const _sunNight = new THREE.Color('#7dd3fc');
const _curSun = new THREE.Color();

const ORBIT_NODES = [
  { id: 'aadhaar', label: 'Aadhaar', angle: 0.2, radius: 5.2, height: 2.9, color: '#f97316' },
  { id: 'upi', label: 'UPI / BHIM', angle: 1.25, radius: 5.5, height: 2.4, color: '#22c55e' },
  { id: 'digilocker', label: 'DigiLocker', angle: 2.3, radius: 5.1, height: 3.1, color: '#38bdf8' },
  { id: 'pmkisan', label: 'PM-KISAN', angle: 3.35, radius: 5.4, height: 2.5, color: '#eab308' },
  { id: 'ecert', label: 'e-Cert', angle: 4.4, radius: 5.0, height: 3.0, color: '#14b8a6' },
  { id: 'mobile', label: 'Mobile Seva', angle: 5.45, radius: 5.3, height: 2.6, color: '#fb7185' },
];

const StudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    return () => {
      scene.environment = null;
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
};

const NodeLabelSprite: React.FC<{ label: string; accentColor: string }> = ({
  label,
  accentColor,
}) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const x = 10;
      const y = 10;
      const w = canvas.width - 20;
      const h = canvas.height - 20;
      const r = 14;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();

      ctx.fillStyle = 'rgba(12, 27, 51, 0.92)';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = accentColor;
      ctx.stroke();

      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, canvas.width / 2, canvas.height / 2 + 1);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [label, accentColor]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={[0, 0.72, 0]} scale={[2.1, 0.6, 1]}>
      <spriteMaterial map={texture} transparent depthWrite={false} />
    </sprite>
  );
};

const VillageWorld: React.FC<{
  scrollProgressRef: React.MutableRefObject<number>;
  mouseRef: React.MutableRefObject<{ x: number; y: number }>;
}> = ({ scrollProgressRef, mouseRef }) => {
  const { scene, camera } = useThree();
  const turbineRef = useRef<THREE.Group>(null);
  const islandGroupRef = useRef<THREE.Group>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const glowLightRef = useRef<THREE.PointLight>(null);
  const firefliesRef = useRef<THREE.Points>(null);

  // Shared emissive materials updated smoothly during scroll day->night transition
  const windowMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#fef08a',
        emissive: '#f59e0b',
        emissiveIntensity: 0.25,
        roughness: 0.2,
        metalness: 0.1,
      }),
    []
  );

  const networkLineMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#0ea5e9',
        emissiveIntensity: 0.4,
        roughness: 0.15,
        metalness: 0.4,
        transparent: true,
        opacity: 0.72,
      }),
    []
  );

  useEffect(() => {
    return () => {
      windowMat.dispose();
      networkLineMat.dispose();
    };
  }, [windowMat, networkLineMat]);

  // Procedural winding village road geometry
  const roadGeometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-3.3, 0.08, 2.3),
      new THREE.Vector3(-1.4, 0.08, 1.35),
      new THREE.Vector3(0.15, 0.08, 1.15),
      new THREE.Vector3(1.85, 0.08, 0.35),
      new THREE.Vector3(3.1, 0.08, -1.6),
    ]);
    return new THREE.TubeGeometry(curve, 36, 0.22, 8, false);
  }, []);

  // Fiber-optic network arcs from Panchayat center (0, 1.5, -0.3) to orbiting digital nodes
  const arcGeometries = useMemo(() => {
    return ORBIT_NODES.map((node) => {
      const endX = Math.cos(node.angle) * node.radius;
      const endZ = Math.sin(node.angle) * node.radius;
      const midX = endX * 0.5;
      const midZ = endZ * 0.5;
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(0, 1.45, -0.2),
        new THREE.Vector3(midX, node.height + 0.9, midZ),
        new THREE.Vector3(endX, node.height, endZ)
      );
      return new THREE.TubeGeometry(curve, 24, 0.025, 6, false);
    });
  }, []);

  // Firefly / data-stream particles
  const fireflyGeo = useMemo(() => {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 1.6 + Math.random() * 5.2;
      const theta = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = 0.6 + Math.random() * 4.0;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return g;
  }, []);

  useEffect(() => {
    return () => {
      roadGeometry.dispose();
      arcGeometries.forEach((g) => g.dispose());
      fireflyGeo.dispose();
    };
  }, [roadGeometry, arcGeometries, fireflyGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const progress = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Day -> Dusk -> Digital Night sky & fog blend
    if (progress < 0.5) {
      _curBg.copy(_dayBg).lerp(_duskBg, progress * 2);
    } else {
      _curBg.copy(_duskBg).lerp(_nightBg, (progress - 0.5) * 2);
    }
    scene.background = _curBg;
    if (scene.fog instanceof THREE.FogExp2) {
      scene.fog.color.copy(_curBg);
    }

    // Lighting & village night illumination
    if (keyLightRef.current) {
      _curSun.copy(_sunDay).lerp(_sunNight, progress);
      keyLightRef.current.color.copy(_curSun);
      keyLightRef.current.intensity = THREE.MathUtils.lerp(2.1, 0.75, progress);
      keyLightRef.current.position.set(
        THREE.MathUtils.lerp(8, -6, progress),
        THREE.MathUtils.lerp(10, 6, progress),
        6
      );
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = THREE.MathUtils.lerp(0.95, 0.35, progress);
    }
    if (glowLightRef.current) {
      glowLightRef.current.intensity = THREE.MathUtils.lerp(0.25, 3.2, progress);
    }

    windowMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 2.2, progress);
    networkLineMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.1, progress);
    networkLineMat.opacity = THREE.MathUtils.lerp(0.45, 0.92, progress);

    // Wind turbine spin & gentle island float
    if (turbineRef.current) {
      turbineRef.current.rotation.z -= dt * 1.45;
    }
    if (islandGroupRef.current) {
      islandGroupRef.current.position.y = Math.sin(t * 0.65) * 0.12;
      islandGroupRef.current.rotation.y = THREE.MathUtils.damp(
        islandGroupRef.current.rotation.y,
        progress * 1.15 + mouseRef.current.x * 0.22,
        4,
        dt
      );
    }

    if (firefliesRef.current) {
      firefliesRef.current.rotation.y += dt * 0.08;
      firefliesRef.current.position.y = Math.sin(t * 0.9) * 0.14;
    }

    // Scripted camera choreography along scroll path + subtle mouse parallax
    const camAngle = progress * Math.PI * 0.65;
    const radius = THREE.MathUtils.lerp(11.6, 8.8, Math.sin(progress * Math.PI));
    const camY = THREE.MathUtils.lerp(5.4, 3.8, progress) + mouseRef.current.y * 0.55;
    _camTargetPos.set(
      Math.sin(camAngle) * radius + mouseRef.current.x * 0.85,
      camY,
      Math.cos(camAngle) * radius
    );
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.5, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.5, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.5, dt);

    _lookAtTarget.set(0, THREE.MathUtils.lerp(0.9, 1.35, progress), 0);
    camera.lookAt(_lookAtTarget);
  });

  const treeCoords: Array<[number, number, number]> = [
    [-3.2, 0.0, -1.6],
    [-2.5, 0.0, -2.5],
    [-3.7, 0.0, 0.5],
    [2.8, 0.0, 2.2],
    [3.6, 0.0, 0.6],
    [1.6, 0.0, -2.9],
    [-0.9, 0.0, -3.2],
  ];

  const hutSpecs: Array<{ pos: [number, number, number]; rot: number; roof: string }> = [
    { pos: [-2.35, 0.0, 0.55], rot: 0.45, roof: '#b45309' },
    { pos: [-1.45, 0.0, -1.55], rot: -0.35, roof: '#c2410c' },
    { pos: [1.9, 0.0, 1.45], rot: -0.7, roof: '#9a3412' },
    { pos: [0.95, 0.0, -2.1], rot: 0.25, roof: '#b45309' },
  ];

  return (
    <>
      <fogExp2 attach="fog" args={['#dfeefa', 0.032]} />
      <StudioEnvironment />

      {/* Balanced 3-point warm/cool lighting rig */}
      <hemisphereLight ref={hemiLightRef} args={['#bae6fd', '#3f6212', 0.9]} />
      <directionalLight
        ref={keyLightRef}
        position={[8, 10, 6]}
        intensity={2.0}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-6, 4, -6]} intensity={0.55} color="#38bdf8" />
      <pointLight ref={glowLightRef} position={[0, 2.2, 0]} color="#38bdf8" intensity={0.4} distance={14} />

      <group ref={islandGroupRef}>
        {/* Floating Island Terrain (multi-part terraced plateau + cliff base) */}
        <mesh position={[0, -1.15, 0]} receiveShadow>
          <coneGeometry args={[4.8, 2.3, 9]} />
          <meshStandardMaterial color="#6b4f3b" roughness={0.92} metalness={0.04} flatShading />
        </mesh>
        <mesh position={[0, -0.18, 0]} receiveShadow>
          <cylinderGeometry args={[4.85, 4.5, 0.38, 18]} />
          <meshStandardMaterial color="#2e7d32" roughness={0.85} metalness={0.02} />
        </mesh>

        {/* Terraced paddy field plots (offset Y >= 0.02 to prevent Z-fighting) */}
        <mesh position={[-2.2, 0.04, 2.1]} rotation={[-Math.PI / 2, 0, 0.25]} receiveShadow>
          <planeGeometry args={[1.9, 1.25]} />
          <meshStandardMaterial color="#4caf50" roughness={0.88} />
        </mesh>
        <mesh position={[2.65, 0.04, -1.9]} rotation={[-Math.PI / 2, 0, -0.3]} receiveShadow>
          <planeGeometry args={[1.7, 1.3]} />
          <meshStandardMaterial color="#65a30d" roughness={0.88} />
        </mesh>

        {/* Winding village road */}
        <mesh geometry={roadGeometry} scale={[1, 0.28, 1]} receiveShadow>
          <meshStandardMaterial color="#d4b483" roughness={0.95} />
        </mesh>

        {/* Hero Structure: Gram Panchayat Bhavan (8-part composite group) */}
        <group position={[0, 0.02, -0.25]}>
          {/* Plinth */}
          <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.1, 0.2, 1.6]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
          </mesh>
          {/* Main hall */}
          <mesh position={[0, 0.65, -0.05]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.9, 1.25]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.72} />
          </mesh>
          {/* Pitched civic roof */}
          <mesh position={[0, 1.32, -0.05]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.45, 0.55, 4]} />
            <meshStandardMaterial color="#d95b07" roughness={0.55} metalness={0.12} />
          </mesh>
          {/* Veranda pillars */}
          {[-0.75, -0.25, 0.25, 0.75].map((px) => (
            <mesh key={px} position={[px, 0.62, 0.68]} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 0.85, 8]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
            </mesh>
          ))}
          {/* Door */}
          <mesh position={[0, 0.5, 0.59]}>
            <boxGeometry args={[0.38, 0.6, 0.04]} />
            <meshStandardMaterial color="#0f766e" roughness={0.45} metalness={0.2} />
          </mesh>
          {/* Glowing Panchayat windows */}
          <mesh position={[-0.56, 0.68, 0.59]} material={windowMat}>
            <boxGeometry args={[0.28, 0.24, 0.04]} />
          </mesh>
          <mesh position={[0.56, 0.68, 0.59]} material={windowMat}>
            <boxGeometry args={[0.28, 0.24, 0.04]} />
          </mesh>
          {/* Digital communications antenna spire */}
          <mesh position={[0, 1.72, -0.05]}>
            <cylinderGeometry args={[0.02, 0.04, 0.55, 8]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
          <mesh position={[0, 2.02, -0.05]} material={networkLineMat}>
            <sphereGeometry args={[0.08, 12, 12]} />
          </mesh>
        </group>

        {/* Composite Village Huts (5 parts each) */}
        {hutSpecs.map((hut, i) => (
          <group key={i} position={hut.pos} rotation={[0, hut.rot, 0]}>
            <mesh position={[0, 0.06, 0]} receiveShadow>
              <cylinderGeometry args={[0.72, 0.78, 0.12, 10]} />
              <meshStandardMaterial color="#a8a29e" roughness={0.92} />
            </mesh>
            <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.58, 0.6, 0.62, 10]} />
              <meshStandardMaterial color="#f5e6d3" roughness={0.88} />
            </mesh>
            <mesh position={[0, 0.96, 0]} castShadow>
              <coneGeometry args={[0.78, 0.55, 10]} />
              <meshStandardMaterial color={hut.roof} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.34, 0.57]}>
              <boxGeometry args={[0.22, 0.42, 0.04]} />
              <meshStandardMaterial color="#78350f" roughness={0.75} />
            </mesh>
            <mesh position={[0.38, 0.45, 0.42]} rotation={[0, 0.65, 0]} material={windowMat}>
              <boxGeometry args={[0.16, 0.16, 0.04]} />
            </mesh>
          </group>
        ))}

        {/* Renewable Energy: Wind Turbine + Solar Array */}
        <group position={[2.85, 0.02, -0.35]}>
          <mesh position={[0, 1.35, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.12, 2.7, 10]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.35} metalness={0.5} />
          </mesh>
          <mesh position={[0, 2.72, 0.06]}>
            <boxGeometry args={[0.18, 0.16, 0.28]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.6} />
          </mesh>
          <group ref={turbineRef} position={[0, 2.72, 0.22]}>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((rot, idx) => (
              <group key={idx} rotation={[0, 0, rot]}>
                <mesh position={[0, 0.55, 0]} castShadow>
                  <boxGeometry args={[0.09, 1.1, 0.03]} />
                  <meshStandardMaterial color="#ffffff" roughness={0.25} metalness={0.3} />
                </mesh>
              </group>
            ))}
          </group>
        </group>

        {/* Solar Panels */}
        {[0, 0.72].map((offset, idx) => (
          <group key={idx} position={[1.95 + offset, 0.02, -0.95]} rotation={[0, -0.3, 0]}>
            <mesh position={[0, 0.24, 0]}>
              <cylinderGeometry args={[0.03, 0.04, 0.48, 8]} />
              <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.48, 0]} rotation={[0.48, 0, 0]} castShadow>
              <boxGeometry args={[0.6, 0.04, 0.42]} />
              <meshStandardMaterial color="#1d4ed8" metalness={0.75} roughness={0.18} />
            </mesh>
          </group>
        ))}

        {/* Low-poly multi-tier Trees */}
        {treeCoords.map(([x, y, z], idx) => {
          const s = 0.85 + (idx % 3) * 0.16;
          return (
            <group key={idx} position={[x, y + 0.02, z]} scale={s}>
              <mesh position={[0, 0.28, 0]} castShadow>
                <cylinderGeometry args={[0.07, 0.11, 0.56, 7]} />
                <meshStandardMaterial color="#6d4c41" roughness={0.95} />
              </mesh>
              <mesh position={[0, 0.76, 0]} castShadow>
                <coneGeometry args={[0.42, 0.72, 7]} />
                <meshStandardMaterial color={idx % 2 === 0 ? '#15803d' : '#166534'} roughness={0.82} />
              </mesh>
              <mesh position={[0, 1.15, 0]} castShadow>
                <coneGeometry args={[0.3, 0.55, 7]} />
                <meshStandardMaterial color="#22c55e" roughness={0.78} />
              </mesh>
            </group>
          );
        })}

        {/* Glowing Digital Network Arcs */}
        {arcGeometries.map((geo, idx) => (
          <mesh key={idx} geometry={geo} material={networkLineMat} />
        ))}

        {/* Orbiting Digital Governance Service Nodes */}
        {ORBIT_NODES.map((node) => {
          const x = Math.cos(node.angle) * node.radius;
          const z = Math.sin(node.angle) * node.radius;
          return (
            <Float key={node.id} speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
              <group position={[x, node.height, z]}>
                <mesh castShadow>
                  <octahedronGeometry args={[0.34, 0]} />
                  <meshStandardMaterial
                    color={node.color}
                    emissive={node.color}
                    emissiveIntensity={0.45}
                    roughness={0.22}
                    metalness={0.55}
                  />
                </mesh>
                <NodeLabelSprite label={node.label} accentColor={node.color} />
              </group>
            </Float>
          );
        })}

        {/* Firefly / Data-Stream Particles */}
        <points ref={firefliesRef} geometry={fireflyGeo}>
          <pointsMaterial color="#7dd3fc" size={0.09} transparent opacity={0.82} sizeAttenuation />
        </points>
      </group>
    </>
  );
};

export const VillageScene3D: React.FC<VillageSceneProps> = ({
  scrollProgressRef,
  reducedMotion,
  nightPreviewValue,
}) => {
  const [{ supported, isSoftwareGl }] = useState(() => probeWebGL());
  const [contextLost, setContextLost] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { threshold: 0.05 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  if (!supported || reducedMotion || contextLost) {
    return <VillageFallback2D nightProgress={nightPreviewValue} />;
  }

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        mouseRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        mouseRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * -2;
      }}
    >
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 1.5]}
        frameloop={tabVisible && inView ? 'always' : 'never'}
        camera={{ position: [0, 5.4, 11.6], fov: 42, near: 0.1, far: 100 }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
        onCreated={({ gl }) => {
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.domElement.addEventListener('webglcontextlost', (ev) => {
            ev.preventDefault();
            setContextLost(true);
          });
        }}
      >
        <VillageWorld scrollProgressRef={scrollProgressRef} mouseRef={mouseRef} />
      </Canvas>
    </div>
  );
};
