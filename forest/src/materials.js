import * as THREE from 'three';

// Procedural texture generators using HTML Canvas
export function createGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Base damp rich dark soil
  ctx.fillStyle = '#261b12';
  ctx.fillRect(0, 0, 1024, 1024);

  // Dirt color variance
  for (let i = 0; i < 3000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = Math.random() * 12 + 2;
    const shade = Math.floor(Math.random() * 30);
    ctx.fillStyle = `rgb(${35 + shade}, ${24 + shade * 0.8}, ${16 + shade * 0.6})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Moss patches (deep green and vibrant moss)
  for (let i = 0; i < 80; i++) {
    const cx = Math.random() * 1024;
    const cy = Math.random() * 1024;
    const rad = Math.random() * 60 + 20;
    const green = Math.floor(Math.random() * 40 + 70);
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
    grad.addColorStop(0, `rgba(45, ${green}, 25, 0.85)`);
    grad.addColorStop(0.7, `rgba(30, ${green * 0.75}, 18, 0.4)`);
    grad.addColorStop(1, 'rgba(30, 60, 18, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scattered pine needles (reddish-brown tiny strokes)
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 7000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const len = Math.random() * 14 + 6;
    const angle = Math.random() * Math.PI * 2;
    const red = Math.floor(Math.random() * 50 + 90);
    const green = Math.floor(red * 0.55);
    ctx.strokeStyle = `rgba(${red}, ${green}, 28, 0.8)`;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(32, 32);
  return texture;
}

export function createPineBarkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Base dark bark
  ctx.fillStyle = '#221915';
  ctx.fillRect(0, 0, 512, 1024);

  // Vertical furrowed ridges and scales
  for (let x = 0; x < 512; x += 10 + Math.random() * 8) {
    const width = Math.random() * 14 + 8;
    for (let y = 0; y < 1024; y += 30 + Math.random() * 20) {
      const height = Math.random() * 45 + 25;
      const tone = Math.floor(Math.random() * 45 + 40);
      ctx.fillStyle = `rgb(${tone + 15}, ${tone}, ${tone - 5})`;
      ctx.fillRect(x, y, width, height);

      // Deep crevice shadows
      ctx.fillStyle = '#100c0a';
      ctx.fillRect(x, y, 2.5, height);
      ctx.fillRect(x + width - 2.5, y, 2.5, height);
    }
  }

  // Lichen / moss spots on bark
  for (let i = 0; i < 40; i++) {
    const lx = Math.random() * 512;
    const ly = Math.random() * 1024;
    const lr = Math.random() * 15 + 4;
    ctx.fillStyle = 'rgba(75, 95, 60, 0.35)';
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 6);
  return texture;
}

export function createBirchBarkTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Papery chalky off-white / light cream base
  ctx.fillStyle = '#eae6dd';
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle vertical wood fiber tint
  for (let x = 0; x < 512; x += 3) {
    const v = Math.floor(Math.random() * 20 - 10);
    ctx.fillStyle = `rgba(${220 + v}, ${215 + v}, ${205 + v}, 0.2)`;
    ctx.fillRect(x, 0, 3, 1024);
  }

  // Dark horizontal lenticels / notches characteristic of birch
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const len = Math.random() * 35 + 8;
    const thick = Math.random() * 4 + 1.2;
    ctx.fillStyle = '#1a1816';
    ctx.beginPath();
    ctx.ellipse(x, y, len / 2, thick / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark cracked base near bottom
  for (let y = 850; y < 1024; y += 8) {
    const alpha = (y - 850) / 174;
    for (let x = 0; x < 512; x += 15) {
      ctx.fillStyle = `rgba(28, 22, 18, ${alpha * 0.9})`;
      ctx.fillRect(x + Math.random() * 8, y, Math.random() * 12 + 6, Math.random() * 25 + 10);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 4);
  return texture;
}

export function createPineNeedlesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 512, 512);

  // Central woody twigs
  ctx.strokeStyle = '#38281b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(256, 512);
  ctx.quadraticCurveTo(250, 256, 256, 40);
  ctx.stroke();

  // Branch twigs
  for (let b = 0; b < 12; b++) {
    const by = 480 - b * 36;
    const dir = b % 2 === 0 ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(256, by);
    ctx.quadraticCurveTo(256 + dir * 60, by - 20, 256 + dir * 140, by - 40);
    ctx.stroke();
  }

  // Dense needle clusters spraying outward
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 2800; i++) {
    const t = Math.random();
    const sy = 480 - t * 440;
    const spread = (1.0 - t * 0.5) * 180;
    const sx = 256 + (Math.random() - 0.5) * spread;
    const angle = (Math.random() - 0.5) * 1.4 - Math.PI / 2;
    const len = Math.random() * 32 + 18;

    const g = Math.floor(Math.random() * 45 + 75);
    const r = Math.floor(g * 0.45);
    const bColor = Math.floor(g * 0.3);
    ctx.strokeStyle = `rgb(${r}, ${g}, ${bColor})`;

    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(angle) * len, sy + Math.sin(angle) * len);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createFernFrondTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 512);

  // Fern stem (rachis)
  ctx.strokeStyle = '#2d5016';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(128, 510);
  ctx.quadraticCurveTo(126, 260, 128, 30);
  ctx.stroke();

  // Fern pinnae (side leaflets)
  for (let i = 0; i < 28; i++) {
    const progress = i / 28;
    const y = 480 - progress * 430;
    const maxLeafW = Math.sin(progress * Math.PI) * 95 + 10;

    for (let side = -1; side <= 1; side += 2) {
      ctx.fillStyle = progress > 0.7 ? '#4b8c22' : '#336a18';
      ctx.beginPath();
      ctx.moveTo(128, y);
      ctx.quadraticCurveTo(128 + side * maxLeafW * 0.6, y - 12, 128 + side * maxLeafW, y - 5);
      ctx.quadraticCurveTo(128 + side * maxLeafW * 0.6, y + 8, 128, y + 4);
      ctx.fill();

      // Sub-leaflets (pinnules)
      ctx.strokeStyle = '#275212';
      ctx.lineWidth = 1.2;
      for (let s = 10; s < maxLeafW; s += 8) {
        ctx.beginPath();
        ctx.moveTo(128 + side * s, y);
        ctx.lineTo(128 + side * (s + 5), y - 6);
        ctx.stroke();
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createGrassTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 256);

  // Tufts of wild grass blades originating from bottom center
  for (let i = 0; i < 65; i++) {
    const startX = 128 + (Math.random() - 0.5) * 60;
    const height = Math.random() * 160 + 80;
    const curve = (Math.random() - 0.5) * 80;
    const green = Math.floor(Math.random() * 55 + 85);
    const red = Math.floor(green * 0.6);

    ctx.strokeStyle = `rgb(${red}, ${green}, 28)`;
    ctx.lineWidth = Math.random() * 3.5 + 1.5;
    ctx.beginPath();
    ctx.moveTo(startX, 256);
    ctx.quadraticCurveTo(startX + curve * 0.4, 256 - height * 0.6, startX + curve, 256 - height);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

export function createRockTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Base cold slate granite
  ctx.fillStyle = '#484c50';
  ctx.fillRect(0, 0, 512, 512);

  // Noise / rock grain
  for (let i = 0; i < 20000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = Math.floor(Math.random() * 60 - 30);
    const c = 75 + shade;
    ctx.fillStyle = `rgb(${c}, ${c + 2}, ${c + 4})`;
    ctx.fillRect(x, y, Math.random() * 3 + 1, Math.random() * 3 + 1);
  }

  // Weathering cracks
  ctx.strokeStyle = '#222426';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 15; i++) {
    let cx = Math.random() * 512;
    let cy = Math.random() * 512;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    for (let s = 0; s < 6; s++) {
      cx += (Math.random() - 0.5) * 40;
      cy += (Math.random() - 0.5) * 40;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Moss growth on top/crevices
  for (let i = 0; i < 35; i++) {
    const mx = Math.random() * 512;
    const my = Math.random() * 260; // Concentrated on upper surfaces
    const mr = Math.random() * 35 + 10;
    const grad = ctx.createRadialGradient(mx, my, 2, mx, my, mr);
    grad.addColorStop(0, 'rgba(52, 88, 30, 0.85)');
    grad.addColorStop(1, 'rgba(40, 70, 24, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

// Foliage wind shader modifier
export function applyWindShader(material, windIntensity = 1.0) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = { value: 0 };
    shader.uniforms.uWindStrength = { value: windIntensity };

    shader.vertexShader = `
      uniform float uTime;
      uniform float uWindStrength;
      ${shader.vertexShader}
    `;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>

      // Calculate wind deflection based on world position and height
      #ifdef USE_INSTANCING
        vec4 mPos = instanceMatrix * vec4(position, 1.0);
      #else
        vec4 mPos = modelMatrix * vec4(position, 1.0);
      #endif

      float heightFactor = clamp(position.y * 0.15, 0.0, 1.0);
      float swaySlow = sin(uTime * 1.3 + mPos.x * 0.25 + mPos.z * 0.2) * 0.18;
      float flutterFast = cos(uTime * 3.7 + mPos.x * 1.5 + mPos.z * 1.2) * 0.08;
      
      float totalWind = (swaySlow + flutterFast) * uWindStrength * heightFactor;

      transformed.x += totalWind;
      transformed.z += totalWind * 0.55;
      `
    );

    material.userData.shader = shader;
  };
}
