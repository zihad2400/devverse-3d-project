'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Camera path: [monitor intro] -> monitor -> bookshelf -> phone -> project wall
const POS = [[0, 2.4, 8.5], [0.1, 1.6, 0.9], [-1.7, 1.65, 0.4], [1.4, 1.5, 0.0], [1.0, 1.7, 0.5]];
const LOOK = [[0, 1.3, -2], [0, 1.35, -2.1], [-3.6, 1.5, -2.7], [1.1, 0.9, -1.6], [4.9, 1.55, 0.5]];

const COLORS = { navy: '#0B1B3A', blue: '#1E90FF', gold: '#F5B301', black: '#05080F' };
const BOOK_COLORS = ['#1E90FF', '#F5B301', '#2a4a8a', '#c98f00', '#3b6fd1', '#8a6a10', '#4aa3ff'];

function CameraRig({ progressRef, reduced }) {
  const { camera, size } = useThree();
  const state = useRef(0);
  const { posCurve, lookCurve, p, l } = useMemo(() => ({
    posCurve: new THREE.CatmullRomCurve3(POS.map((v) => new THREE.Vector3(...v))),
    lookCurve: new THREE.CatmullRomCurve3(LOOK.map((v) => new THREE.Vector3(...v))),
    p: new THREE.Vector3(),
    l: new THREE.Vector3(),
  }), []);

  useFrame((_, dt) => {
    const target = reduced ? 0 : progressRef.current;
    state.current = reduced ? target : state.current + (target - state.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 5));
    const t = THREE.MathUtils.clamp(state.current, 0, 1);
    posCurve.getPoint(t, p);
    lookCurve.getPoint(t, l);
    // portrait screens: pull the camera back a little so more of the scene fits
    const aspect = size.width / size.height;
    const k = aspect < 1 ? Math.min(1.7, 1 + (1 / aspect - 1) * 0.3) : 1;
    camera.position.set(l.x + (p.x - l.x) * k, p.y, l.z + (p.z - l.z) * k);
    camera.lookAt(l);
  });
  return null;
}

function makeScreenTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 300;
  const g = c.getContext('2d');
  g.fillStyle = '#071226'; g.fillRect(0, 0, 512, 300);
  g.fillStyle = '#0B1B3A'; g.fillRect(0, 0, 512, 28);
  ['#ff6b6b', '#F5B301', '#2fd08a'].forEach((col, i) => { g.fillStyle = col; g.beginPath(); g.arc(18 + i * 18, 14, 5, 0, 7); g.fill(); });
  const cols = ['#1E90FF', '#F5B301', '#7fc4ff', '#e8eefc', '#2fd08a'];
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 14; i++) {
    const indent = Math.floor(rnd() * 3) * 22;
    let x = 24 + indent;
    for (let j = 0; j < 1 + Math.floor(rnd() * 3); j++) {
      const w = 40 + Math.floor(rnd() * 110);
      g.fillStyle = cols[Math.floor(rnd() * cols.length)];
      g.fillRect(x, 46 + i * 17, w, 7);
      x += w + 10;
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFrameTexture(title, index) {
  const c = document.createElement('canvas');
  c.width = 384; c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 384, 256);
  grad.addColorStop(0, '#0B1B3A'); grad.addColorStop(1, index % 2 ? '#14418a' : '#1c2f66');
  g.fillStyle = grad; g.fillRect(0, 0, 384, 256);
  g.fillStyle = '#F5B301'; g.font = 'bold 54px system-ui, sans-serif'; g.fillText(String(index + 1).padStart(2, '0'), 24, 76);
  g.fillStyle = '#e8eefc'; g.font = 'bold 30px system-ui, "Noto Sans Bengali", sans-serif';
  // simple word wrap, max 3 lines
  const words = title.split(' '); let line = ''; let y = 130; let lines = 0;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (g.measureText(test).width > 340 && line) { g.fillText(line, 24, y); line = w; y += 38; lines++; if (lines >= 2) break; } else line = test;
  }
  if (lines < 3) g.fillText(line, 24, y);
  g.fillStyle = '#1E90FF'; g.fillRect(24, 226, 90, 5);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function useHover(label, onHover, reduced) {
  const [hovered, setHovered] = useState(false);
  const handlers = {
    onPointerOver: (e) => { e.stopPropagation(); setHovered(true); onHover(label); document.body.style.cursor = 'pointer'; },
    onPointerOut: () => { setHovered(false); onHover(null); document.body.style.cursor = ''; },
  };
  useEffect(() => () => { document.body.style.cursor = ''; }, []);
  return [hovered, handlers];
}

function Monitor({ onNavigate, onHover, reduced }) {
  const tex = useMemo(makeScreenTexture, []);
  useEffect(() => () => tex.dispose(), [tex]);
  const [hovered, h] = useHover('মনিটর: প্রজেক্ট দেখুন', onHover, reduced);
  return (
    <group position={[0, 1.3, -2.25]} scale={hovered ? 1.04 : 1} {...h} onClick={(e) => { e.stopPropagation(); onNavigate('/projects'); }}>
      <mesh><boxGeometry args={[1.9, 1.1, 0.08]} /><meshStandardMaterial color="#0a0f1c" roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[1.75, 0.96]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={hovered ? 1.1 : 0.7} />
      </mesh>
      <mesh position={[0, -0.7, -0.05]}><boxGeometry args={[0.12, 0.3, 0.1]} /><meshStandardMaterial color="#10182b" /></mesh>
      <mesh position={[0, -0.84, 0]}><boxGeometry args={[0.6, 0.04, 0.35]} /><meshStandardMaterial color="#10182b" /></mesh>
    </group>
  );
}

function Bookshelf({ onNavigate, onHover }) {
  const [hovered, h] = useHover('বইয়ের তাক: ব্লগ পড়ুন', onHover);
  const mats = useMemo(() => BOOK_COLORS.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 })), []);
  const geo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  useEffect(() => () => { mats.forEach((m) => m.dispose()); geo.dispose(); }, [mats, geo]);
  const books = useMemo(() => {
    const out = []; let seed = 3;
    const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let shelf = 0; shelf < 4; shelf++) {
      let x = -0.62;
      while (x < 0.6) {
        const w = 0.07 + rnd() * 0.07; const hgt = 0.34 + rnd() * 0.16;
        out.push({ x: x + w / 2, y: shelf * 0.6 + 0.07 + hgt / 2, w, h: hgt, m: Math.floor(rnd() * BOOK_COLORS.length) });
        x += w + 0.01;
      }
    }
    return out;
  }, []);
  return (
    <group position={[-3.6, 0, -2.6]} scale={hovered ? 1.03 : 1} {...h} onClick={(e) => { e.stopPropagation(); onNavigate('/blog'); }}>
      <mesh position={[0, 1.2, -0.1]}><boxGeometry args={[1.45, 2.5, 0.06]} /><meshStandardMaterial color="#1a2748" /></mesh>
      <mesh position={[-0.72, 1.2, 0.1]}><boxGeometry args={[0.06, 2.5, 0.45]} /><meshStandardMaterial color="#24345f" /></mesh>
      <mesh position={[0.72, 1.2, 0.1]}><boxGeometry args={[0.06, 2.5, 0.45]} /><meshStandardMaterial color="#24345f" /></mesh>
      {[0, 0.6, 1.2, 1.8, 2.4].map((y) => (
        <mesh key={y} position={[0, y + 0.02, 0.1]}><boxGeometry args={[1.45, 0.05, 0.45]} /><meshStandardMaterial color="#24345f" /></mesh>
      ))}
      {books.map((b, i) => (
        <mesh key={i} geometry={geo} material={mats[b.m]} position={[b.x, b.y + 0.03, 0.12]} scale={[b.w, b.h, 0.3]} />
      ))}
    </group>
  );
}

