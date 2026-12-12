import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles, Float } from '@react-three/drei';
import * as THREE from 'three';

function createButterflyWingGeometry(): THREE.ShapeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.18, 0.35, 0.55, 0.42, 0.52, 0.14);
  shape.bezierCurveTo(0.49, -0.02, 0.3, -0.08, 0.22, -0.1);
  shape.bezierCurveTo(0.38, -0.18, 0.38, -0.42, 0.16, -0.44);
  shape.bezierCurveTo(0.04, -0.45, 0.01, -0.22, 0, -0.08);
  shape.closePath();
  return new THREE.ShapeGeometry(shape, 16);
}

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.22);
  shape.bezierCurveTo(0.28, -0.02, 0.35, 0.22, 0.16, 0.32);
  shape.bezierCurveTo(0.05, 0.38, 0, 0.26, 0, 0.2);
  shape.bezierCurveTo(0, 0.26, -0.05, 0.38, -0.16, 0.32);
  shape.bezierCurveTo(-0.35, 0.22, -0.28, -0.02, 0, -0.22);
  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 3,
  });
  geom.center();
  return geom;
}

interface ButterflyProps {
  position: [number, number, number];
  color: string;
  speed: number;
  scale?: number;
  phase: number;
  wingGeometry: THREE.ShapeGeometry;
}

const Butterfly: React.FC<ButterflyProps> = ({
  position,
  color,
  speed,
  scale = 0.42,
  phase,
  wingGeometry,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed + phase;
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(t * 0.9) * 0.5;
      groupRef.current.position.x = position[0] + Math.cos(t * 0.5) * 0.45;
      groupRef.current.rotation.y = Math.sin(t * 0.4) * 0.55;
      groupRef.current.rotation.z = Math.cos(t * 0.6) * 0.14;
    }
    const flap = Math.sin(t * 6.8) * 0.8;
    if (leftWingRef.current) leftWingRef.current.rotation.y = Math.PI - flap;
    if (rightWingRef.current) rightWingRef.current.rotation.y = flap;
  });

  return (
    <group ref={groupRef} position={position} scale={scale}>
      <mesh>
        <capsuleGeometry args={[0.032, 0.36, 4, 8]} />
        <meshStandardMaterial color="#831843" roughness={0.4} />
      </mesh>
      <mesh ref={leftWingRef} geometry={wingGeometry} position={[-0.02, 0.02, 0]} rotation={[0.25, Math.PI, 0]}>
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.82}
          side={THREE.DoubleSide}
          roughness={0.2}
          metalness={0.15}
        />
      </mesh>
      <mesh ref={rightWingRef} geometry={wingGeometry} position={[0.02, 0.02, 0]} rotation={[0.25, 0, 0]}>
        <meshStandardMaterial
          color={color}
          transparent
          opacity={0.82}
          side={THREE.DoubleSide}
          roughness={0.2}
          metalness={0.15}
        />
      </mesh>
    </group>
  );
};

interface FlowerProps {
  position: [number, number, number];
  color: string;
  scale?: number;
}

const FloatingFlower: React.FC<FlowerProps> = ({ position, color, scale = 0.28 }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = clock.getElapsedTime() * 0.25;
      ref.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.5) * 0.2;
    }
  });

  return (
    <Float speed={1.5} rotationIntensity={0.6} floatIntensity={1.2}>
      <group ref={ref} position={position} scale={scale}>
        {[0, 1, 2, 3, 4].map((i) => {
          const angle = (i * Math.PI * 2) / 5;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.35, Math.sin(angle) * 0.35, 0]}
              rotation={[0, 0, angle]}
            >
              <sphereGeometry args={[0.24, 12, 12]} />
              <meshStandardMaterial color={color} transparent opacity={0.75} roughness={0.25} />
            </mesh>
          );
        })}
        <mesh>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#fde68a" roughness={0.3} />
        </mesh>
      </group>
    </Float>
  );
};

interface FloatingHeartProps {
  position: [number, number, number];
  color: string;
  scale?: number;
  geometry: THREE.ExtrudeGeometry;
}

