import * as THREE from "three";

/** Snow White plastic palette (generic vintage computer, not brand-specific). */
export const MAC_PALETTE = {
  chassis: "#e6e1d6",
  chassisHi: "#f4f1e8",
  side: "#b8b0a4",
  bezel: "#9a9389",
  bezelInner: "#6f6962",
  crtGlass: "#14171c",
  crtReflection: "#8fa3b8",
  keyboardDeck: "#ddd7cb",
  keyCap: "#cfc9bd",
  keyCapHi: "#ebe6dc",
  pedestal: "#d4cec3",
  led: "#7a9a52",
} as const;

export function chassisMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.chassis,
    roughness: 0.52,
    metalness: 0.04,
  });
}

export function sideMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.side,
    roughness: 0.58,
    metalness: 0.02,
  });
}

export function bezelMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.bezel,
    roughness: 0.62,
    metalness: 0.03,
  });
}

export function bezelInnerMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.bezelInner,
    roughness: 0.75,
    metalness: 0.02,
  });
}

export function crtGlassMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: MAC_PALETTE.crtGlass,
    roughness: 0.18,
    metalness: 0.42,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    reflectivity: 0.85,
    envMapIntensity: 0.6,
  });
}

export function keyboardDeckMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.keyboardDeck,
    roughness: 0.6,
    metalness: 0.03,
  });
}

export function keyCapMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.keyCap,
    roughness: 0.68,
    metalness: 0.02,
  });
}

export function pedestalMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.pedestal,
    roughness: 0.55,
    metalness: 0.04,
  });
}

export function ledMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.led,
    emissive: new THREE.Color(MAC_PALETTE.led),
    emissiveIntensity: 0.55,
    roughness: 0.4,
  });
}