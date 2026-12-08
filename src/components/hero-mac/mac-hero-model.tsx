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

const VENT_COUNT = 10;

type MacHeroModelProps = {
  reduceMotion?: boolean;
};

function SideVents({ material }: { material: MeshStandardMaterial }) {
  return (
    <group position={[0.348, -0.14, 0.02]}>
      {Array.from({ length: VENT_COUNT }, (_, i) => (
        <mesh key={i} position={[0, -i * 0.031, 0]} material={material}>
          <boxGeometry args={[0.024, 0.012, 0.12]} />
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
    <group position={[0, 0.27, 0.248]} rotation={[-0.13, 0, 0]}>
      <RoundedBox args={[0.54, 0.58, 0.05]} radius={0.022} smoothness={6} material={bezelMat} />
      <mesh position={[0, 0, -0.01]} material={wellMat}>
        <boxGeometry args={[0.49, 0.53, 0.032]} />
      </mesh>
      <mesh position={[0, 0, 0.004]} material={panelMat}>
        <boxGeometry args={[0.45, 0.49, 0.01]} />
      </mesh>
      <mesh position={[0, 0, 0.018]} scale={[0.47, 0.48, 0.11]} material={glassMat}>
        <sphereGeometry args={[0.5, 40, 32, 0, Math.PI * 2, 0, Math.PI * 0.44]} />
      </mesh>
      <mesh position={[-0.075, 0.095, 0.028]} scale={[0.3, 0.055, 0.02]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#e6edf6" transparent opacity={0.13} />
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
    <group position={[0, -0.04, 0]} rotation={[0, -0.4, 0]}>
      <group rotation={[-0.04, 0, 0]}>
        <RoundedBox
          args={[0.74, 0.09, 0.52]}
          radius={0.02}
          smoothness={5}
          position={[0, -0.39, 0.04]}
          material={pedestalMat}
        />
        <mesh position={[0, -0.355, 0.2]} material={pedestalMat}>
          <boxGeometry args={[0.7, 0.048, 0.11]} />
        </mesh>

        <RoundedBox
          args={[0.64, 0.84, 0.48]}
          radius={0.036}
          smoothness={7}
          position={[0, 0.02, 0]}
          material={chassisMat}
        />

        <mesh position={[0.34, 0.01, -0.01]} material={sideMat}>
          <boxGeometry args={[0.09, 0.8, 0.44]} />
        </mesh>
        <mesh position={[0.39, 0.01, 0.01]} material={sideDeepMat}>
          <boxGeometry args={[0.035, 0.76, 0.4]} />
        </mesh>
        <mesh position={[0.33, -0.14, 0.02]} material={wellMat}>
          <boxGeometry args={[0.04, 0.22, 0.14]} />
        </mesh>

        <SideVents material={ventMat} />

        <DisplayAssembly bezelMat={bezelMat} wellMat={wellMat} panelMat={panelMat} glassMat={glassMat} />

        <mesh position={[0.08, -0.175, 0.252]} material={wellMat}>
          <boxGeometry args={[0.2, 0.038, 0.018]} />
        </mesh>
        <mesh position={[0.08, -0.175, 0.256]} material={floppyMat}>
          <boxGeometry args={[0.16, 0.011, 0.028]} />
        </mesh>
        <mesh position={[0.19, -0.175, 0.257]} material={ledMat}>
          <boxGeometry args={[0.038, 0.009, 0.01]} />
        </mesh>
      </group>
    </group>
  );
}

export function MacHeroModel({ reduceMotion }: MacHeroModelProps) {
  if (reduceMotion) {
    return <MacHeroScene />;
  }

  return (
    <Float speed={0.6} rotationIntensity={0.018} floatIntensity={0.03} floatingRange={[0, 0.018]}>
      <MacHeroScene />
    </Float>
  );
}