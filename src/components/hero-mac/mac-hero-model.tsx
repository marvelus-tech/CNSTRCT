"use client";

import { Float, RoundedBox } from "@react-three/drei";
import { useLayoutEffect, useMemo, useRef } from "react";
import { Object3D } from "three";
import type { InstancedMesh, MeshPhysicalMaterial, MeshStandardMaterial } from "three";
import {
  bezelInnerMaterial,
  bezelMaterial,
  chassisMaterial,
  crtGlassMaterial,
  crtInteriorMaterial,
  keyCapMaterial,
  ledMaterial,
  sideDeepMaterial,
  sideMaterial,
} from "@/components/hero-mac/mac-hero-materials";

const KEY_COLS = 11;
const KEY_ROWS = 8;
const KEY_COUNT = KEY_COLS * KEY_ROWS;
const KEYBOARD_SLOPE = -0.31;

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
    const pitchX = 0.158;
    const pitchZ = 0.088;
    const startX = -((KEY_COLS - 1) * pitchX) / 2;
    const startZ = 0.04;
    for (let row = 0; row < KEY_ROWS; row++) {
      const rowTaper = row > 5 ? (row - 5) * 0.016 : 0;
      for (let col = 0; col < KEY_COLS; col++) {
        const colOffset = row > 6 && col > 8 ? 0.07 : 0;
        temp.position.set(startX + col * pitchX + rowTaper + colOffset, 0.048, startZ + row * pitchZ);
        temp.rotation.set(-0.03, 0, 0);
        temp.updateMatrix();
        mesh.setMatrixAt(index, temp.matrix);
        index += 1;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, KEY_COUNT]} material={material} castShadow receiveShadow>
      <boxGeometry args={[0.124, 0.032, 0.058]} />
    </instancedMesh>
  );
}

function ScreenAssembly({
  bezelMat,
  bezelInnerMat,
  crtMat,
  interiorMat,
}: {
  bezelMat: MeshStandardMaterial;
  bezelInnerMat: MeshStandardMaterial;
  crtMat: MeshPhysicalMaterial;
  interiorMat: MeshStandardMaterial;
}) {
  return (
    <group position={[0, 0.46, 0.23]}>
      <RoundedBox args={[0.78, 0.78, 0.05]} radius={0.026} smoothness={5} material={bezelMat} castShadow receiveShadow />
      <mesh position={[0, 0, 0.01]} material={bezelInnerMat}>
        <boxGeometry args={[0.68, 0.68, 0.034]} />
      </mesh>
      <mesh position={[0, 0, 0.028]} material={interiorMat}>
        <boxGeometry args={[0.6, 0.6, 0.024]} />
      </mesh>
      <mesh position={[0, 0, 0.046]} scale={[0.58, 0.58, 0.14]} material={crtMat} castShadow>
        <sphereGeometry args={[0.5, 44, 36, 0, Math.PI * 2, 0, Math.PI * 0.36]} />
      </mesh>
      <mesh position={[-0.09, 0.11, 0.072]} rotation={[0.18, -0.12, -0.22]} scale={[0.34, 0.07, 0.03]}>
        <sphereGeometry args={[1, 14, 14]} />
        <meshBasicMaterial color="#e2e9f2" transparent opacity={0.16} />
      </mesh>
    </group>
  );
}

function MacHeroScene() {
  const chassisMat = useMemo(() => chassisMaterial(), []);
  const sideMat = useMemo(() => sideMaterial(), []);
  const sideDeepMat = useMemo(() => sideDeepMaterial(), []);
  const bezelMat = useMemo(() => bezelMaterial(), []);
  const bezelInnerMat = useMemo(() => bezelInnerMaterial(), []);
  const crtMat = useMemo(() => crtGlassMaterial(), []);
  const interiorMat = useMemo(() => crtInteriorMaterial(), []);
  const ledMat = useMemo(() => ledMaterial(), []);

  return (
    <group position={[0, -0.08, 0]} rotation={[0, -0.36, 0]}>
      {/* Right depth */}
      <mesh position={[0.47, 0.2, -0.02]} material={sideMat} castShadow receiveShadow>
        <boxGeometry args={[0.13, 0.96, 0.48]} />
      </mesh>
      <mesh position={[0.54, 0.2, 0]} material={sideDeepMat} castShadow receiveShadow>
        <boxGeometry args={[0.05, 0.92, 0.44]} />
      </mesh>

      {/* Unified beige shell (monitor + body) */}
      <RoundedBox
        args={[0.96, 0.86, 0.46]}
        radius={0.046}
        smoothness={7}
        position={[0, 0.28, -0.01]}
        material={chassisMat}
        castShadow
        receiveShadow
      />

      {/* Forward keyboard wedge — same shell, intersects body */}
      <group position={[0, -0.02, 0.1]} rotation={[KEYBOARD_SLOPE, 0, 0]}>
        <RoundedBox
          args={[0.96, 0.14, 0.5]}
          radius={0.038}
          smoothness={7}
          position={[0, -0.03, 0.2]}
          material={chassisMat}
          castShadow
          receiveShadow
        />
        <mesh position={[0, 0.015, 0.2]} material={bezelInnerMat} receiveShadow>
          <boxGeometry args={[0.82, 0.014, 0.36]} />
        </mesh>
        <KeyboardKeys />
      </group>

      <ScreenAssembly
        bezelMat={bezelMat}
        bezelInnerMat={bezelInnerMat}
        crtMat={crtMat}
        interiorMat={interiorMat}
      />

      <mesh position={[0.06, 0.22, 0.22]} material={bezelInnerMat}>
        <boxGeometry args={[0.18, 0.02, 0.028]} />
      </mesh>
      <mesh position={[0.26, 0.2, 0.22]} material={ledMat}>
        <sphereGeometry args={[0.016, 10, 10]} />
      </mesh>
    </group>
  );
}

export function MacHeroModel({ reduceMotion }: MacHeroModelProps) {
  if (reduceMotion) {
    return <MacHeroScene />;
  }

  return (
    <Float speed={0.75} rotationIntensity={0.025} floatIntensity={0.06} floatingRange={[0, 0.028]}>
      <MacHeroScene />
    </Float>
  );
}