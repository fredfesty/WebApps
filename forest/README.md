# 🌲 Hyper-Realistic Forest Showcase (Meta Quest 3 / Oculus 3)

An interactive, real-time 3D forest scene inspired by **Toni Macaroni's viral "Custom Engine Forest Showcase"** ([YouTube: uR5EvBWxN14](https://www.youtube.com/watch?v=uR5EvBWxN14)), specifically built and optimized for the **Meta Quest 3 (Oculus 3)** using **WebXR (Three.js)**.

---

## 🌟 Highlights & Features

- **Dense Woodland Vegetation**:
  - Towering Scots Pine & Norway Spruce trees with layered needle canopies and furrowed bark.
  - Silver Birch trees with realistic chalk-white peeling bark and horizontal lenticels.
  - Thousands of wild forest grass tufts and lush arching fern fronds.
  - Mossy granite boulders and fallen decaying tree logs.
  - High performance via GPU instancing (`InstancedMesh`) yielding hundreds of thousands of foliage elements at solid 72/90 FPS on Quest 3.
- **Dynamic Wind Shader**:
  - Real-time vertex displacement shader making tree canopies, leaves, ferns, and tall grass ripple and sway naturally in the breeze.
- **Atmospheric Lighting & God Rays**:
  - Piercing volumetric sunbeams (crepuscular rays / god rays) filtering down through gaps in the forest canopy.
  - Realistic multi-altitude atmospheric exponential fog.
  - Floating forest spore & dust mote particles drifting through the sunbeams.
  - 4 mood presets: *Morning Sunlight*, *Misty Canopy*, *Golden Sunset*, and *High Noon*.
- **Procedural 3D Binaural Soundscape**:
  - Built-in Web Audio API synthesizer producing gentle pine canopy wind rustles and woodland bird chirping with spatial pan. Zero external audio file dependencies.
- **In-VR 3D Interactive Signpost**:
  - Interactive wooden signpost stationed at your spawn location. Point your Quest 3 controller laser and pull the trigger to toggle weather, mood, and wind gust intensity directly inside VR.
- **GLB 3D Model Exporter**:
  - One-click button in the interface to export and download the complete 3D scene as a `.glb` binary file for use in Blender, Unity, Godot, or custom Meta Quest Home environments.

---

## 🚀 How to Launch and Experience on Meta Quest 3

### Step 1: Start the Local WebXR Server
You can simply double-click **`start_server.bat`** or run:
```bash
npm run dev
```
The server will start over **HTTPS** (required by Meta Quest Browser for WebXR):
- **Wi-Fi LAN Address:** `https://192.168.1.183:5173`
- **Ethernet LAN Address:** `https://192.168.1.99:5173`
- **Local PC Address:** `https://localhost:5173`

### Step 2: Open in Meta Quest 3
1. Put on your Meta Quest 3 headset (ensure it is connected to the same Wi-Fi network).
2. Open the built-in **Meta Quest Browser**.
3. In the URL address bar, enter:
   ```
   https://192.168.1.183:5173
   ```
4. Since this uses a local development SSL certificate, the browser may display a security notification:
   - Tap **Advanced**, then select **Proceed to 192.168.1.183 (unsafe)**.
5. Tap the glowing **"ENTER VR"** button at the bottom of the page.
6. You are now standing inside the forest!

---

## 🎮 Controls

### Meta Quest 3 Touch Plus Controllers
| Action | Controller Input |
|---|---|
| **Walk & Strafe** | **Left Thumbstick** (Push forward/backward/sideways relative to your gaze) |
| **Turn Left / Right** | **Right Thumbstick** (Comfort Snap-turn 30°) |
| **Interact with Signpost** | Point the blue laser at the 3D buttons on the signpost and pull the **Index Trigger** |

### Desktop / PC Preview Mode (No Headset Needed)
| Action | Input |
|---|---|
| **Look Around** | Click the scene once to lock the mouse cursor, then move mouse |
| **Walk** | **W, A, S, D** or Arrow Keys |
| **Sprint** | Hold **Shift** |
| **Release Mouse** | Press **Escape** |
| **Change Settings** | Use the glassmorphic HUD on the left |

---

## 📁 Project Architecture

```
c:\AI Projects\Oculus Scenes\
├── index.html            # WebXR entry point, HUD controls, Quest 3 instructions
├── vite.config.js        # HTTPS configuration using @vitejs/plugin-basic-ssl
├── package.json          # Dependencies (three, vite, @vitejs/plugin-basic-ssl)
├── start_server.bat      # One-click Windows launcher
└── src/
    ├── main.js           # Scene loop, WebXR manager, camera rig, renderer setup
    ├── terrain.js        # Rolling forest terrain geometry & height sampling math
    ├── vegetation.js     # Instanced Scots pine, birch, ferns, grass, logs & rocks
    ├── atmosphere.js     # God rays, exponential fog, motes & sky lighting
    ├── materials.js      # Procedural PBR canvas textures & GLSL wind vertex shader
    ├── audio.js          # Procedural Web Audio binaural wind & bird synthesizer
    ├── vrControls.js     # Quest 3 6DoF locomotion, snap-turning & terrain clamping
    └── inVrMenu.js       # Interactive 3D in-VR signpost with trigger interaction
```