const FloatingHeart: React.FC<FloatingHeartProps> = ({ position, color, scale = 0.45, geometry }) => {
  return (
    <Float speed={1.2} rotationIntensity={0.5} floatIntensity={1.4}>
      <mesh geometry={geometry} position={position} scale={scale}>
        <meshStandardMaterial color={color} transparent opacity={0.62} roughness={0.15} metalness={0.1} />
      </mesh>
    </Float>
  );
};

const CameraRig: React.FC = () => {
  const { camera, pointer } = useThree();
  useFrame(() => {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointer.x * 0.65, 0.04);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, pointer.y * 0.45, 0.04);
    camera.lookAt(0, 0, 0);
  });
  return null;
};

interface Dreamy3DSceneProps {
  enableButterflies?: boolean;
  enableFlowers?: boolean;
  enableHearts?: boolean;
  enableSparkles?: boolean;
  enableAnimations?: boolean;
  intensity?: 'subtle' | 'normal' | 'dreamy';
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
}

export const Dreamy3DScene: React.FC<Dreamy3DSceneProps> = ({
  enableButterflies = true,
  enableFlowers = true,
  enableHearts = true,
  enableSparkles = true,
  enableAnimations = true,
  intensity = 'dreamy',
  primaryColor = '#f472b6',
  secondaryColor = '#c084fc',
  accentColor = '#7dd3fc',
}) => {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const wingGeometry = useMemo(() => createButterflyWingGeometry(), []);
  const heartGeometry = useMemo(() => createHeartGeometry(), []);

  const butterflies = useMemo(() => {
    const count = isMobile ? 4 : intensity === 'subtle' ? 4 : intensity === 'normal' ? 6 : 9;
    const colors = [primaryColor, secondaryColor, '#fbcfe8', accentColor, '#f9a8d4'];
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      position: [
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 4 - 1,
      ] as [number, number, number],
      color: colors[i % colors.length],
      speed: 0.75 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
      scale: isMobile ? 0.34 : 0.42 + Math.random() * 0.16,
    }));
  }, [isMobile, intensity, primaryColor, secondaryColor, accentColor]);

  const flowers = useMemo(() => {
    const count = isMobile ? 3 : 6;
    const colors = ['#fbcfe8', '#e9d5ff', '#bae6fd', '#fecdd3'];
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      position: [
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 6,
        -2 - Math.random() * 2,
      ] as [number, number, number],
      color: colors[i % colors.length],
      scale: isMobile ? 0.22 : 0.3,
    }));
  }, [isMobile]);

  const hearts = useMemo(() => {
    const count = isMobile ? 2 : 5;
    const colors = [primaryColor, '#fbcfe8', secondaryColor];
    return Array.from({ length: count }).map((_, i) => ({
      id: i,
      position: [
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 5.5,
        -1.5 - Math.random() * 2,
      ] as [number, number, number],
      color: colors[i % colors.length],
      scale: isMobile ? 0.35 : 0.45,
    }));
  }, [isMobile, primaryColor, secondaryColor]);

  if (!enableAnimations) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-0">
      <Canvas camera={{ position: [0, 0, 6], fov: 50 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.15} />
        <directionalLight position={[5, 5, 5]} intensity={0.85} color="#fff1f2" />
        <CameraRig />

        {enableSparkles && (
          <Sparkles
            count={isMobile ? 28 : intensity === 'subtle' ? 30 : 65}
            scale={[12, 8, 6]}
            size={isMobile ? 2.5 : 3.5}
            speed={0.3}
            opacity={0.65}
            color={primaryColor}
          />
        )}

        {enableButterflies &&
          butterflies.map((b) => (
            <Butterfly
              key={b.id}
              position={b.position}
              color={b.color}
              speed={b.speed}
              phase={b.phase}
              scale={b.scale}
              wingGeometry={wingGeometry}
            />
          ))}

        {enableFlowers &&
          flowers.map((f) => (
            <FloatingFlower key={f.id} position={f.position} color={f.color} scale={f.scale} />
          ))}

        {enableHearts &&
          hearts.map((h) => (
            <FloatingHeart
              key={h.id}
              position={h.position}
              color={h.color}
              scale={h.scale}
              geometry={heartGeometry}
            />
          ))}
      </Canvas>
    </div>
  );
};