function Phone({ onNavigate, onHover }) {
  const [hovered, h] = useHover('ফোন: যোগাযোগ করুন', onHover);
  const ref = useRef();
  useFrame((s) => { if (ref.current && hovered) ref.current.rotation.z = Math.sin(s.clock.elapsedTime * 22) * 0.04; else if (ref.current) ref.current.rotation.z = 0; });
  return (
    <group ref={ref} position={[1.15, 0.86, -1.7]} rotation={[0, -0.4, 0]} scale={hovered ? 1.12 : 1} {...h} onClick={(e) => { e.stopPropagation(); onNavigate('/contact'); }}>
      <mesh><boxGeometry args={[0.5, 0.12, 0.34]} /><meshStandardMaterial color={COLORS.gold} metalness={0.2} roughness={0.5} emissive={COLORS.gold} emissiveIntensity={hovered ? 0.5 : 0.12} /></mesh>
      <mesh position={[0, 0.11, 0]} rotation={[0, 0, Math.PI / 2]}><capsuleGeometry args={[0.05, 0.38, 4, 8]} /><meshStandardMaterial color="#1a1a1a" /></mesh>
      <mesh position={[0, 0.07, 0.1]}><cylinderGeometry args={[0.07, 0.07, 0.02, 12]} /><meshStandardMaterial color="#0a0a0a" /></mesh>
    </group>
  );
}

function ProjectFrame({ project, index, onNavigate, onHover, reduced }) {
  const tex = useMemo(() => makeFrameTexture(project.title, index), [project.title, index]);
  useEffect(() => () => tex.dispose(), [tex]);
  const [hovered, h] = useHover(`প্রজেক্ট: ${project.title}`, onHover);
  const col = index % 3; const row = Math.floor(index / 3);
  return (
    <group position={[4.93, 2.45 - row * 1.3, (col - 1) * 1.45 + 0.5]} rotation={[0, -Math.PI / 2, 0]} scale={hovered ? 1.07 : 1}
      {...h} onClick={(e) => { e.stopPropagation(); onNavigate(project.slug ? `/projects/${project.slug}` : '/projects'); }}>
      <mesh><boxGeometry args={[1.28, 0.92, 0.06]} /><meshStandardMaterial color={hovered ? COLORS.gold : '#c98f00'} metalness={0.3} roughness={0.5} /></mesh>
      <mesh position={[0, 0, 0.04]}><planeGeometry args={[1.14, 0.78]} /><meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={hovered ? 0.9 : 0.55} /></mesh>
    </group>
  );
}

