import * as THREE from 'three';
import {
  createPineBarkTexture,
  createBirchBarkTexture,
  createPineNeedlesTexture,
  createFernFrondTexture,
  createGrassTexture,
  createRockTexture,
  applyWindShader
} from './materials.js';

export function createVegetation(getTerrainHeight, scene) {
  const animatedMaterials = [];

  // ==========================================
  // 1. PINE TREE PROTOTYPE
  // ==========================================
  const pineTrunkGeo = new THREE.CylinderGeometry(0.2, 0.45, 14, 8);
  pineTrunkGeo.translate(0, 7, 0); // Base at y = 0
  const pineBarkMat = new THREE.MeshStandardMaterial({
    map: createPineBarkTexture(),
    roughness: 0.9,
    metalness: 0.05
  });

  // Pine Foliage - Tiered canopy branches
  const pineNeedleTex = createPineNeedlesTexture();
  const pineNeedleMat = new THREE.MeshStandardMaterial({
    map: pineNeedleTex,
    alphaTest: 0.4,
    transparent: true,
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0.05
  });
  applyWindShader(pineNeedleMat, 0.7);
  animatedMaterials.push(pineNeedleMat);

  // Combine needle clusters into a realistic pine foliage geometry
  const foliageGeos = [];
  const tiers = 6;
  for (let t = 0; t < tiers; t++) {
    const tierHeight = 5 + t * 1.6;
    const tierRadius = 3.6 * (1.0 - t * 0.14);
    const branches = 8;
    for (let b = 0; b < branches; b++) {
      const angle = (b / branches) * Math.PI * 2 + (t * 0.45);
      const branchGeo = new THREE.PlaneGeometry(tierRadius * 0.9, tierRadius * 0.7);
      branchGeo.rotateX(Math.PI * 0.35); // Slanted downward
      branchGeo.rotateY(angle);
      branchGeo.translate(
        Math.cos(angle) * (tierRadius * 0.45),
        tierHeight,
        Math.sin(angle) * (tierRadius * 0.45)
      );
      foliageGeos.push(branchGeo);

      // Crossing plane for volume
      const crossGeo = branchGeo.clone();
      crossGeo.rotateY(0.5);
      foliageGeos.push(crossGeo);
    }
  }

  // Merged foliage geometry for the pine prototype
  let mergedPineFoliageGeo = foliageGeos[0];
  for (let i = 1; i < foliageGeos.length; i++) {
    // Simple manual merge
    const g1 = mergedPineFoliageGeo;
    const g2 = foliageGeos[i];
    const pos1 = g1.attributes.position.array;
    const pos2 = g2.attributes.position.array;
    const uv1 = g1.attributes.uv.array;
    const uv2 = g2.attributes.uv.array;
    const norm1 = g1.attributes.normal.array;
    const norm2 = g2.attributes.normal.array;

    const mergedPos = new Float32Array(pos1.length + pos2.length);
    mergedPos.set(pos1, 0);
    mergedPos.set(pos2, pos1.length);

    const mergedUv = new Float32Array(uv1.length + uv2.length);
    mergedUv.set(uv1, 0);
    mergedUv.set(uv2, uv1.length);

    const mergedNorm = new Float32Array(norm1.length + norm2.length);
    mergedNorm.set(norm1, 0);
    mergedNorm.set(norm2, norm1.length);

    const newGeo = new THREE.BufferGeometry();
    newGeo.setAttribute('position', new THREE.BufferAttribute(mergedPos, 3));
    newGeo.setAttribute('uv', new THREE.BufferAttribute(mergedUv, 2));
    newGeo.setAttribute('normal', new THREE.BufferAttribute(mergedNorm, 3));
    mergedPineFoliageGeo = newGeo;
  }

  // ==========================================
  // 2. BIRCH TREE PROTOTYPE
  // ==========================================
  const birchTrunkGeo = new THREE.CylinderGeometry(0.12, 0.28, 11, 7);
  birchTrunkGeo.translate(0, 5.5, 0);
  const birchBarkMat = new THREE.MeshStandardMaterial({
    map: createBirchBarkTexture(),
    roughness: 0.88,
    metalness: 0.05
  });

  // Birch foliage canopies (airy, rounded puff geometry)
  const birchFoliageGeo = new THREE.DodecahedronGeometry(2.4, 1);
  birchFoliageGeo.translate(0, 9.5, 0);
  const birchFoliageMat = new THREE.MeshStandardMaterial({
    map: pineNeedleTex, // Uses green foliage texture
    color: new THREE.Color(0x84af42), // Lighter springtime birch green
    alphaTest: 0.45,
    transparent: true,
    side: THREE.DoubleSide,
    roughness: 0.85
  });
  applyWindShader(birchFoliageMat, 1.2);
  animatedMaterials.push(birchFoliageMat);

  // ==========================================
  // 3. INSTANCED PINE TREES (220 trees)
  // ==========================================
  const pineCount = 220;
  const pineTrunkMesh = new THREE.InstancedMesh(pineTrunkGeo, pineBarkMat, pineCount);
  const pineFoliageMesh = new THREE.InstancedMesh(mergedPineFoliageGeo, pineNeedleMat, pineCount);
  pineTrunkMesh.castShadow = true;
  pineTrunkMesh.receiveShadow = true;
  pineFoliageMesh.castShadow = true;
  pineFoliageMesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  let pineIndex = 0;

  for (let i = 0; i < pineCount; i++) {
    // Distribute around forest avoiding clearing center trail
    const rad = 10 + Math.sqrt(Math.random()) * 65;
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;

    // Skip if on trail
    const distFromTrail = Math.abs(x - Math.sin(z * 0.03) * 12.0);
    if (distFromTrail < 3.0 && Math.abs(z) < 35) continue;

    const y = getTerrainHeight(x, z);
    const scaleY = 0.85 + Math.random() * 0.55;
    const scaleXZ = 0.85 + Math.random() * 0.35;

    dummy.position.set(x, y - 0.2, z);
    dummy.rotation.set(
      (Math.random() - 0.5) * 0.08,
      Math.random() * Math.PI * 2,
      (Math.random() - 0.5) * 0.08
    );
    dummy.scale.set(scaleXZ, scaleY, scaleXZ);
    dummy.updateMatrix();

    pineTrunkMesh.setMatrixAt(pineIndex, dummy.matrix);
    pineFoliageMesh.setMatrixAt(pineIndex, dummy.matrix);
    pineIndex++;
  }
  pineTrunkMesh.count = pineIndex;
  pineFoliageMesh.count = pineIndex;
  pineTrunkMesh.instanceMatrix.needsUpdate = true;
  pineFoliageMesh.instanceMatrix.needsUpdate = true;

  scene.add(pineTrunkMesh);
  scene.add(pineFoliageMesh);

  // ==========================================
  // 4. INSTANCED BIRCH TREES (80 trees)
  // ==========================================
  const birchCount = 80;
  const birchTrunkMesh = new THREE.InstancedMesh(birchTrunkGeo, birchBarkMat, birchCount);
  const birchFoliageMesh = new THREE.InstancedMesh(birchFoliageGeo, birchFoliageMat, birchCount);
  birchTrunkMesh.castShadow = true;
  birchTrunkMesh.receiveShadow = true;
  birchFoliageMesh.castShadow = true;

  let birchIndex = 0;
  for (let i = 0; i < birchCount; i++) {
    const rad = 7 + Math.random() * 60;
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;

    const distFromTrail = Math.abs(x - Math.sin(z * 0.03) * 12.0);
    if (distFromTrail < 3.2 && Math.abs(z) < 30) continue;

    const y = getTerrainHeight(x, z);
    const s = 0.75 + Math.random() * 0.45;

    dummy.position.set(x, y - 0.15, z);
    dummy.rotation.set(
      (Math.random() - 0.5) * 0.12,
      Math.random() * Math.PI * 2,
      (Math.random() - 0.5) * 0.12
    );
    dummy.scale.set(s, s * (0.9 + Math.random() * 0.3), s);
    dummy.updateMatrix();

    birchTrunkMesh.setMatrixAt(birchIndex, dummy.matrix);
    birchFoliageMesh.setMatrixAt(birchIndex, dummy.matrix);
    birchIndex++;
  }
  birchTrunkMesh.count = birchIndex;
  birchFoliageMesh.count = birchIndex;
  birchTrunkMesh.instanceMatrix.needsUpdate = true;
  birchFoliageMesh.instanceMatrix.needsUpdate = true;

  scene.add(birchTrunkMesh);
  scene.add(birchFoliageMesh);

  // ==========================================
  // 5. UNDERGROWTH - FERNS (1200 ferns)
  // ==========================================
  const fernFrondGeo = new THREE.PlaneGeometry(0.55, 1.4);
  fernFrondGeo.translate(0, 0.7, 0); // Base at 0
  fernFrondGeo.rotateX(Math.PI * 0.3); // Arch out

  // Compose 7 fronds radiating outward
  const singleFernFronds = [];
  const frondCount = 7;
  for (let f = 0; f < frondCount; f++) {
    const rot = (f / frondCount) * Math.PI * 2;
    const g = fernFrondGeo.clone();
    g.rotateY(rot);
    singleFernFronds.push(g);
  }

  // Merge fern geometry
  let fernClusterGeo = singleFernFronds[0];
  for (let i = 1; i < singleFernFronds.length; i++) {
    const g1 = fernClusterGeo;
    const g2 = singleFernFronds[i];
    const p1 = g1.attributes.position.array;
    const p2 = g2.attributes.position.array;
    const u1 = g1.attributes.uv.array;
    const u2 = g2.attributes.uv.array;
    const n1 = g1.attributes.normal.array;
    const n2 = g2.attributes.normal.array;

    const mergedP = new Float32Array(p1.length + p2.length);
    mergedP.set(p1, 0);
    mergedP.set(p2, p1.length);
    const mergedU = new Float32Array(u1.length + u2.length);
    mergedU.set(u1, 0);
    mergedU.set(u2, u1.length);
    const mergedN = new Float32Array(n1.length + n2.length);
    mergedN.set(n1, 0);
    mergedN.set(n2, n1.length);

    const nGeo = new THREE.BufferGeometry();
    nGeo.setAttribute('position', new THREE.BufferAttribute(mergedP, 3));
    nGeo.setAttribute('uv', new THREE.BufferAttribute(mergedU, 2));
    nGeo.setAttribute('normal', new THREE.BufferAttribute(mergedN, 3));
    fernClusterGeo = nGeo;
  }

  const fernMat = new THREE.MeshStandardMaterial({
    map: createFernFrondTexture(),
    alphaTest: 0.35,
    transparent: true,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0.02
  });
  applyWindShader(fernMat, 1.4);
  animatedMaterials.push(fernMat);

  const fernTotal = 1400;
  const fernMesh = new THREE.InstancedMesh(fernClusterGeo, fernMat, fernTotal);
  fernMesh.castShadow = true;
  fernMesh.receiveShadow = true;

  let fernPlaced = 0;
  for (let i = 0; i < fernTotal; i++) {
    const rad = 2 + Math.random() * 65;
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainHeight(x, z);

    const s = 0.6 + Math.random() * 0.7;
    dummy.position.set(x, y - 0.05, z);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();

    fernMesh.setMatrixAt(fernPlaced++, dummy.matrix);
  }
  fernMesh.count = fernPlaced;
  fernMesh.instanceMatrix.needsUpdate = true;
  scene.add(fernMesh);

  // ==========================================
  // 6. UNDERGROWTH - WILD FOREST GRASS (4000 tufts)
  // ==========================================
  const grassQuad1 = new THREE.PlaneGeometry(0.7, 0.65);
  grassQuad1.translate(0, 0.32, 0);
  const grassQuad2 = grassQuad1.clone();
  grassQuad2.rotateY(Math.PI * 0.5);

  const p1 = grassQuad1.attributes.position.array;
  const p2 = grassQuad2.attributes.position.array;
  const u1 = grassQuad1.attributes.uv.array;
  const u2 = grassQuad2.attributes.uv.array;
  const n1 = grassQuad1.attributes.normal.array;
  const n2 = grassQuad2.attributes.normal.array;

  const mP = new Float32Array(p1.length + p2.length);
  mP.set(p1, 0);
  mP.set(p2, p1.length);
  const mU = new Float32Array(u1.length + u2.length);
  mU.set(u1, 0);
  mU.set(u2, u1.length);
  const mN = new Float32Array(n1.length + n2.length);
  mN.set(n1, 0);
  mN.set(n2, n1.length);

  const grassTuftGeo = new THREE.BufferGeometry();
  grassTuftGeo.setAttribute('position', new THREE.BufferAttribute(mP, 3));
  grassTuftGeo.setAttribute('uv', new THREE.BufferAttribute(mU, 2));
  grassTuftGeo.setAttribute('normal', new THREE.BufferAttribute(mN, 3));

  const grassMat = new THREE.MeshStandardMaterial({
    map: createGrassTexture(),
    alphaTest: 0.3,
    transparent: true,
    side: THREE.DoubleSide,
    roughness: 0.8
  });
  applyWindShader(grassMat, 2.0);
  animatedMaterials.push(grassMat);

  const grassTotal = 3500;
  const grassMesh = new THREE.InstancedMesh(grassTuftGeo, grassMat, grassTotal);
  grassMesh.receiveShadow = true;

  let grassPlaced = 0;
  for (let i = 0; i < grassTotal; i++) {
    const rad = 1 + Math.random() * 62;
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainHeight(x, z);

    const s = 0.7 + Math.random() * 0.8;
    dummy.position.set(x, y - 0.04, z);
    dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();

    grassMesh.setMatrixAt(grassPlaced++, dummy.matrix);
  }
  grassMesh.count = grassPlaced;
  grassMesh.instanceMatrix.needsUpdate = true;
  scene.add(grassMesh);

  // ==========================================
  // 7. FALLEN MOSSY LOGS & BOULDERS
  // ==========================================
  // Fallen logs
  const logGeo = new THREE.CylinderGeometry(0.3, 0.42, 6.5, 7);
  logGeo.rotateZ(Math.PI * 0.5);
  const logMesh = new THREE.InstancedMesh(logGeo, pineBarkMat, 45);
  logMesh.castShadow = true;
  logMesh.receiveShadow = true;

  let logIndex = 0;
  for (let i = 0; i < 45; i++) {
    const rad = 8 + Math.random() * 55;
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainHeight(x, z);

    dummy.position.set(x, y + 0.15, z);
    dummy.rotation.set(
      (Math.random() - 0.5) * 0.2,
      Math.random() * Math.PI,
      (Math.random() - 0.5) * 0.2
    );
    const s = 0.8 + Math.random() * 0.5;
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();

    logMesh.setMatrixAt(logIndex++, dummy.matrix);
  }
  logMesh.count = logIndex;
  logMesh.instanceMatrix.needsUpdate = true;
  scene.add(logMesh);

  // Mossy Boulders
  const rockGeo = new THREE.DodecahedronGeometry(1.2, 1);
  const rockMat = new THREE.MeshStandardMaterial({
    map: createRockTexture(),
    roughness: 0.95,
    metalness: 0.04
  });
  const rockMesh = new THREE.InstancedMesh(rockGeo, rockMat, 90);
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;

  let rockIndex = 0;
  for (let i = 0; i < 90; i++) {
    const rad = 5 + Math.random() * 60;
    const angle = Math.random() * Math.PI * 2;
    const x = Math.cos(angle) * rad;
    const z = Math.sin(angle) * rad;
    const y = getTerrainHeight(x, z);

    dummy.position.set(x, y + 0.3, z);
    dummy.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    const sx = 0.7 + Math.random() * 1.2;
    const sy = 0.5 + Math.random() * 0.8;
    const sz = 0.7 + Math.random() * 1.2;
    dummy.scale.set(sx, sy, sz);
    dummy.updateMatrix();

    rockMesh.setMatrixAt(rockIndex++, dummy.matrix);
  }
  rockMesh.count = rockIndex;
  rockMesh.instanceMatrix.needsUpdate = true;
  scene.add(rockMesh);

  return {
    update(time) {
      for (const mat of animatedMaterials) {
        if (mat.userData.shader) {
          mat.userData.shader.uniforms.uTime.value = time;
        }
      }
    },
    setWindStrength(val) {
      for (const mat of animatedMaterials) {
        if (mat.userData.shader) {
          mat.userData.shader.uniforms.uWindStrength.value = val;
        }
      }
    }
  };
}
