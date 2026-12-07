"use client";

import { Float, RoundedBox } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Object3D } from "three";
import type { InstancedMesh } from "three";
import {
  bezelInnerMaterial,
  bezelMaterial,
  chassisMaterial,
  crtGlassMaterial,
  keyCapMaterial,
  keyboardDeckMaterial,
  ledMaterial,
  pedestalMaterial,
  sideMaterial,
} from "@/components/hero-mac/mac-hero-materials";

const KEY_COLS = 10;
const KEY_ROWS = 9;
const KEY_COUNT = KEY_COLS * KEY_ROWS;

type MacHeroModelProps = {
  reduceMotion?: boolean;
};

function KeyboardKeys() {
  const meshRef = useRef<InstancedMesh>(null);
  const material = useMemo(() => keyCapMaterial(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const temp = new Object3D();
    let index = 0;
    const startX = -0.94;
    const startZ = 0.34;
    for (let row = 0; row < KEY_ROWS; row++) {
      const rowInset = row > 6 ? (row - 6) * 0.04 : 0;
      for (let col = 0; col < KEY_COLS; col++) {
        temp.position.set(startX + col * 0.21 + rowInset, -0.22, startZ + row * 0.105);
        temp.rotation.set(-0.08, 0, 0);
        temp.updateMatrix();
        mesh.setMatrixAt(index, temp.matrix);
        index += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, KEY_COUNT]} material={material} castShadow receiveShadow>
      <boxGeometry args={[0.155, 0.035, 0.075]} />
    </instancedMesh>
  );
}

function MacHeroScene() {
  const chassisMat = useMemo(() => chassisMaterial(), []);
  const sideMat = useMemo(() => sideMaterial(), []);
  const bezelMat = useMemo(() => bezelMaterial(), []);
  const bezelInnerMat = useMemo(() => bezelInnerMaterial(), []);
  const crtMat = useMemo(() => crtGlassMaterial(), []);
  const deckMat = useMemo(() => keyboardDeckMaterial(), []);
  const pedestalMat = useMemo(() => pedestalMaterial(), []);
  const ledMat = useMemo(() => ledMaterial(), []);

  return (
  <group position={[0, 0.35, 0]} rotation={[0, -0.32, 0]}>
      {/* Pedestal */}
      <mesh position={[0, -0.62, 0.08]} material={pedestalMat} castShadow receiveShadow>
        <boxGeometry args={[1.35, 0.14, 0.85]} />
      </mesh>

      {/* Right depth plane */}
      <mesh position={[0.68, 0.55, -0.06]} material={sideMat} castShadow receiveShadow>
        <boxGeometry args={[0.22, 1.55, 0.62]} />
      </mesh>

      {/* Main chassis */}
      <RoundedBox
        args={[1.22, 1.42, 0.52]}
        radius={0.07}
        smoothness={6}
        position={[0, 0.58, 0]}
        material={chassisMat}
        castShadow
        receiveShadow
      />

      {/* Screen bay / outer bezel */}
      <mesh position={[0, 0.92, 0.27]} material={bezelMat} castShadow receiveShadow>
        <boxGeometry args={[0.88, 0.62, 0.08]} />
      </mesh>
      <mesh position={[0, 0.92, 0.22]} material={bezelInnerMat} receiveShadow>
        <boxGeometry args={[0.78, 0.52, 0.06]} />
      </mesh>

      {/* Convex blank CRT (dark glass) */}
      <mesh position={[0, 0.93, 0.28]} scale={[1, 0.72, 0.42]} material={crtMat} castShadow>
        <sphereGeometry args={[0.46, 36, 28, 0, Math.PI * 2, 0, Math.PI * 0.48]} />
      </mesh>
      {/* Faint reflection band */}
      <mesh position={[-0.14, 1.02, 0.31]} rotation={[0.15, -0.25, -0.35]} scale={[0.35, 0.12, 0.05]}>
        <sphereGeometry args={[1, 12, 12]} />
        <meshBasicMaterial color="#b8c8d8" transparent opacity={0.12} />
      </mesh>

      {/* Keyboard deck */}
      <mesh position={[0, -0.02, 0.42]} rotation={[-0.22, 0, 0]} material={deckMat} castShadow receiveShadow>
        <boxGeometry args={[1.05, 0.06, 0.92]} />
      </mesh>
      <group rotation={[-0.22, 0, 0]} position={[0, 0.02, 0.38]}>
        <KeyboardKeys />
      </group>

      {/* Floppy slot + LED */}
      <mesh position={[0.42, 0.38, 0.3]} material={bezelInnerMat}>
        <boxGeometry args={[0.22, 0.03, 0.04]} />
      </mesh>
      <mesh position={[0.52, 0.32, 0.3]} material={ledMat}>
        <sphereGeometry args={[0.025, 12, 12]} />
      </mesh>
  </group>
  );
}

export function MacHeroModel({ reduceMotion }: MacHeroModelProps) {
  if (reduceMotion) {
    return <MacHeroScene />;
  }

  return (
    <Float speed={1.1} rotationIntensity={0.06} floatIntensity={0.14} floatingRange={[0, 0.06]}>
      <MacHeroScene />
    </Float>
  );
}