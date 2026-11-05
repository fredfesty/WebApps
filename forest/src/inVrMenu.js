import * as THREE from 'three';

export function createInVRMenu(scene, atmosphere, vegetation, audio) {
  const menuGroup = new THREE.Group();
  menuGroup.position.set(0, 1.5, 2.5); // Right in front of spawn point
  menuGroup.rotation.y = Math.PI; // Facing the user

  // Wooden Post
  const postGeo = new THREE.CylinderGeometry(0.06, 0.08, 1.6, 8);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x3d2817, roughness: 0.9 });
  const post = new THREE.Mesh(postGeo, postMat);
  post.position.y = -0.7;
  menuGroup.add(post);

  // Sign Board
  const boardGeo = new THREE.BoxGeometry(1.4, 0.9, 0.06);
  const boardMat = new THREE.MeshStandardMaterial({
    color: 0x222629,
    roughness: 0.8,
    metalness: 0.1
  });
  const board = new THREE.Mesh(boardGeo, boardMat);
  menuGroup.add(board);

  // Header Canvas Texture
  const headerCanvas = document.createElement('canvas');
  headerCanvas.width = 512;
  headerCanvas.height = 128;
  const hctx = headerCanvas.getContext('2d');
  hctx.fillStyle = '#1c2022';
  hctx.fillRect(0, 0, 512, 128);
  hctx.fillStyle = '#64b5f6';
  hctx.font = 'bold 34px sans-serif';
  hctx.textAlign = 'center';
  hctx.fillText('🌲 OCULUS 3 FOREST', 256, 52);
  hctx.fillStyle = '#aaaaaa';
  hctx.font = '22px sans-serif';
  hctx.fillText('Point controller & pull trigger to change mood', 256, 95);

  const headerTex = new THREE.CanvasTexture(headerCanvas);
  const headerMat = new THREE.MeshBasicMaterial({ map: headerTex });
  const headerGeo = new THREE.PlaneGeometry(1.25, 0.3);
  const headerMesh = new THREE.Mesh(headerGeo, headerMat);
  headerMesh.position.set(0, 0.28, 0.035);
  menuGroup.add(headerMesh);

  // Buttons definitions
  const buttons = [];
  const buttonConfigs = [
    { text: '🌅 Morning Sun', action: () => atmosphere.setTimePreset('morning'), color: '#388e3c' },
    { text: '🌫️ Misty Forest', action: () => atmosphere.setTimePreset('misty'), color: '#546e7a' },
    { text: '🌇 Golden Hour', action: () => atmosphere.setTimePreset('golden'), color: '#f57c00' },
    { text: '💨 Toggle Wind', action: (state) => {
        state.strongWind = !state.strongWind;
        vegetation.setWindStrength(state.strongWind ? 2.5 : 1.0);
      }, color: '#0288d1' }
  ];

  const state = { strongWind: false };

  buttonConfigs.forEach((cfg, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const bx = -0.32 + col * 0.64;
    const by = -0.05 - row * 0.26;

    const bCanvas = document.createElement('canvas');
    bCanvas.width = 256;
    bCanvas.height = 80;
    const bctx = bCanvas.getContext('2d');
    bctx.fillStyle = cfg.color;
    bctx.roundRect(4, 4, 248, 72, 12);
    bctx.fill();
    bctx.fillStyle = '#ffffff';
    bctx.font = 'bold 24px sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText(cfg.text, 128, 40);

    const bTex = new THREE.CanvasTexture(bCanvas);
    const bGeo = new THREE.PlaneGeometry(0.55, 0.18);
    const bMat = new THREE.MeshBasicMaterial({ map: bTex });
    const bMesh = new THREE.Mesh(bGeo, bMat);
    bMesh.position.set(bx, by, 0.036);
    bMesh.userData = {
      isButton: true,
      onClick: () => {
        cfg.action(state);
        audio.resume();
        // Visual button press feedback
        bMesh.scale.set(0.92, 0.92, 1);
        setTimeout(() => bMesh.scale.set(1, 1, 1), 180);
      }
    };
    menuGroup.add(bMesh);
    buttons.push(bMesh);
  });

  scene.add(menuGroup);

  return {
    group: menuGroup,
    buttons,
    checkIntersection(raycaster) {
      const intersects = raycaster.intersectObjects(buttons);
      if (intersects.length > 0) {
        return intersects[0].object;
      }
      return null;
    }
  };
}
