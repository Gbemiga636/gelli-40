import { Canvas, useFrame } from "@react-three/fiber";
import { Center, Environment, Float, Lightformer } from "@react-three/drei";
import { useRef } from "react";
import type { Group } from "three";

const GOLD = { color: "#eab95c", metalness: 1, roughness: 0.12, envMapIntensity: 1.8 } as const;

function Jewel() {
  const spin = useRef<Group>(null);

  useFrame((state, delta) => {
    const g = spin.current;
    if (!g) return;
    g.rotation.y += delta * 0.35;
    g.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.12;
  });

  return (
    <group ref={spin}>
      <Center>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <octahedronGeometry args={[0.72, 0]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 4]} scale={1.18}>
          <torusGeometry args={[0.62, 0.055, 24, 80]} />
          <meshStandardMaterial {...GOLD} />
        </mesh>
        <mesh position={[0, 0, 0.02]}>
          <octahedronGeometry args={[0.28, 0]} />
          <meshPhysicalMaterial
            color="#ffffff"
            metalness={0}
            roughness={0}
            clearcoat={1}
            envMapIntensity={3.2}
          />
        </mesh>
      </Center>
    </group>
  );
}

export default function GoldJewel({ className, live = true }: { className?: string; live?: boolean }) {
  return (
    <div className={className} aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        frameloop={live ? "always" : "demand"}
        camera={{ position: [0, 0, 4.2], fov: 34 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[3, 5, 4]} intensity={1.7} />
        <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.35} floatingRange={[-0.05, 0.05]}>
          <Jewel />
        </Float>
        <Environment resolution={256}>
          <color attach="background" args={["#735634"]} />
          <Lightformer intensity={3.4} position={[0, 4, 3]} scale={[9, 2.2, 1]} />
          <Lightformer intensity={2.4} position={[-4.5, 0.5, 2]} rotation-y={Math.PI / 2} scale={[7, 1.4, 1]} />
          <Lightformer intensity={1.8} position={[4.5, 1, 1]} rotation-y={-Math.PI / 2} scale={[5, 1.2, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}
