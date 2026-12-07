"use client";

import { Float, RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import type { MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import {
  bezelMaterial,
  bezelWellMaterial,
  chassisMaterial,
  floppyMaterial,
  pedestalMaterial,
  redLedMaterial,
  screenGlassMaterial,
  screenMaterial,
  sideDeepMaterial,
  sideMaterial,
  ventSlotMaterial,
} from "@/components/hero-mac/mac-hero-materials";

const VENT_COUNT = 9;

type MacHeroModelProps = {
  reduceMotion?: boolean;
};

function SideVents({ material }: { material: MeshStandardMaterial }) {
  return (
    <group position={[0.355, -0.1, 0]}>
      {Array.from({ length: VENT_COUNT }, (_, i) => (
        <mesh key={i} position={[0, -i * 0.034, 0]} material={material} castShadow>
          <boxGeometry args={[0.022, 0.014, 0.13]} />
        </mesh>
      ))}
    </group>
  );
}

function DisplayAssembly({
  bezelMat,
  wellMat,
  panelMat,
  glassMat,
}: {
  bezelMat: MeshStandardMaterial;
  wellMat: MeshStandardMaterial;
  panelMat: MeshStandardMaterial;
  glassMat: MeshPhysicalMaterial;
}) {
  return (
    <group position={[0, 0.2, 0.245]} rotation={[-0.11, 0, 0]}>
      <RoundedBox args={[0.52, 0.52, 0.045]} radius={0.018} smoothness={5} material={bezelMat} castShadow />
      <mesh position={[0, 0, -0.008]} material={wellMat}>
        <boxGeometry args={[0.46, 0.46, 0.028]} />
      </mesh>
      <mesh position={[0, 0, 0.006]} material={panelMat}>
        <boxGeometry args={[0.4, 0.4, 0.012]} />
      </mesh>
      <mesh position={[0, 0, 0.014]} material={glassMat}>
        <boxGeometry args={[0.4, 0.4, 0.004]} />
      </mesh>
      <mesh position={[-0.08, 0.1, 0.018]} scale={[0.28, 0.05, 0.01]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#e8edf4" transparent opacity={0.1} />
      </mesh>
    </group>
  );
}

function MacHeroScene() {
  const chassisMat = useMemo(() => chassisMaterial(), []);
  const sideMat = useMemo(() => sideMaterial(), []);
  const sideDeepMat = useMemo(() => sideDeepMaterial(), []);
  const bezelMat = useMemo(() => bezelMaterial(), []);
  const wellMat = useMemo(() => bezelWellMaterial(), []);
  const panelMat = useMemo(() => screenMaterial(), []);
  const glassMat = useMemo(() => screenGlassMaterial(), []);
  const ventMat = useMemo(() => ventSlotMaterial(), []);
  const floppyMat = useMemo(() => floppyMaterial(), []);
  const ledMat = useMemo(() => redLedMaterial(), []);
  const pedestalMat = useMemo(() => pedestalMaterial(), []);

  return (
    <group position={[0, -0.02, 0]} rotation={[0, -0.44, 0]}>
      <RoundedBox
        args={[0.78, 0.1, 0.56]}
        radius={0.022}
        smoothness={5}
        position={[0, -0.46, 0.03]}
        material={pedestalMat}
        castShadow
        receiveShadow
      />
      <mesh position={[0, -0.41, 0.22]} material={pedestalMat} castShadow receiveShadow>
        <boxGeometry args={[0.74, 0.06, 0.12]} />
      </mesh>

      <RoundedBox
        args={[0.68, 0.88, 0.5]}
        radius={0.038}
        smoothness={7}
        position={[0, 0.02, 0]}
        material={chassisMat}
        castShadow
        receiveShadow
      />

      <mesh position={[0.36, 0.02, -0.01]} material={sideMat} castShadow receiveShadow>
        <boxGeometry args={[0.1, 0.84, 0.46]} />
      </mesh>
      <mesh position={[0.41, 0.02, 0.01]} material={sideDeepMat} castShadow receiveShadow>
        <boxGeometry args={[0.04, 0.8, 0.42]} />
      </mesh>

      <SideVents material={ventMat} />

      <DisplayAssembly bezelMat={bezelMat} wellMat={wellMat} panelMat={panelMat} glassMat={glassMat} />

      <mesh position={[0, -0.08, 0.252]} material={floppyMat}>
        <boxGeometry args={[0.2, 0.018, 0.032]} />
      </mesh>
      <mesh position={[0.15, -0.08, 0.252]} material={ledMat}>
        <boxGeometry args={[0.045, 0.01, 0.012]} />
      </mesh>
    </group>
  );
}

export function MacHeroModel({ reduceMotion }: MacHeroModelProps) {
  if (reduceMotion) {
    return <MacHeroScene />;
  }

  return (
    <Float speed={0.65} rotationIntensity={0.02} floatIntensity={0.04} floatingRange={[0, 0.02]}>
      <MacHeroScene />
    </Float>
  );
}