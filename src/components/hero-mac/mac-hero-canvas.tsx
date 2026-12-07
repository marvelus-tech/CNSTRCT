"use client";

import { ContactShadows, Environment, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { MacHeroModel } from "@/components/hero-mac/mac-hero-model";

function CameraRig() {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.position.set(0.48, 0.48, 2.35);
    camera.lookAt(0, 0.18, 0.14);
    camera.updateProjectionMatrix();
  }, [camera]);
  return null;
}

type MacHeroCanvasProps = {
  reduceMotion?: boolean;
  onReady?: () => void;
};

function SceneReady({ onReady }: { onReady?: () => void }) {
  useEffect(() => {
    const id = requestAnimationFrame(() => onReady?.());
    return () => cancelAnimationFrame(id);
  }, [onReady]);
  return null;
}

export function MacHeroCanvas({ reduceMotion, onReady }: MacHeroCanvasProps) {
  return (
    <Canvas
      className="hero-mac-canvas"
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
    >
      <SceneReady onReady={onReady} />
      <PerspectiveCamera makeDefault fov={26} near={0.1} far={20} />
      <CameraRig />
      <color attach="background" args={["transparent"]} />
      <Environment preset="studio" environmentIntensity={0.42} />
      <ambientLight intensity={0.48} />
      <directionalLight
        position={[-2.8, 4.6, 3.4]}
        intensity={1.05}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0002}
      />
      <directionalLight position={[2.2, 1.8, 2.6]} intensity={0.28} />
      <hemisphereLight color="#f7f4ee" groundColor="#c9c2b6" intensity={0.35} />

      <MacHeroModel reduceMotion={reduceMotion} />

      <ContactShadows
        position={[0, -0.44, 0.08]}
        opacity={0.48}
        scale={5.2}
        blur={3.6}
        far={2.6}
        resolution={768}
        color="#2a2b2e"
      />
    </Canvas>
  );
}