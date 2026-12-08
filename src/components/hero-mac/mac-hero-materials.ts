import * as THREE from "three";

/** Warm beige-gray mini desktop plastic (generic retro compact unit). */
export const MAC_PALETTE = {
  chassis: "#d9d5cd",
  chassisHi: "#ebe8e1",
  side: "#c8c3bb",
  sideDeep: "#b5afa6",
  bezel: "#c9c5bd",
  bezelWell: "#8f8a84",
  screen: "#080a0d",
  screenGlass: "#101318",
  ventSlot: "#6a6560",
  floppy: "#5c5854",
  ledRed: "#d94035",
  pedestal: "#d0ccc4",
} as const;

export function chassisMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.chassis,
    roughness: 0.88,
    metalness: 0.01,
  });
}

export function sideMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.side,
    roughness: 0.9,
    metalness: 0.01,
  });
}

export function sideDeepMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.sideDeep,
    roughness: 0.92,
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

export function bezelWellMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.bezelWell,
    roughness: 0.94,
    metalness: 0.02,
  });
}

export function screenMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.screen,
    roughness: 0.35,
    metalness: 0.08,
  });
}

export function screenGlassMaterial() {
  return new THREE.MeshPhysicalMaterial({
    color: MAC_PALETTE.screenGlass,
    roughness: 0.08,
    metalness: 0.2,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.45,
  });
}

export function ventSlotMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.ventSlot,
    roughness: 0.95,
    metalness: 0,
  });
}

export function floppyMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.floppy,
    roughness: 0.92,
    metalness: 0.02,
  });
}

export function redLedMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.ledRed,
    emissive: new THREE.Color(MAC_PALETTE.ledRed),
    emissiveIntensity: 0.65,
    roughness: 0.45,
  });
}

export function pedestalMaterial() {
  return new THREE.MeshStandardMaterial({
    color: MAC_PALETTE.pedestal,
    roughness: 0.87,
    metalness: 0.02,
  });
}