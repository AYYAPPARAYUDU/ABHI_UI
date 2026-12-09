<div align="center">

# 🌌 ABHI UI (NEXUS3D)

### Interactive 3D WebGL Portfolio, Multi-Agent Command Worlds & Frontend Design Studio

[![Live App](https://img.shields.io/badge/Live%20Demo-abhi--ui.vercel.app-0ea5e9?style=for-the-badge&logo=vercel&logoColor=white)](https://abhi-ui.vercel.app)
[![Angular 22](https://img.shields.io/badge/Angular-22.0-dd0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev)
[![Three.js WebGL](https://img.shields.io/badge/Three.js-WebGL%202.0-111827?style=for-the-badge&logo=threedotjs&logoColor=white)](https://threejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Ayyappa%20Rayudu-0a66c2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/ayyapparayudu/)

**Creator & Frontend Architect:** Ayyappa Rayudu · Junior Software Engineer  
**Live Production URL:** https://abhi-ui.vercel.app

</div>

---

## ✨ Visual Showcase

| Interactive 3D Portfolio (`46,080` Particles) | Quantum Multi-Agent Worlds (`/quantum-worlds`) |
| :---: | :---: |
| ![3D Portfolio Hero](public/assets/showcase/01-portfolio-hero.jpg) | ![Quantum Worlds](public/assets/showcase/03-quantum-worlds.jpg) |

| 4D Spatial & Logistics Twins (`/spatial-4d`) | Component Foundry (`103+` Components) |
| :---: | :---: |
| ![4D Spatial Scenarios](public/assets/showcase/04-spatial-4d.jpg) | ![Component Foundry](public/assets/showcase/09-components.jpg) |

| 3D Animated Characters (`/characters-3d`) | Design Tokens Studio (`/theme-studio`) |
| :---: | :---: |
| ![3D Characters](public/assets/showcase/05-characters-3d.jpg) | ![Design Tokens Studio](public/assets/showcase/12-theme-studio.jpg) |

---

## 🧭 11-Page Platform Architecture

| Route | Module | Key Frontend Capabilities |
| :--- | :--- | :--- |
| `/portfolio` | **Interactive 3D Portfolio** | `46,080`-particle WebGL portrait, 360° OrbitControls, mouse ripple physics, `Portrait` ↔ `Full View` presets, and role telemetry |
| `/quantum-worlds` | **Quantum Multi-Agent Worlds** | 6 live Three.js worlds (*Quantum Core Singularity*, *Hex-Grid Agent Colony*, *THE BRAIN Hub & Spoke*, *3D Agent Office*, *4D Tesseract*, *Cyber Server Citadel*), full-screen modal theater, swarm docking & DP metrics |
| `/spatial-4d` | **4D & Spatial Real-World Scenarios** | Stereographic 4D hypercube & Klein manifold projections, Order-to-Truck logistics simulator, automated warehouse conveyor, orbital satellite link, and interactive sliders |
| `/characters-3d` | **3D Animated Characters & WebXR** | GLTF studio characters with 13 animations (`Wave`, `Dance`, `Run`, `Walk`), Three.js & `@google/model-viewer` WebXR AR support, and 4 studio lighting scenes |
| `/holo-lab` | **3D WebGL Laboratory** | Custom Three.js geometries, particle galaxies, VoiceBot 3D AI Core, PBR torus knots, CSS 3D cards, and live Normal/Advanced mode switching |
| `/dashboards` | **Telemetry Dashboards & Graphs** | Pure SVG trend charts, 2D activity heatmaps, 6-axis capability radar, Desktop/Tablet/Mobile live previewer, and 1-click JSON export |
| `/diagrams` | **Architecture & Workflow Diagrams** | Interactive node-based diagram workspace with cloud/AI workflow presets, synced minimap, Auto Fit-to-View, zoom controls, and SVG/JSON export |
| `/components` | **Component Foundry** | 103+ standalone accessible UI components across buttons, forms, tables, and overlays with responsive viewport previewing and source export |
| `/tech-matrix` | **Interactive Tech Stack Explorer** | Synchronized Cards, Sortable Table, SVG Graphs, and 4D Projection Matrix views across the engineering stack |
| `/dsa-engine` | **Visual Algorithms & DSA Core** | Interactive in-browser visualizations for Trie prefix search, Token Knapsack optimization, and shortest-path algorithms |
| `/theme-studio` | **Design Tokens & Theme Engine** | Real-time CSS custom property engine supporting **Light / Dark mode**, **12 color themes**, **6 surface styles** (*Glassmorphism*, *Neumorphism*, *Cyberpunk HUD*, *Flat Minimal*, *3D Depth*, *Brutalist*), and CSS export |

---

## ⚙️ Frontend Engineering Highlights

- **GPU-Conscious WebGL Lifecycle:** `IntersectionObserver` pauses off-screen 3D canvases automatically, paired with deterministic `dispose()` cleanup across geometries, materials, OrbitControls, and renderers.
- **Theme-Adaptive 3D Rendering:** WebGL scenes dynamically switch between Light mode (`THREE.NormalBlending` + high-contrast palette tokens) and Dark mode additive glow when themes toggle.
- **Angular 22 Standalone & Signals:** Zero heavy UI framework lock-in — lazy-loaded routes (`loadComponent`), Angular Signals, reactive state synchronization, and sub-second static asset delivery on Vercel Edge.

---

## 🚀 Local Development & Build

```bash
# 1. Navigate to the Angular application directory
cd nexus-app

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Start local dev server (http://localhost:4200)
npm start

# 4. Run production build (outputs to dist/abhi-ui/browser)
npm run build

# 5. Run unit tests (Vitest)
npm test
```

---

<div align="center">
Built with precision by <a href="https://www.linkedin.com/in/ayyapparayudu/">Ayyappa Rayudu</a> · Deployed on <a href="https://abhi-ui.vercel.app">Vercel</a>
</div>
