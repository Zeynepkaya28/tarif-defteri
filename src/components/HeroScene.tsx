import { useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useTheme } from '../context/ThemeContext';

/** Fare / parmak hareketine göre kamerayı yumuşakça kaydırır (derinlik + paralaks). */
function CameraRig() {
  const { camera, pointer } = useThree();
  const target = useRef(new THREE.Vector3());
  useFrame((_, dt) => {
    target.current.set(pointer.x * 1.4, pointer.y * 0.9, 8);
    camera.position.lerp(target.current, 1 - Math.pow(0.02, dt));
    camera.lookAt(0, 0, 0);
  });
  return null;
}

type Shape = 'tomato' | 'olive' | 'leaf' | 'lemon' | 'donut' | 'pepper';

interface Item {
  shape: Shape;
  pos: [number, number, number];
  scale: number;
  speed: number;
}

function Ingredient({ shape, scale }: { shape: Shape; scale: number }) {
  switch (shape) {
    case 'tomato':
      return (
        <group scale={scale}>
          <mesh castShadow>
            <sphereGeometry args={[0.6, 32, 32]} />
            <MeshDistortMaterial color="#e4572e" roughness={0.25} distort={0.18} speed={1.4} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <coneGeometry args={[0.18, 0.18, 5]} />
            <meshStandardMaterial color="#4f7a35" />
          </mesh>
        </group>
      );
    case 'olive':
      return (
        <mesh scale={[scale * 0.45, scale * 0.6, scale * 0.45]}>
          <sphereGeometry args={[0.8, 24, 24]} />
          <meshStandardMaterial color="#3d4a26" roughness={0.3} metalness={0.1} />
        </mesh>
      );
    case 'leaf':
      return (
        <mesh scale={scale} rotation={[0.4, 0.2, 0.8]}>
          <torusGeometry args={[0.45, 0.12, 8, 24, Math.PI]} />
          <meshStandardMaterial color="#6b8e4e" roughness={0.6} side={THREE.DoubleSide} />
        </mesh>
      );
    case 'lemon':
      return (
        <mesh scale={[scale * 0.7, scale * 0.55, scale * 0.55]}>
          <icosahedronGeometry args={[0.8, 3]} />
          <meshStandardMaterial color="#f2c641" roughness={0.45} />
        </mesh>
      );
    case 'donut':
      return (
        <mesh scale={scale} rotation={[1.1, 0, 0]}>
          <torusGeometry args={[0.45, 0.22, 20, 40]} />
          <meshStandardMaterial color="#d99152" roughness={0.5} />
        </mesh>
      );
    case 'pepper':
      return (
        <mesh scale={scale} rotation={[0, 0, 0.6]}>
          <capsuleGeometry args={[0.18, 0.9, 8, 16]} />
          <meshStandardMaterial color="#c0392b" roughness={0.3} />
        </mesh>
      );
  }
}

function Field({ count }: { count: number }) {
  const items = useMemo<Item[]>(() => {
    const shapes: Shape[] = ['tomato', 'olive', 'leaf', 'lemon', 'donut', 'pepper'];
    // Sabit tohumlu yerleşim: her açılışta aynı kompozisyon
    let s = 7;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    return Array.from({ length: count }, (_, i) => ({
      shape: shapes[i % shapes.length],
      pos: [(rnd() - 0.5) * 14, (rnd() - 0.5) * 7, -rnd() * 6 - 0.5] as [number, number, number],
      scale: 0.5 + rnd() * 0.7,
      speed: 0.8 + rnd() * 1.6,
    }));
  }, [count]);

  return (
    <>
      {items.map((it, i) => (
        <Float key={i} position={it.pos} speed={it.speed} rotationIntensity={1.2} floatIntensity={1.6}>
          <Ingredient shape={it.shape} scale={it.scale} />
        </Float>
      ))}
    </>
  );
}

export default function HeroScene({ reduced }: { reduced: boolean }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 8], fov: 45 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      frameloop={reduced ? 'demand' : 'always'}
      aria-hidden
    >
      <ambientLight intensity={dark ? 0.35 : 0.8} />
      <directionalLight position={[4, 6, 5]} intensity={dark ? 1.1 : 1.6} color={dark ? '#ffd9a8' : '#ffffff'} />
      <pointLight position={[-5, -2, 3]} intensity={dark ? 18 : 8} color="#f2a541" />
      <Field count={reduced ? 8 : 16} />
      {!reduced && <Sparkles count={40} scale={[14, 7, 4]} size={2.5} speed={0.3} color={dark ? '#f2a541' : '#e4572e'} opacity={0.5} />}
      {!reduced && <CameraRig />}
    </Canvas>
  );
}
