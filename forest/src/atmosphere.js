import * as THREE from 'three';

export function createAtmosphere(scene) {
  // 1. Forest Exponential Fog
  // Rich misty atmosphere
  const fogColor = new THREE.Color(0xb2c2c0);
  scene.fog = new THREE.FogExp2(fogColor, 0.018);

  // 2. Natural Ambient & Hemisphere Lighting (simulating SVGI bounce)
  const hemiLight = new THREE.HemisphereLight(
    0x8ca8bc, // Cool atmospheric sky light
    0x2b2214, // Warm earthy ground bounce
    0.75
  );
  scene.add(hemiLight);

  // 3. Directional Sun (low morning sun breaking through trees)
  const sunLight = new THREE.DirectionalLight(0xffecd0, 2.2);
  sunLight.position.set(45, 28, 40);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.width = 2048;
  sunLight.shadow.mapSize.height = 2048;
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 130;
  sunLight.shadow.camera.left = -40;
  sunLight.shadow.camera.right = 40;
  sunLight.shadow.camera.top = 40;
  sunLight.shadow.camera.bottom = -40;
  sunLight.shadow.bias = -0.0005;
  scene.add(sunLight);

  // Sun Target
  const sunTarget = new THREE.Object3D();
  sunTarget.position.set(0, 0, 0);
  scene.add(sunTarget);
  sunLight.target = sunTarget;

  // 4. Volumetric God Rays / Light Shafts
  // Create angled light beam cones piercing down through the canopy
  const godRayGroup = new THREE.Group();
  const rayCount = 18;
  const rayGeo = new THREE.ConeGeometry(3.5, 42, 16, 1, true);
  rayGeo.translate(0, -21, 0); // Apex at top

  // Sun direction vector
  const sunDir = new THREE.Vector3().subVectors(sunTarget.position, sunLight.position).normalize();
  const rayQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), sunDir);

  const rayMat = new THREE.MeshBasicMaterial({
    color: 0xfff2d4,
    transparent: true,
    opacity: 0.12,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  for (let i = 0; i < rayCount; i++) {
    const ray = new THREE.Mesh(rayGeo, rayMat);
    // Scatter around the clearing and trail
    const spreadX = (Math.random() - 0.5) * 50;
    const spreadZ = (Math.random() - 0.5) * 50;
    ray.position.set(spreadX, 28, spreadZ);
    ray.quaternion.copy(rayQuat);
    const scale = 0.6 + Math.random() * 0.9;
    ray.scale.set(scale, scale, scale);
    godRayGroup.add(ray);
  }
  scene.add(godRayGroup);

  // 5. Airborne Dust Motes & Forest Spores
  const moteCount = 1500;
  const moteGeo = new THREE.BufferGeometry();
  const motePos = new Float32Array(moteCount * 3);
  const moteSpeeds = new Float32Array(moteCount * 3);

  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3 + 0] = (Math.random() - 0.5) * 60;
    motePos[i * 3 + 1] = Math.random() * 12 + 0.2;
    motePos[i * 3 + 2] = (Math.random() - 0.5) * 60;

    moteSpeeds[i * 3 + 0] = (Math.random() - 0.5) * 0.2;
    moteSpeeds[i * 3 + 1] = Math.random() * 0.15 + 0.05;
    moteSpeeds[i * 3 + 2] = (Math.random() - 0.5) * 0.2;
  }
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));

  // Circular soft particle texture
  const moteCanvas = document.createElement('canvas');
  moteCanvas.width = 64;
  moteCanvas.height = 64;
  const mctx = moteCanvas.getContext('2d');
  const mgrad = mctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  mgrad.addColorStop(0, 'rgba(255, 245, 210, 1.0)');
  mgrad.addColorStop(0.4, 'rgba(255, 230, 160, 0.5)');
  mgrad.addColorStop(1, 'rgba(255, 230, 160, 0)');
  mctx.fillStyle = mgrad;
  mctx.beginPath();
  mctx.arc(32, 32, 30, 0, Math.PI * 2);
  mctx.fill();

  const moteTex = new THREE.CanvasTexture(moteCanvas);
  const moteMat = new THREE.PointsMaterial({
    size: 0.18,
    map: moteTex,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });

  const motes = new THREE.Points(moteGeo, moteMat);
  scene.add(motes);

  // 6. Realistic Sky Gradient Dome
  const skyGeo = new THREE.SphereGeometry(150, 32, 16);
  const skyMat = new THREE.ShaderMaterial({
    uniforms: {
      topColor: { value: new THREE.Color(0x3a6073) },    // Deep atmospheric blue
      bottomColor: { value: new THREE.Color(0xb2c2c0) }, // Mist horizon
      offset: { value: 20 },
      exponent: { value: 0.6 }
    },
    vertexShader: `
      varying vec3 vWorldPosition;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 bottomColor;
      uniform float offset;
      uniform float exponent;
      varying vec3 vWorldPosition;
      void main() {
        float h = normalize(vWorldPosition + offset).y;
        gl_FragColor = vec4(mix(bottomColor, topColor, max(pow(max(h, 0.0), exponent), 0.0)), 1.0);
      }
    `,
    side: THREE.BackSide,
    depthWrite: false
  });
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  scene.add(skyMesh);

  return {
    sunLight,
    hemiLight,
    godRayGroup,
    motes,
    update(time, delta) {
      // Subtle pulsing and drifting of god rays in the breeze
      const rayAlpha = 0.10 + Math.sin(time * 0.8) * 0.035;
      rayMat.opacity = rayAlpha;

      // Drift motes
      const positions = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        const idx = i * 3;
        positions[idx + 0] += Math.sin(time * 0.4 + i) * 0.008;
        positions[idx + 1] += moteSpeeds[idx + 1] * delta;
        positions[idx + 2] += Math.cos(time * 0.4 + i) * 0.008;

        // Wrap around height
        if (positions[idx + 1] > 12) {
          positions[idx + 1] = 0.3;
        }
      }
      moteGeo.attributes.position.needsUpdate = true;
    },
    setFogDensity(density) {
      scene.fog.density = density;
    },
    setTimePreset(preset) {
      if (preset === 'morning') {
        sunLight.color.setHex(0xffebd0);
        sunLight.intensity = 2.4;
        sunLight.position.set(45, 28, 40);
        hemiLight.color.setHex(0x8ca8bc);
        scene.fog.color.setHex(0xb2c2c0);
        rayMat.opacity = 0.12;
      } else if (preset === 'midday') {
        sunLight.color.setHex(0xffffff);
        sunLight.intensity = 2.8;
        sunLight.position.set(10, 60, 15);
        hemiLight.color.setHex(0x99c2db);
        scene.fog.color.setHex(0xcfd7d8);
        rayMat.opacity = 0.06;
      } else if (preset === 'golden') {
        sunLight.color.setHex(0xff9944);
        sunLight.intensity = 2.2;
        sunLight.position.set(60, 14, 30);
        hemiLight.color.setHex(0xb07050);
        scene.fog.color.setHex(0x9d7265);
        rayMat.opacity = 0.18;
      } else if (preset === 'misty') {
        sunLight.color.setHex(0xd0d5d5);
        sunLight.intensity = 1.2;
        sunLight.position.set(30, 40, 20);
        hemiLight.color.setHex(0x738085);
        scene.fog.color.setHex(0x8b979a);
        rayMat.opacity = 0.22;
      }
    }
  };
}
