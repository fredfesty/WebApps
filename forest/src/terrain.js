import * as THREE from 'three';
import { createGroundTexture } from './materials.js';

// Procedural multi-octave terrain height function
export function getTerrainHeight(x, z) {
  // Broad rolling hills
  const broad = Math.sin(x * 0.015) * Math.cos(z * 0.012) * 3.8;

  // Medium mounds and slopes
  const medium = Math.cos(x * 0.038 + 1.2) * Math.sin(z * 0.032 - 0.5) * 1.5;

  // Small forest floor undulations (moss hummocks and root swells)
  const detail = Math.sin(x * 0.12) * Math.cos(z * 0.14) * 0.45 +
                 Math.sin(x * 0.28 + z * 0.2) * 0.15;

  // Carve a gentle meandering forest trail through the center
  const distFromTrail = Math.abs(x - Math.sin(z * 0.03) * 12.0);
  const trailFactor = Math.min(1.0, distFromTrail / 6.0);

  return (broad + medium + detail) * (0.6 + 0.4 * trailFactor);
}

export function createForestTerrain() {
  const size = 180;
  const segments = 120;
  const geometry = new THREE.PlaneGeometry(size, size, segments, segments);
  geometry.rotateX(-Math.PI / 2);

  const posAttr = geometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = getTerrainHeight(x, z);
    posAttr.setY(i, y);
  }

  geometry.computeVertexNormals();

  const groundTexture = createGroundTexture();
  const material = new THREE.MeshStandardMaterial({
    map: groundTexture,
    roughness: 0.92,
    metalness: 0.05,
    flatShading: false
  });

  const terrainMesh = new THREE.Mesh(geometry, material);
  terrainMesh.receiveShadow = true;
  terrainMesh.name = 'forestTerrain';

  return {
    mesh: terrainMesh,
    getHeight: getTerrainHeight
  };
}