function Decor({ reduced }) {
  const ref = useRef();
  useFrame((_, dt) => { if (ref.current && !reduced) { ref.current.rotation.y += dt * 0.4; ref.current.rotation.x += dt * 0.2; } });
  return (
    <mesh ref={ref} position={[0, 3.5, -1.5]}>
      <icosahedronGeometry args={[0.35, 0]} />
      <meshStandardMaterial color={COLORS.blue} wireframe emissive={COLORS.blue} emissiveIntensity={0.8} />
    </mesh>
  );
}

function Room() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 3]}><planeGeometry args={[10, 12]} /><meshStandardMaterial color="#070e1f" roughness={0.9} /></mesh>
      <gridHelper args={[10, 20, '#1E90FF', '#10265a']} position={[0, 0.01, 3]} />
      <mesh position={[0, 2.5, -3]}><planeGeometry args={[10, 5]} /><meshStandardMaterial color={COLORS.navy} roughness={1} /></mesh>
      <mesh position={[5, 2.5, 3]} rotation={[0, -Math.PI / 2, 0]}><planeGeometry args={[12, 5]} /><meshStandardMaterial color="#0a1730" roughness={1} /></mesh>
      <mesh position={[-5, 2.5, 3]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[12, 5]} /><meshStandardMaterial color="#0a1730" roughness={1} /></mesh>
      {/* desk */}
      <group position={[0, 0, -2]}>
        <mesh position={[0, 0.8, 0]}><boxGeometry args={[3.4, 0.08, 1.4]} /><meshStandardMaterial color="#1b2a52" roughness={0.6} /></mesh>
        <mesh position={[0, 0.755, 0.7]}><boxGeometry args={[3.4, 0.02, 0.02]} /><meshStandardMaterial color={COLORS.gold} emissive={COLORS.gold} emissiveIntensity={0.6} /></mesh>
        {[[-1.55, -0.55], [1.55, -0.55], [-1.55, 0.55], [1.55, 0.55]].map(([x, z], i) => (
          <mesh key={i} position={[x, 0.38, z]}><boxGeometry args={[0.08, 0.76, 0.08]} /><meshStandardMaterial color="#10182b" /></mesh>
        ))}
        <mesh position={[0, 0.86, 0.45]}><boxGeometry args={[0.9, 0.03, 0.3]} /><meshStandardMaterial color="#10182b" /></mesh>
      </group>
      {/* desk lamp */}
      <group position={[-1.3, 0.84, -2.3]}>
        <mesh position={[0, 0.02, 0]}><cylinderGeometry args={[0.14, 0.16, 0.04, 12]} /><meshStandardMaterial color="#10182b" /></mesh>
        <mesh position={[0, 0.35, 0]}><cylinderGeometry args={[0.012, 0.012, 0.7, 6]} /><meshStandardMaterial color="#10182b" /></mesh>
        <mesh position={[0.1, 0.72, 0]}><coneGeometry args={[0.15, 0.2, 12]} /><meshStandardMaterial color={COLORS.gold} emissive={COLORS.gold} emissiveIntensity={1} /></mesh>
      </group>
    </group>
  );
}

export default function Scene3D({ projects, progressRef, reduced, onNavigate, onHover, onReady }) {
  const list = projects.length ? projects.slice(0, 6) : [{ slug: '', title: 'প্রজেক্ট শীঘ্রই আসছে' }];
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={reduced ? 'demand' : 'always'}
      camera={{ fov: 58, near: 0.1, far: 60, position: POS[0] }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      style={{ touchAction: 'pan-y' }}
      onCreated={({ gl }) => { gl.setClearColor('#05080F'); onReady?.(); }}
    >
      <color attach="background" args={['#05080F']} />
      <fog attach="fog" args={['#05080F', 12, 24]} />
      <ambientLight intensity={0.9} />
      <pointLight position={[0, 3.6, 1.5]} intensity={38} distance={16} color="#cfe3ff" />
      <pointLight position={[-1.2, 1.8, -2.2]} intensity={9} distance={6} color={COLORS.gold} />
      <CameraRig progressRef={progressRef} reduced={reduced} />
      <Room />
      <Decor reduced={reduced} />
      <Monitor onNavigate={onNavigate} onHover={onHover} reduced={reduced} />
      <Bookshelf onNavigate={onNavigate} onHover={onHover} />
      <Phone onNavigate={onNavigate} onHover={onHover} />
      {list.map((p, i) => (
        <ProjectFrame key={p.slug || 'placeholder'} project={p} index={i} onNavigate={onNavigate} onHover={onHover} reduced={reduced} />
      ))}
    </Canvas>
  );
}
