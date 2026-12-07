import * as THREE from "three";

/** Warm beige plastic (generic vintage all-in-one, not brand-specific). */
export const MAC_PALETTE = {
  chassis: "#e8e3d8",
  chassisHi: "#f3f0e8",
  side: "#c5beb2",
  sideDeep: "#ada59a",
  bezel: "#b8b1a5",
  bezelInner: "#6e6862",
  crtGlass: "#0c0e12",
  crtInterior: "#050608",
  keyCap: "#ddd7cc",
  keyCapShadow: "#b8b1a4",
  led: "#6f9348",
} as const;

export function chassisMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.chassis,
    roughness: 0.84,
    metalness: 0.02,
  });
}

export function sideMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.side,
    roughness: 0.88,
    metalness: 0.01,
  });
}

export function sideDeepMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.sideDeep,
    roughness: 0.9,
    metalness: 0.01,
  });
}

export function bezelMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.bezel,
    roughness: 0.86,
    metalness: 0.02,
  });
}

export function bezelInnerMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.bezelInner,
    roughness: 0.92,
    metalness: 0.02,
  });
}

export function crtGlassMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: MAC_PALETTE.crtGlass,
    roughness: 0.07,
    metalness: 0.05,
    transmission: 0.06,
    thickness: 0.35,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    ior: 1.48,
    envMapIntensity: 0.75,
  });
}

export function crtInteriorMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.crtInterior,
    roughness: 1,
    metalness: 0,
  });
}

export function keyCapMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.keyCap,
    roughness: 0.8,
    metalness: 0.02,
  });
}

export function ledMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.led,
    emissive: new THREE.Color(MAC_PALETTE.led),
    emissiveIntensity: 0.45,
    roughness: 0.55,
  });
}