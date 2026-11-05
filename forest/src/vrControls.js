import * as THREE from 'three';

export class VRControls {
  constructor(renderer, camera, scene, getTerrainHeight) {
    this.renderer = renderer;
    this.camera = camera;
    this.scene = scene;
    this.getTerrainHeight = getTerrainHeight;

    // The Camera Rig (User root)
    this.dolly = new THREE.Group();
    this.dolly.position.set(0, 0, 0);
    this.scene.add(this.dolly);
    this.dolly.add(this.camera);

    // Initial position on the forest path
    const startY = this.getTerrainHeight(0, 5);
    this.dolly.position.set(0, startY + 1.6, 5);

    // Controller arrays
    this.controllers = [];
    this.controllerGrips = [];

    // Movement settings
    this.walkSpeed = 4.2; // meters/sec
    this.snapAngle = Math.PI / 6; // 30 degrees
    this.snapCooldown = false;
    this.smoothTurn = false;

    // Desktop controls fallback state
    this.keys = { forward: false, backward: false, left: false, right: false, sprint: false };
    this.isPointerLocked = false;
    this.euler = new THREE.Euler(0, 0, 0, 'YXZ');

    this.setupControllers();
    this.setupDesktopFallback();
  }

  setupControllers() {
    for (let i = 0; i < 2; i++) {
      // Controller pointer
      const controller = this.renderer.xr.getController(i);
      this.dolly.add(controller);
      this.controllers.push(controller);

      // Visual pointer ray
      const rayGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 0, -3)
      ]);
      const rayMat = new THREE.LineBasicMaterial({
        color: 0x88ccff,
        transparent: true,
        opacity: 0.5
      });
      const ray = new THREE.Line(rayGeo, rayMat);
      ray.name = 'ray';
      controller.add(ray);

      // Grip model (simple sleek controller indicator)
      const grip = this.renderer.xr.getControllerGrip(i);
      const gripGeo = new THREE.CylinderGeometry(0.015, 0.02, 0.12, 12);
      gripGeo.rotateX(Math.PI * 0.25);
      const gripMat = new THREE.MeshStandardMaterial({
        color: 0x222222,
        roughness: 0.4,
        metalness: 0.8
      });
      const gripMesh = new THREE.Mesh(gripGeo, gripMat);
      grip.add(gripMesh);
      this.dolly.add(grip);
      this.controllerGrips.push(grip);
    }
  }

  setupDesktopFallback() {
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = true;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = true;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = true;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = true;
    });

    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') this.keys.forward = false;
      if (e.code === 'KeyS' || e.code === 'ArrowDown') this.keys.backward = false;
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') this.keys.left = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') this.keys.right = false;
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') this.keys.sprint = false;
    });

    const domElement = this.renderer.domElement;
    domElement.addEventListener('click', () => {
      if (!this.renderer.xr.isPresenting) {
        domElement.requestPointerLock();
      }
    });

    document.addEventListener('pointerlockchange', () => {
      this.isPointerLocked = document.pointerLockElement === domElement;
    });

    document.addEventListener('mousemove', (e) => {
      if (this.isPointerLocked && !this.renderer.xr.isPresenting) {
        const movementX = e.movementX || 0;
        const movementY = e.movementY || 0;

        this.euler.setFromQuaternion(this.camera.quaternion);
        this.euler.y -= movementX * 0.0022;
        this.euler.x -= movementY * 0.0022;
        this.euler.x = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, this.euler.x));
        this.camera.quaternion.setFromEuler(this.euler);
      }
    });
  }

  update(delta) {
    if (this.renderer.xr.isPresenting) {
      this.updateVRMovement(delta);
    } else {
      this.updateDesktopMovement(delta);
    }

    // Keep camera dolly clamped to terrain height smoothly
    const groundY = this.getTerrainHeight(this.dolly.position.x, this.dolly.position.z);
    const targetY = groundY + (this.renderer.xr.isPresenting ? 0.0 : 1.6);
    this.dolly.position.y += (targetY - this.dolly.position.y) * 0.15;
  }

  updateVRMovement(delta) {
    const session = this.renderer.xr.getSession();
    if (!session || !session.inputSources) return;

    for (const source of session.inputSources) {
      if (!source.gamepad) continue;

      const axes = source.gamepad.axes;
      // Standard XR gamepad: axes[2] is Thumbstick X, axes[3] is Thumbstick Y
      const stickX = axes[2] !== undefined ? axes[2] : axes[0];
      const stickY = axes[3] !== undefined ? axes[3] : axes[1];

      // LEFT CONTROLLER: Smooth Locomotion
      if (source.handedness === 'left') {
        if (Math.abs(stickX) > 0.1 || Math.abs(stickY) > 0.1) {
          // Get direction headset is looking
          const forward = new THREE.Vector3();
          this.camera.getWorldDirection(forward);
          forward.y = 0;
          forward.normalize();

          const sideways = new THREE.Vector3();
          sideways.crossVectors(new THREE.Vector3(0, 1, 0), forward).normalize();

          const speed = this.walkSpeed * delta;
          const moveVector = new THREE.Vector3()
            .addScaledVector(forward, -stickY * speed)
            .addScaledVector(sideways, -stickX * speed);

          this.dolly.position.add(moveVector);
        }
      }

      // RIGHT CONTROLLER: Snap / Smooth Turning
      if (source.handedness === 'right') {
        if (Math.abs(stickX) > 0.6) {
          if (!this.snapCooldown) {
            const snapDir = stickX > 0 ? -1 : 1;
            this.dolly.rotateY(snapDir * this.snapAngle);
            this.snapCooldown = true;
          }
        } else if (Math.abs(stickX) < 0.2) {
          this.snapCooldown = false;
        }
      }
    }
  }

  updateDesktopMovement(delta) {
    const speed = (this.keys.sprint ? this.walkSpeed * 2.2 : this.walkSpeed) * delta;
    const moveDir = new THREE.Vector3();

    if (this.keys.forward) moveDir.z -= 1;
    if (this.keys.backward) moveDir.z += 1;
    if (this.keys.left) moveDir.x -= 1;
    if (this.keys.right) moveDir.x += 1;

    if (moveDir.lengthSq() > 0) {
      moveDir.normalize();

      // Transform moveDir by camera horizontal yaw
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      forward.y = 0;
      forward.normalize();

      const right = new THREE.Vector3();
      right.crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

      const deltaPos = new THREE.Vector3()
        .addScaledVector(forward, -moveDir.z * speed)
        .addScaledVector(right, moveDir.x * speed);

      this.dolly.position.add(deltaPos);
    }
  }
}
