"use client";

import { ContactShadows, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { MacHeroModel } from "@/components/hero-mac/mac-hero-model";

function CameraRig() {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.position.set(0.15, 1.05, 3.45);
    camera.lookAt(0.1, 0.55, 0);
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
      <PerspectiveCamera makeDefault fov={31} near={0.1} far={20} />
      <CameraRig />
      <ambientLight intensity={0.62} />
      <directionalLight position={[3.2, 5.5, 4.2]} intensity={1.15} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-2.4, 2.2, 2.8]} intensity={0.38} />
      <spotLight position={[0.5, 3.5, 2]} intensity={0.25} angle={0.4} penumbra={0.8} />

      <MacHeroModel reduceMotion={reduceMotion} />

      <ContactShadows
        position={[0, -0.52, 0]}
        opacity={0.38}
        scale={5.5}
        blur={2.8}
        far={3.2}
        resolution={512}
        color="#222326"
      />
    </Canvas>
  );
}