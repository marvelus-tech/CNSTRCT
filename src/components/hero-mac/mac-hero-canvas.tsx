"use client";

import { Environment, PerspectiveCamera } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { MacHeroModel } from "@/components/hero-mac/mac-hero-model";

function CameraRig() {
  const camera = useThree((state) => state.camera);
  useEffect(() => {
    camera.position.set(0.72, 0.42, 2.05);
    camera.lookAt(-0.02, 0.02, 0);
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
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: "high-performance",
        premultipliedAlpha: false,
      }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <SceneReady onReady={onReady} />
      <PerspectiveCamera makeDefault fov={27} near={0.1} far={20} />
      <CameraRig />
      <Environment preset="studio" environmentIntensity={0.3} />
      <ambientLight intensity={0.56} />
      <directionalLight position={[-3, 4.5, 3.2]} intensity={0.92} />
      <directionalLight position={[2.5, 2, 2.2]} intensity={0.24} color="#f5f2ec" />

      <MacHeroModel reduceMotion={reduceMotion} />
    </Canvas>
  );
}