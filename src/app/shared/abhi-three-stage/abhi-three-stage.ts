import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild,
  effect,
  inject
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ThemeService } from '../../core/services/theme';

export type AbhiStageMode = 'core' | 'workspace' | 'hub-spoke' | 'agent-office' | 'tesseract-3d' | 'cyber-citadel';

interface AgentPaletteSpec {
  name: string;
  hex: number;
}

const ABHI_AGENT_SPECS: readonly AgentPaletteSpec[] = [
  { name: 'COMMANDER', hex: 0x00f0ff },
  { name: 'SYNTHEX-WEB', hex: 0x10b981 },
  { name: 'MEMORY-RAG', hex: 0xa855f7 },
  { name: 'AEGIS-SEC', hex: 0xf59e0b },
  { name: 'QUANTUM-QA', hex: 0xf24e90 },
  { name: 'OS-WORKER', hex: 0x38bdf8 },
  { name: 'VISION-HUD', hex: 0xf97316 },
  { name: 'NET-MESH', hex: 0x22d3ee },
  { name: 'OPT-ENGINE', hex: 0xeab308 },
  { name: 'LOG-TRACE', hex: 0xec4899 }
];

const HUB_SPOKE_PODS: readonly { name: string; hex: number }[] = [
  { name: 'Operations', hex: 0xf97316 },
  { name: 'Research', hex: 0x06b6d4 },
  { name: 'Scripts', hex: 0xeab308 },
  { name: 'Social', hex: 0xa855f7 },
  { name: 'Creative', hex: 0xec4899 },
  { name: 'Analytics', hex: 0x10b981 },
  { name: 'TRIX Shop', hex: 0xef4444 },
  { name: 'Creators', hex: 0x8b5cf6 }
];

@Component({
  selector: 'app-abhi-three-stage',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="abhi-stage-wrap" #stageWrap>
      <canvas #stageCanvas class="abhi-stage-canvas" [class.is-static]="!interactive"></canvas>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: 100%;
        height: 100%;
      }
      .abhi-stage-wrap {
        position: relative;
        width: 100%;
        height: 100%;
        min-height: 120px;
        overflow: hidden;
      }
      .abhi-stage-canvas {
        display: block;
        width: 100%;
        height: 100%;
        cursor: grab;
      }
      .abhi-stage-canvas.is-static {
        cursor: pointer;
      }
      .abhi-stage-canvas:active {
        cursor: grabbing;
      }
    `
  ],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AbhiThreeStageComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input() mode: AbhiStageMode = 'core';
  @Input() compact = false;
  @Input() autoRotate = true;
  @Input() interactive = true;
  @Input() swarmDeployed = true;
  @Input() energyState: 'IDLE' | 'EXECUTING' | 'LISTENING' | 'VERIFIED' = 'EXECUTING';
  @Input() showStarfield = true;
  @Input() showTethers = true;

  @ViewChild('stageWrap', { static: true }) private stageWrapRef!: ElementRef<HTMLDivElement>;
  @ViewChild('stageCanvas', { static: true }) private stageCanvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);
  private readonly theme = inject(ThemeService);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private themeAccentMaterials: (THREE.LineBasicMaterial | THREE.MeshBasicMaterial)[] = [];
  private lastIsDark = this.theme.getCurrentMeta().isDark;

  constructor() {
    effect(() => {
      const meta = this.theme.getCurrentMeta();
      if (!this.scene) return;
      if (this.lastIsDark !== meta.isDark) {
        this.lastIsDark = meta.isDark;
        this.buildStage();
      } else {
        const accentHex = new THREE.Color(meta.primaryColor).getHex();
        for (const mat of this.themeAccentMaterials) {
          mat.color.setHex(accentHex);
        }
      }
      if (this.scene.fog instanceof THREE.FogExp2) {
        this.scene.fog.color.setHex(meta.isDark ? 0x060912 : 0xf1f5f9);
        this.scene.fog.density = meta.isDark ? (this.compact ? 0.005 : 0.012) : 0.002;
      }
    });
  }

  private scene?: THREE.Scene;
  private camera?: THREE.PerspectiveCamera;
  private renderer?: THREE.WebGLRenderer;
  private controls?: OrbitControls;
  private resizeObserver?: ResizeObserver;
  private intersectionObserver?: IntersectionObserver;
  private isVisibleInViewport = true;
  private rafId: number | null = null;
  private rootGroup?: THREE.Group;

  // Core animation refs
  private corePoints?: THREE.Points;
  private coreBasePos?: Float32Array;
  private innerCoreMesh?: THREE.Mesh;
  private innerRing1?: THREE.Mesh;
  private innerRing2?: THREE.Mesh;
  private starField?: THREE.Points;
  private agentOrbs: { group: THREE.Group; tether: THREE.Line; baseAngle: number }[] = [];
  private synapticMesh?: THREE.LineSegments;

  // Workspace animation refs
  private workspaceHubCore?: THREE.Mesh;
  private workspaceHubRing?: THREE.Mesh;
  private workspaceAgents: { mesh: THREE.Mesh; phase: number; baseY: number }[] = [];
  private rotatingDishes: THREE.Object3D[] = [];

  // Hub-Spoke packet refs
  private hubPackets: { mesh: THREE.Mesh; angle: number; phase: number }[] = [];

  // Tesseract & Citadel refs
  private tesseractLines?: THREE.LineSegments;
  private tesseractVerts4D: [number, number, number, number][] = [];
  private tesseractEdges: [number, number][] = [];
  private citadelPulses: { mesh: THREE.Mesh; phase: number }[] = [];

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.ngZone.runOutsideAngular(() => {
      this.initScene();
      this.buildStage();
      this.startLoop();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.scene) return;
    if (changes['mode']) {
      this.buildStage();
    }
    if (changes['autoRotate'] && this.controls) {
      this.controls.autoRotate = this.autoRotate;
    }
    if (changes['energyState'] && this.innerCoreMesh) {
      (this.innerCoreMesh.material as THREE.MeshBasicMaterial).color.setHex(this.getEnergyColor());
    }
    if (changes['showStarfield'] && this.starField) {
      this.starField.visible = this.showStarfield;
    }
    if (changes['showTethers']) {
      this.agentOrbs.forEach((o) => (o.tether.visible = this.showTethers));
      if (this.synapticMesh) this.synapticMesh.visible = this.showTethers;
    }
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.intersectionObserver?.disconnect();
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    this.clearRootGroup();
    this.renderer?.dispose();
  }

  resetCamera(): void {
    this.setCameraForMode();
  }

  zoomIn(): void {
    if (!this.camera || !this.controls) return;
    const dir = new THREE.Vector3().subVectors(this.controls.target, this.camera.position).normalize();
    this.camera.position.addScaledVector(dir, 3.8);
    this.controls.update();
  }

  zoomOut(): void {
    if (!this.camera || !this.controls) return;
    const dir = new THREE.Vector3().subVectors(this.controls.target, this.camera.position).normalize();
    this.camera.position.addScaledVector(dir, -3.8);
    this.controls.update();
  }

  setCameraPreset(preset: 'overview' | 'top' | 'front' | 'closeup'): void {
    if (!this.camera || !this.controls) return;
    if (preset === 'overview') {
      this.setCameraForMode();
      return;
    }
    if (preset === 'top') {
      this.camera.position.set(0, 36, 0.01);
    } else if (preset === 'front') {
      this.camera.position.set(0, 3.5, 34);
    } else {
      this.camera.position.set(0, 5.5, 15);
    }
    this.controls.target.set(0, this.mode === 'core' ? -1.4 : this.mode === 'workspace' ? -2.8 : 0, 0);
    this.controls.update();
  }

  private getEnergyColor(): number {
    switch (this.energyState) {
      case 'EXECUTING':
        return 0xf43f5e;
      case 'LISTENING':
        return 0x00f0ff;
      case 'VERIFIED':
        return 0x10b981;
      default:
        return 0xf97316;
    }
  }

  private initScene(): void {
    const wrap = this.stageWrapRef.nativeElement;
    const canvas = this.stageCanvasRef.nativeElement;
    const w = wrap.clientWidth || 640;
    const h = wrap.clientHeight || 420;

    const isDark = this.theme.getCurrentMeta().isDark;
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(isDark ? 0x060912 : 0xf1f5f9, isDark ? (this.compact ? 0.005 : 0.012) : 0.002);
    this.camera = new THREE.PerspectiveCamera(46, w / h, 0.1, 1000);
    this.setCameraForMode();

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: !this.compact,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.compact ? 1.5 : 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.setClearColor(0x000000, 0);

    if (this.interactive) {
      this.controls = new OrbitControls(this.camera, canvas);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.06;
      this.controls.enableZoom = true;
      this.controls.enableRotate = true;
      this.controls.enablePan = false;
      this.controls.minDistance = 8;
      this.controls.maxDistance = 64;
      this.controls.autoRotate = this.autoRotate;
      this.controls.autoRotateSpeed = this.compact ? 0.9 : 0.65;
    }

    if (typeof IntersectionObserver !== 'undefined') {
      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          this.isVisibleInViewport = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      this.intersectionObserver.observe(wrap);
    }

    // Exact ABHI ThreeSceneManagerService Lighting
    this.scene.add(new THREE.AmbientLight(0x0284c7, 1.8));
    const p1 = new THREE.PointLight(0x00f0ff, 6.0, 100, 1.5);
    p1.position.set(6, 6, 10);
    this.scene.add(p1);
    const p2 = new THREE.PointLight(0xa855f7, 4.5, 90, 1.5);
    p2.position.set(-6, -5, 8);
    this.scene.add(p2);
    const pCore = new THREE.PointLight(0x00f0ff, 8.0, 40, 2.0);
    pCore.position.set(0, 0, 0);
    this.scene.add(pCore);
    const sun = new THREE.DirectionalLight(0xfffaed, 2.2);
    sun.position.set(16, 26, 16);
    this.scene.add(sun);

    this.resizeObserver = new ResizeObserver(() => {
      const nw = wrap.clientWidth;
      const nh = wrap.clientHeight;
      if (nw > 0 && nh > 0 && this.renderer && this.camera) {
        this.camera.aspect = nw / nh;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(nw, nh);
      }
    });
    this.resizeObserver.observe(wrap);
  }

  private getCameraTargetForMode(): THREE.Vector3 {
    switch (this.mode) {
      case 'core':
        return new THREE.Vector3(0, this.compact ? -1.8 : -1.4, 0);
      case 'workspace':
        return new THREE.Vector3(0, this.compact ? -3.4 : -2.8, 0);
      case 'hub-spoke':
        return new THREE.Vector3(0, 0.2, 0);
      case 'agent-office':
        return new THREE.Vector3(0, -0.2, 0);
      case 'cyber-citadel':
        return new THREE.Vector3(0, -1.6, 0);
      default:
        return new THREE.Vector3(0, 0, 0);
    }
  }

  private setCameraForMode(): void {
    if (!this.camera) return;
    if (this.mode === 'core') {
      this.camera.position.set(0, this.compact ? 11.2 : 12.0, this.compact ? 30.5 : 31.5);
    } else if (this.mode === 'workspace') {
      this.camera.position.set(0, this.compact ? 19.5 : 21.0, this.compact ? 29.0 : 30.5);
    } else if (this.mode === 'hub-spoke') {
      this.camera.position.set(0, this.compact ? 17.5 : 16.5, this.compact ? 23.5 : 22);
    } else if (this.mode === 'agent-office') {
      this.camera.position.set(this.compact ? 11.5 : 14, this.compact ? 11.2 : 13, this.compact ? 13.8 : 16);
    } else if (this.mode === 'tesseract-3d') {
      this.camera.position.set(0, this.compact ? 4.2 : 5.5, this.compact ? 13.2 : 17.5);
    } else if (this.mode === 'cyber-citadel') {
      this.camera.position.set(this.compact ? 10.5 : 0, this.compact ? 9.5 : 8.5, this.compact ? 16.5 : 19.5);
    } else {
      this.camera.position.set(0, 7.5, 18.5);
    }
    const target = this.getCameraTargetForMode();
    this.camera.lookAt(target);
    if (this.controls) {
      this.controls.target.copy(target);
      this.controls.update();
    }
  }

  private clearRootGroup(): void {
    this.themeAccentMaterials = [];
    this.agentOrbs = [];
    this.workspaceAgents = [];
    this.rotatingDishes = [];
    this.hubPackets = [];
    this.citadelPulses = [];
    this.corePoints = undefined;
    this.coreBasePos = undefined;
    this.innerCoreMesh = undefined;
    this.innerRing1 = undefined;
    this.innerRing2 = undefined;
    this.starField = undefined;
    this.synapticMesh = undefined;
    this.workspaceHubCore = undefined;
    this.workspaceHubRing = undefined;
    this.tesseractLines = undefined;

    if (this.rootGroup && this.scene) {
      this.rootGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Points).isPoints || (obj as THREE.Line).isLine) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material?.dispose();
        }
      });
      this.scene.remove(this.rootGroup);
      this.rootGroup = undefined;
    }
  }

  private buildStage(): void {
    if (!this.scene) return;
    this.clearRootGroup();
    this.rootGroup = new THREE.Group();
    this.setCameraForMode();

    this.addStarfield(this.rootGroup);

    switch (this.mode) {
      case 'core':
        this.buildAbhiCore(this.rootGroup);
        break;
      case 'workspace':
        this.buildAbhiHexWorkspace(this.rootGroup);
        break;
      case 'hub-spoke':
        this.buildHubSpokeWorld(this.rootGroup);
        break;
      case 'agent-office':
        this.buildAgentOfficeWorld(this.rootGroup);
        break;
      case 'tesseract-3d':
        this.buildTesseractWorld(this.rootGroup);
        break;
      case 'cyber-citadel':
        this.buildCyberCitadelWorld(this.rootGroup);
        break;
    }
    this.scene.add(this.rootGroup);
  }

  private addStarfield(group: THREE.Group): void {
    const isDark = this.theme.getCurrentMeta().isDark;
    const count = this.compact ? 420 : 900;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 95;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 55;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 95;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.starField = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: isDark ? 0x94a3b8 : 0x64748b, size: 0.14, transparent: true, opacity: isDark ? 0.45 : 0.35 })
    );
    this.starField.visible = this.showStarfield;
    group.add(this.starField);
  }

  // =========================================================================
  // 1. ABHI QUANTUM ARC REACTOR CORE (Image 1 Fidelity)
  // =========================================================================
  private buildAbhiCore(group: THREE.Group): void {
    const isDark = this.theme.getCurrentMeta().isDark;
    const wireCyan = isDark ? 0x00f0ff : 0x0284c7;
    const skyCyan = isDark ? 0x38bdf8 : 0x0369a1;
    const baseGeo = new THREE.CylinderGeometry(13.5, 14.5, 0.4, 6);
    const baseMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x11213b : 0x1e293b,
      roughness: 0.28,
      metalness: 0.62,
      emissive: 0x06111f,
      emissiveIntensity: 0.14
    });
    const baseDais = new THREE.Mesh(baseGeo, baseMat);
    baseDais.position.y = -5.8;
    group.add(baseDais);

    const themeHex = new THREE.Color(this.theme.getCurrentMeta().primaryColor).getHex();
    const baseEdgesMat = new THREE.LineBasicMaterial({ color: themeHex, transparent: true, opacity: isDark ? 0.42 : 0.72 });
    this.themeAccentMaterials.push(baseEdgesMat);
    const baseEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(baseGeo),
      baseEdgesMat
    );
    baseEdges.position.y = -5.8;
    group.add(baseEdges);

    const stepGeo = new THREE.CylinderGeometry(8.5, 9.2, 0.35, 6);
    const stepMesh = new THREE.Mesh(stepGeo, baseMat);
    stepMesh.position.y = -5.45;
    group.add(stepMesh);

    const stepEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(stepGeo),
      new THREE.LineBasicMaterial({ color: skyCyan, transparent: true, opacity: isDark ? 0.42 : 0.65 })
    );
    stepEdges.position.y = -5.45;
    group.add(stepEdges);

    // Concentric Ground Radar Rings
    const radarPts: THREE.Vector3[] = [];
    [3.5, 6.2, 9.8, 12.8].forEach((r) => {
      for (let i = 0; i < 48; i++) {
        const a1 = (i / 48) * Math.PI * 2;
        const a2 = ((i + 1) / 48) * Math.PI * 2;
        radarPts.push(
          new THREE.Vector3(Math.cos(a1) * r, -5.74, Math.sin(a1) * r),
          new THREE.Vector3(Math.cos(a2) * r, -5.74, Math.sin(a2) * r)
        );
      }
    });
    group.add(
      new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(radarPts),
        new THREE.LineBasicMaterial({ color: skyCyan, transparent: true, opacity: isDark ? 0.2 : 0.34 })
      )
    );

    // Central 3,200-Dot Fibonacci Quantum Sphere (Theme-Adaptive Blending)
    const dotCount = this.compact ? 1600 : 3200;
    const dotPos = new Float32Array(dotCount * 3);
    const dotColors = new Float32Array(dotCount * 3);
    const goldenRatio = (1 + Math.sqrt(5)) / 2;
    const sphereR = 3.8;

    for (let i = 0; i < dotCount; i++) {
      const theta = (2 * Math.PI * i) / goldenRatio;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / dotCount);
      const x = sphereR * Math.sin(phi) * Math.cos(theta);
      const y = sphereR * Math.sin(phi) * Math.sin(theta);
      const z = sphereR * Math.cos(phi);

      dotPos[i * 3] = x;
      dotPos[i * 3 + 1] = y;
      dotPos[i * 3 + 2] = z;

      const cGrad = (y + sphereR) / (sphereR * 2);
      if (isDark) {
        dotColors[i * 3] = 0.1 + cGrad * 0.8;
        dotColors[i * 3 + 1] = 0.85 + cGrad * 0.15;
        dotColors[i * 3 + 2] = 1.0;
      } else {
        dotColors[i * 3] = 0.05 + cGrad * 0.65;
        dotColors[i * 3 + 1] = 0.18 + (1 - cGrad) * 0.35;
        dotColors[i * 3 + 2] = 0.72 + (1 - cGrad) * 0.25;
      }
    }
    this.coreBasePos = new Float32Array(dotPos);
    const dotGeo = new THREE.BufferGeometry();
    dotGeo.setAttribute('position', new THREE.BufferAttribute(dotPos, 3));
    dotGeo.setAttribute('color', new THREE.BufferAttribute(dotColors, 3));
    this.corePoints = new THREE.Points(
      dotGeo,
      new THREE.PointsMaterial({
        size: isDark ? 0.13 : 0.17,
        vertexColors: true,
        transparent: true,
        opacity: isDark ? 0.9 : 0.94,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending
      })
    );
    this.corePoints.position.y = 0.7;
    this.corePoints.frustumCulled = false;
    group.add(this.corePoints);

    // Radiant Arc Singularity + Atmospheric Plasma Corona Shell
    this.innerCoreMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.6, 32, 32),
      new THREE.MeshBasicMaterial({ color: this.getEnergyColor(), transparent: true, opacity: 0.94 })
    );
    this.innerCoreMesh.position.y = 0.7;
    group.add(this.innerCoreMesh);

    const corona = new THREE.Mesh(
      new THREE.SphereGeometry(2.1, 32, 32),
      new THREE.MeshBasicMaterial({
        color: wireCyan,
        transparent: true,
        opacity: isDark ? 0.25 : 0.18,
        blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending
      })
    );
    corona.position.y = 0.7;
    group.add(corona);

    // 4 Concentric Calibrated Precision Arcs (ABHI HUD Dial) + 72 Azimuth Tick Marks
    const hudDialGroup = new THREE.Group();
    hudDialGroup.position.y = 0.7;
    const segMat = new THREE.MeshBasicMaterial({
      color: wireCyan,
      transparent: true,
      opacity: isDark ? 0.72 : 0.8,
      blending: isDark ? THREE.AdditiveBlending : THREE.NormalBlending,
      side: THREE.DoubleSide
    });
    for (let i = 0; i < 4; i++) {
      const arc = new THREE.Mesh(
        new THREE.RingGeometry(2.35, 2.55, 32, 1, i * (Math.PI / 2), Math.PI * 0.35),
        segMat
      );
      hudDialGroup.add(arc);
    }
    const tickPts: THREE.Vector3[] = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const rIn = 2.75;
      const rOut = i % 6 === 0 ? 3.05 : 2.9;
      tickPts.push(
        new THREE.Vector3(Math.cos(a) * rIn, Math.sin(a) * rIn, 0),
        new THREE.Vector3(Math.cos(a) * rOut, Math.sin(a) * rOut, 0)
      );
    }
    hudDialGroup.add(
      new THREE.LineSegments(
        new THREE.BufferGeometry().setFromPoints(tickPts),
        new THREE.LineBasicMaterial({ color: wireCyan, transparent: true, opacity: isDark ? 0.45 : 0.6 })
      )
    );
    group.add(hudDialGroup);

    this.innerRing1 = new THREE.Mesh(
      new THREE.TorusGeometry(2.6, 0.1, 12, 64, Math.PI * 1.35),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: isDark ? 0.58 : 0.8 })
    );
    this.innerRing1.position.y = 0.7;
    group.add(this.innerRing1);

    this.innerRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(4.25, 0.045, 10, 64),
      new THREE.MeshBasicMaterial({ color: wireCyan, transparent: true, opacity: isDark ? 0.32 : 0.65 })
    );
    this.innerRing2.position.y = 0.7;
    this.innerRing2.rotation.x = Math.PI / 2.6;
    group.add(this.innerRing2);

    // 10 Metallic Hexagonal Pedestals + Glossy Domes + Orbiting Quantum-Dot Spheres
    const padRadius = 9.8;
    const padGeo = new THREE.CylinderGeometry(2.15, 2.45, 0.35, 6);
    const domeGeo = new THREE.SphereGeometry(0.72, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.5);

    ABHI_AGENT_SPECS.forEach((agent, idx) => {
      const angle = (idx / ABHI_AGENT_SPECS.length) * Math.PI * 2;
      const px = Math.cos(angle) * padRadius;
      const pz = Math.sin(angle) * padRadius;

      const pod = new THREE.Group();
      pod.position.set(px, -5.0, pz);

      pod.add(new THREE.Mesh(padGeo, baseMat));
      pod.add(
        new THREE.LineSegments(
          new THREE.EdgesGeometry(padGeo),
          new THREE.LineBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.45 })
        )
      );

      const dome = new THREE.Mesh(
        domeGeo,
        new THREE.MeshStandardMaterial({ color: 0x090e1a, roughness: 0.18, metalness: 0.92 })
      );
      dome.position.y = 0.18;
      pod.add(dome);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.88, 0.05, 8, 28),
        new THREE.MeshBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.85 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.22;
      pod.add(ring);

      const colMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.4, 0.4, 1.35, 16, 1, true),
        new THREE.MeshBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.14, side: THREE.DoubleSide })
      );
      colMesh.position.y = 0.88;
      pod.add(colMesh);

      [-1.12, 1.12].forEach((offset) => {
        const pylon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 1.35, 6),
          new THREE.MeshBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.72 })
        );
        pylon.position.set(offset, 0.85, 0);
        pod.add(pylon);
      });
      group.add(pod);

      // Orbiting Mini Quantum-Dot Sphere
      const orbGroup = new THREE.Group();
      const orbR = 11.2;
      const ox = Math.cos(angle) * orbR;
      const oz = Math.sin(angle) * orbR;
      orbGroup.position.set(ox, 0.7, oz);

      const miniCount = 96;
      const miniPos = new Float32Array(miniCount * 3);
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let m = 0; m < miniCount; m++) {
        const my = 1 - (m / (miniCount - 1)) * 2;
        const mr = Math.sqrt(Math.max(0, 1 - my * my));
        const mTheta = goldenAngle * m;
        miniPos[m * 3] = Math.cos(mTheta) * mr * 0.82;
        miniPos[m * 3 + 1] = my * 0.82;
        miniPos[m * 3 + 2] = Math.sin(mTheta) * mr * 0.82;
      }
      const miniGeo = new THREE.BufferGeometry();
      miniGeo.setAttribute('position', new THREE.BufferAttribute(miniPos, 3));
      orbGroup.add(
        new THREE.Points(
          miniGeo,
          new THREE.PointsMaterial({ color: agent.hex, size: 0.085, transparent: true, opacity: 0.92 })
        )
      );

      orbGroup.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.4, 14, 14),
          new THREE.MeshBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.85 })
        )
      );

      const r1 = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.03, 8, 32),
        new THREE.MeshBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.7 })
      );
      r1.rotation.x = Math.PI / 3;
      orbGroup.add(r1);

      const r2 = new THREE.Mesh(
        new THREE.TorusGeometry(1.14, 0.02, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
      );
      r2.rotation.y = Math.PI / 3;
      orbGroup.add(r2);

      const diamond = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.2, 0),
        new THREE.MeshBasicMaterial({ color: agent.hex })
      );
      diamond.position.y = 1.55;
      orbGroup.add(diamond);

      group.add(orbGroup);

      const tetherGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0.7, 0),
        new THREE.Vector3(ox, 0.7, oz)
      ]);
      const tether = new THREE.Line(
        tetherGeo,
        new THREE.LineBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.28 })
      );
      tether.frustumCulled = false;
      tether.visible = this.showTethers;
      group.add(tether);

      this.agentOrbs.push({ group: orbGroup, tether, baseAngle: angle });
    });

    const synPts = new Float32Array(ABHI_AGENT_SPECS.length * 6);
    const synGeo = new THREE.BufferGeometry();
    synGeo.setAttribute('position', new THREE.BufferAttribute(synPts, 3));
    this.synapticMesh = new THREE.LineSegments(
      synGeo,
      new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.2 })
    );
    this.synapticMesh.frustumCulled = false;
    this.synapticMesh.visible = this.showTethers;
    group.add(this.synapticMesh);
  }

  // =========================================================================
  // 2. ABHI 37-TILE HEX COLONY WORKSPACE (Image 4 Fidelity)
  // =========================================================================
  private buildAbhiHexWorkspace(group: THREE.Group): void {
    const hexRadius = 3.5;
    const hexHeight = 0.5;
    const baseHexGeo = new THREE.CylinderGeometry(hexRadius * 0.96, hexRadius, hexHeight, 6);
    const tileMat = new THREE.MeshStandardMaterial({
      color: 0x0b1220,
      roughness: 0.45,
      metalness: 0.55,
      emissive: 0x060a14,
      emissiveIntensity: 0.18
    });
    const themeHex = new THREE.Color(this.theme.getCurrentMeta().primaryColor).getHex();
    const edgeMat = new THREE.LineBasicMaterial({ color: themeHex, transparent: true, opacity: 0.36 });
    this.themeAccentMaterials.push(edgeMat);

    const hexCoords: { q: number; r: number }[] = [];
    for (let q = -3; q <= 3; q++) {
      const r1 = Math.max(-3, -q - 3);
      const r2 = Math.min(3, -q + 3);
      for (let r = r1; r <= r2; r++) hexCoords.push({ q, r });
    }

    const solarCoords = new Set(['-2,-1', '2,-3', '-1,3', '3,0']);
    const cargoCoords = new Set(['0,-3', '3,-2', '-3,2', '0,3']);
    const landingCoords = new Set(['-3,1', '2,1']);
    const capacitorCoords = new Set(['-1,-2', '1,2']);

    hexCoords.forEach((coord) => {
      const x = hexRadius * Math.sqrt(3) * (coord.q + coord.r / 2);
      const z = hexRadius * (3 / 2) * coord.r;
      const dist = Math.sqrt(x * x + z * z);
      const y = -4.2 - Math.min(1.0, dist * 0.035);

      const tile = new THREE.Mesh(baseHexGeo, tileMat);
      tile.position.set(x, y, z);
      group.add(tile);

      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(baseHexGeo), edgeMat);
      edges.position.set(x, y, z);
      group.add(edges);

      const key = `${coord.q},${coord.r}`;
      if (solarCoords.has(key)) {
        [-0.85, 0.85].forEach((sx) => {
          const panel = new THREE.Mesh(
            new THREE.BoxGeometry(1.15, 0.06, 0.78),
            new THREE.MeshStandardMaterial({ color: 0x071e3d, metalness: 0.9, roughness: 0.2 })
          );
          panel.position.set(x + sx, y + 0.8, z);
          panel.rotation.x = -Math.PI * 0.18;
          group.add(panel);
          const grid = new THREE.Mesh(
            new THREE.PlaneGeometry(1.1, 0.72),
            new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.35 })
          );
          grid.position.set(x + sx, y + 0.84, z);
          grid.rotation.x = -Math.PI * 0.18;
          group.add(grid);
        });
      } else if (cargoCoords.has(key)) {
        const c1 = new THREE.Mesh(
          new THREE.BoxGeometry(0.75, 0.52, 0.9),
          new THREE.MeshStandardMaterial({ color: 0x991b1b, metalness: 0.75, roughness: 0.35 })
        );
        c1.position.set(x - 0.5, y + 0.51, z);
        const c2 = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.45, 0.75),
          new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.75, roughness: 0.35 })
        );
        c2.position.set(x + 0.45, y + 0.48, z + 0.2);
        group.add(c1, c2);
      } else if (landingCoords.has(key)) {
        [1.9, 1.1].forEach((r, idx) => {
          const padRing = new THREE.Mesh(
            new THREE.RingGeometry(r - 0.14, r, 32),
            new THREE.MeshBasicMaterial({
              color: idx === 0 ? 0xf43f5e : 0xffffff,
              side: THREE.DoubleSide,
              transparent: true,
              opacity: 0.7
            })
          );
          padRing.rotation.x = -Math.PI / 2;
          padRing.position.set(x, y + hexHeight * 0.52, z);
          group.add(padRing);
        });
      } else if (capacitorCoords.has(key)) {
        const coil = new THREE.Mesh(
          new THREE.CylinderGeometry(0.42, 0.42, 1.0, 16),
          new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.2 })
        );
        coil.position.set(x, y + 0.75, z);
        group.add(coil);
        [0.45, 0.75, 1.05].forEach((ry) => {
          const tor = new THREE.Mesh(
            new THREE.TorusGeometry(0.55, 0.04, 8, 24),
            new THREE.MeshBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.65 })
          );
          tor.rotation.x = Math.PI / 2;
          tor.position.set(x, y + ry, z);
          group.add(tor);
        });
      }
    });

    // Central Dark Command Hub Pedestal + Crimson Dome + Spinning Wireframe Core
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 3.0, 0.9, 6),
      new THREE.MeshStandardMaterial({ color: 0x070a12, metalness: 0.88, roughness: 0.2 })
    );
    hub.position.set(0, -3.7, 0);
    group.add(hub);

    const hubDome = new THREE.Mesh(
      new THREE.SphereGeometry(1.45, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshBasicMaterial({ color: 0x991b1b, transparent: true, opacity: 0.22 })
    );
    hubDome.position.set(0, -3.25, 0);
    group.add(hubDome);

    this.workspaceHubCore = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.85, 1),
      new THREE.MeshBasicMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.92 })
    );
    this.workspaceHubCore.position.set(0, -2.35, 0);
    group.add(this.workspaceHubCore);

    this.workspaceHubRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.04, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.5 })
    );
    this.workspaceHubRing.rotation.x = Math.PI / 2.3;
    this.workspaceHubRing.position.set(0, -2.35, 0);
    group.add(this.workspaceHubRing);

    // 10 Darker Translucent Colored Hex Stations
    const stationGeo = new THREE.CylinderGeometry(2.15, 2.4, 0.4, 6);
    ABHI_AGENT_SPECS.forEach((agent, idx) => {
      const angle = (idx / ABHI_AGENT_SPECS.length) * Math.PI * 2;
      const sx = Math.cos(angle) * 8.4;
      const sz = Math.sin(angle) * 8.4;
      const sy = -3.95;

      const station = new THREE.Mesh(
        stationGeo,
        new THREE.MeshStandardMaterial({
          color: agent.hex,
          emissive: agent.hex,
          emissiveIntensity: 0.14,
          roughness: 0.35,
          metalness: 0.55,
          transparent: true,
          opacity: 0.45
        })
      );
      station.position.set(sx, sy, sz);
      group.add(station);

      const sEdges = new THREE.LineSegments(
        new THREE.EdgesGeometry(stationGeo),
        new THREE.LineBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.85 })
      );
      sEdges.position.set(sx, sy, sz);
      group.add(sEdges);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(1.1, 1.24, 24),
        new THREE.MeshBasicMaterial({ color: agent.hex, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(sx, sy + 0.22, sz);
      group.add(ring);

      if (idx % 3 === 0) {
        const dishPivot = new THREE.Group();
        dishPivot.position.set(sx + 0.55, sy + 1.0, sz - 0.35);
        const dish = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.45),
          new THREE.MeshBasicMaterial({ color: agent.hex, wireframe: true, transparent: true, opacity: 0.72 })
        );
        dish.rotation.x = Math.PI * 0.75;
        dishPivot.add(dish);
        group.add(dishPivot);
        this.rotatingDishes.push(dishPivot);
      } else if (idx % 3 === 1) {
        [-0.3, 0.3].forEach((rx) => {
          const rack = new THREE.Mesh(
            new THREE.BoxGeometry(0.42, 1.25, 0.42),
            new THREE.MeshStandardMaterial({ color: 0x090d16, metalness: 0.88, roughness: 0.25 })
          );
          rack.position.set(sx + 0.55 + rx, sy + 0.8, sz - 0.35);
          group.add(rack);
        });
      } else {
        const cone = new THREE.Mesh(
          new THREE.ConeGeometry(0.65, 1.35, 16, 1, true),
          new THREE.MeshBasicMaterial({ color: agent.hex, transparent: true, opacity: 0.22, side: THREE.DoubleSide })
        );
        cone.rotation.x = Math.PI;
        cone.position.set(sx + 0.45, sy + 0.95, sz - 0.35);
        group.add(cone);
      }

      const agentMesh = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.28, 0.45, 6, 12),
        new THREE.MeshStandardMaterial({ color: agent.hex, emissive: agent.hex, emissiveIntensity: 0.32 })
      );
      agentMesh.position.set(sx - 0.45, sy + 0.65, sz + 0.2);
      group.add(agentMesh);

      this.workspaceAgents.push({ mesh: agentMesh, phase: idx * 0.7, baseY: sy + 0.65 });
    });
  }

  // =========================================================================
  // 3. ABHI HUB-AND-SPOKE ("THE BRAIN" + 8 TRANSLUCENT PODS — Image 5)
  // =========================================================================
  private buildHubSpokeWorld(group: THREE.Group): void {
    const isDark = this.theme.getCurrentMeta().isDark;
    const wireCyan = isDark ? 0x00f0ff : 0x0284c7;
    // Central Dark Circular Hub ("THE BRAIN")
    const hubDisk = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.4, 0.45, 48),
      new THREE.MeshStandardMaterial({ color: isDark ? 0x0b1220 : 0x1e293b, metalness: 0.85, roughness: 0.25 })
    );
    hubDisk.position.y = -0.2;
    group.add(hubDisk);

    [3.5, 4.3, 5.0].forEach((r, idx) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.05, r, 64),
        new THREE.MeshBasicMaterial({
          color: wireCyan,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: (isDark ? 0.65 : 0.78) - idx * 0.16
        })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.04;
      group.add(ring);
    });

    // 8 Mini Agent Figures around Central Brain
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const fig = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.18, 0.42, 6, 10),
        new THREE.MeshStandardMaterial({ color: HUB_SPOKE_PODS[i].hex, emissive: HUB_SPOKE_PODS[i].hex, emissiveIntensity: 0.35 })
      );
      fig.position.set(Math.cos(a) * 2.35, 0.35, Math.sin(a) * 2.35);
      group.add(fig);
    }

    // 8 Translucent Colored Office Pods + Radial Dashed Links + Traveling Packets
    const podDist = 11.2;
    HUB_SPOKE_PODS.forEach((pod, idx) => {
      const angle = (idx / HUB_SPOKE_PODS.length) * Math.PI * 2 - Math.PI / 2;
      const px = Math.cos(angle) * podDist;
      const pz = Math.sin(angle) * podDist;

      const podGroup = new THREE.Group();
      podGroup.position.set(px, 0, pz);

      // Floor Pad
      const floor = new THREE.Mesh(
        new THREE.BoxGeometry(3.6, 0.22, 3.6),
        new THREE.MeshStandardMaterial({ color: pod.hex, emissive: pod.hex, emissiveIntensity: 0.22, roughness: 0.4 })
      );
      floor.position.y = -0.1;
      podGroup.add(floor);

      // Translucent Glass Walls (Back + Left + Right)
      const wallMat = new THREE.MeshBasicMaterial({
        color: pod.hex,
        transparent: true,
        opacity: 0.16,
        side: THREE.DoubleSide
      });
      const backWall = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.7), wallMat);
      backWall.position.set(0, 0.85, -1.8);
      const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.7), wallMat);
      leftWall.rotation.y = Math.PI / 2;
      leftWall.position.set(-1.8, 0.85, 0);
      const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.7), wallMat);
      rightWall.rotation.y = Math.PI / 2;
      rightWall.position.set(1.8, 0.85, 0);
      podGroup.add(backWall, leftWall, rightWall);

      // Desk + Glowing Cyan Monitor
      const desk = new THREE.Mesh(
        new THREE.BoxGeometry(1.7, 0.18, 0.85),
        new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 })
      );
      desk.position.set(0, 0.42, 0);
      podGroup.add(desk);

      const monitor = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.48, 0.06),
        new THREE.MeshBasicMaterial({ color: wireCyan })
      );
      monitor.position.set(0, 0.78, -0.15);
      podGroup.add(monitor);

      // 2 Agent Figures in Pod
      [-0.45, 0.45].forEach((ox) => {
        const ag = new THREE.Mesh(
          new THREE.CapsuleGeometry(0.14, 0.36, 6, 10),
          new THREE.MeshStandardMaterial({ color: 0x334155 })
        );
        ag.position.set(ox, 0.36, 0.65);
        podGroup.add(ag);
      });

      group.add(podGroup);

      // Radial Energy Line + Moving Data Packet
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(Math.cos(angle) * 3.5, 0.08, Math.sin(angle) * 3.5),
        new THREE.Vector3(Math.cos(angle) * 9.2, 0.08, Math.sin(angle) * 9.2)
      ]);
      group.add(
        new THREE.Line(
          lineGeo,
          new THREE.LineBasicMaterial({ color: pod.hex, transparent: true, opacity: 0.6 })
        )
      );

      const packet = new THREE.Mesh(
        new THREE.SphereGeometry(0.22, 12, 12),
        new THREE.MeshBasicMaterial({ color: pod.hex })
      );
      group.add(packet);
      this.hubPackets.push({ mesh: packet, angle, phase: idx * 0.85 });
    });
  }

  // =========================================================================
  // 4. ABHI 3D AGENT OFFICE WORKSPACE (5 Autonomous Desks + Holo Table)
  // =========================================================================
  private buildAgentOfficeWorld(group: THREE.Group): void {
    const isDark = this.theme.getCurrentMeta().isDark;
    const floor = new THREE.GridHelper(22, 22, isDark ? 0x38bdf8 : 0x0284c7, isDark ? 0x1e293b : 0x94a3b8);
    floor.position.y = -1.2;
    group.add(floor);

    // Central Holographic Conference Table
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 2.4, 0.25, 32),
      new THREE.MeshStandardMaterial({ color: isDark ? 0x0f172a : 0x1e293b, metalness: 0.8, roughness: 0.25 })
    );
    table.position.y = -0.35;
    group.add(table);

    this.workspaceHubCore = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.7, 0),
      new THREE.MeshBasicMaterial({ color: isDark ? 0x00f0ff : 0x0284c7, wireframe: true })
    );
    this.workspaceHubCore.position.y = 0.75;
    group.add(this.workspaceHubCore);

    const officeDesks = [
      { x: -5.5, z: -5.2, hex: 0xf97316 },
      { x: 5.5, z: -5.2, hex: 0x10b981 },
      { x: -6.2, z: 2.2, hex: 0x38bdf8 },
      { x: 6.2, z: 2.2, hex: 0xf43f5e },
      { x: 0, z: 6.5, hex: 0xa855f7 }
    ];

    officeDesks.forEach((d, idx) => {
      const deskPad = new THREE.Mesh(
        new THREE.BoxGeometry(2.8, 0.16, 1.8),
        new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.5 })
      );
      deskPad.position.set(d.x, -0.5, d.z);
      group.add(deskPad);

      const screen = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 0.75, 0.08),
        new THREE.MeshBasicMaterial({ color: d.hex })
      );
      screen.position.set(d.x, 0.15, d.z - 0.55);
      group.add(screen);

      const agent = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.28, 0.55, 6, 12),
        new THREE.MeshStandardMaterial({ color: d.hex, emissive: d.hex, emissiveIntensity: 0.35 })
      );
      agent.position.set(d.x, -0.1, d.z + 0.55);
      group.add(agent);
      this.workspaceAgents.push({ mesh: agent, phase: idx * 1.1, baseY: -0.1 });
    });
  }

  // =========================================================================
  // 5 & 6. 4D TESSERACT ORBITAL & CYBER SERVER CITADEL
  // =========================================================================
  private buildTesseractWorld(group: THREE.Group): void {
    const isDark = this.theme.getCurrentMeta().isDark;
    const themeHex = new THREE.Color(this.theme.getCurrentMeta().primaryColor).getHex();
    this.tesseractVerts4D = [];
    this.tesseractEdges = [];
    for (let i = 0; i < 16; i++) {
      this.tesseractVerts4D.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1]);
    }
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const diff = i ^ j;
        if (diff !== 0 && (diff & (diff - 1)) === 0) this.tesseractEdges.push([i, j]);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.tesseractEdges.length * 6), 3));
    this.tesseractLines = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: isDark ? 0x00f0ff : 0x0284c7, transparent: true, opacity: isDark ? 0.9 : 0.96 })
    );
    this.tesseractLines.frustumCulled = false;
    group.add(this.tesseractLines);

    const ringMat = new THREE.MeshBasicMaterial({ color: themeHex, transparent: true, opacity: isDark ? 0.45 : 0.65 });
    this.themeAccentMaterials.push(ringMat);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.8, 0.06, 10, 64),
      ringMat
    );
    ring.rotation.x = Math.PI / 2.2;
    group.add(ring);
  }

  private buildCyberCitadelWorld(group: THREE.Group): void {
    const isDark = this.theme.getCurrentMeta().isDark;
    const grid = new THREE.GridHelper(28, 28, isDark ? 0x00f0ff : 0x0284c7, isDark ? 0x1e293b : 0x94a3b8);
    grid.position.y = -3.5;
    group.add(grid);

    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        const h = 1.6 + ((Math.abs(x) + Math.abs(z)) % 3) * 1.4 + (x === 0 && z === 0 ? 2.6 : 0);
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(1.5, h, 1.5),
          new THREE.MeshStandardMaterial({
            color: x === 0 && z === 0 ? 0x0f172a : (isDark ? 0x11213b : 0x1e293b),
            metalness: 0.7,
            roughness: 0.3
          })
        );
        tower.position.set(x * 3.4, -3.5 + h / 2, z * 3.4);
        group.add(tower);

        const color = x === 0 && z === 0 ? 0xf24e90 : (isDark ? 0x00f0ff : 0x0284c7);
        const cap = new THREE.Mesh(
          new THREE.BoxGeometry(1.56, 0.14, 1.56),
          new THREE.MeshBasicMaterial({ color })
        );
        cap.position.set(x * 3.4, -3.5 + h + 0.06, z * 3.4);
        group.add(cap);
        this.citadelPulses.push({ mesh: cap, phase: (x + z) * 0.6 });
      }
    }
  }

  private startLoop(): void {
    const start = performance.now();
    const tick = (now: number) => {
      this.rafId = requestAnimationFrame(tick);
      if (!this.isVisibleInViewport) return;
      const t = (now - start) * 0.001;
      if (!this.controls && this.autoRotate && this.rootGroup) {
        this.rootGroup.rotation.y = t * 0.14;
      }

      if (this.starField) this.starField.rotation.y = t * 0.02;

      if (this.corePoints && this.coreBasePos) {
        this.corePoints.rotation.y = t * 0.22;
        const posAttr = this.corePoints.geometry.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < posAttr.count; i++) {
          const bx = this.coreBasePos[i * 3];
          const by = this.coreBasePos[i * 3 + 1];
          const bz = this.coreBasePos[i * 3 + 2];
          const wave = 1 + 0.012 * Math.sin(t * 2.6 + by * 1.2);
          posAttr.setXYZ(i, bx * wave, by * wave, bz * wave);
        }
        posAttr.needsUpdate = true;
      }
      if (this.innerCoreMesh) this.innerCoreMesh.scale.setScalar(1 + Math.sin(t * 3.0) * 0.05);
      if (this.innerRing1) {
        this.innerRing1.rotation.z = t * 0.8;
        this.innerRing1.rotation.x = t * 0.45;
      }
      if (this.innerRing2) this.innerRing2.rotation.z = -t * 0.5;

      if (this.agentOrbs.length > 0) {
        const r = this.swarmDeployed ? 11.2 : 4.3;
        this.agentOrbs.forEach((item, idx) => {
          const ang = item.baseAngle + t * 0.2;
          const ox = Math.cos(ang) * r;
          const oz = Math.sin(ang) * r;
          const oy = 0.7 + Math.sin(t * 2.0 + idx) * 0.3;
          item.group.position.set(ox, oy, oz);
          item.group.rotation.y = t * 1.2;

          const posAttr = item.tether.geometry.getAttribute('position') as THREE.BufferAttribute;
          posAttr.setXYZ(1, ox, oy, oz);
          posAttr.needsUpdate = true;
        });

        if (this.synapticMesh) {
          const synAttr = this.synapticMesh.geometry.getAttribute('position') as THREE.BufferAttribute;
          for (let i = 0; i < this.agentOrbs.length; i++) {
            const p1 = this.agentOrbs[i].group.position;
            const p2 = this.agentOrbs[(i + 1) % this.agentOrbs.length].group.position;
            synAttr.setXYZ(i * 2, p1.x, p1.y, p1.z);
            synAttr.setXYZ(i * 2 + 1, p2.x, p2.y, p2.z);
          }
          synAttr.needsUpdate = true;
        }
      }

      if (this.workspaceHubCore) {
        this.workspaceHubCore.rotation.y = t * 0.7;
        this.workspaceHubCore.rotation.x = t * 0.4;
      }
      if (this.workspaceHubRing) this.workspaceHubRing.rotation.z = t * 0.5;
      this.rotatingDishes.forEach((d, idx) => (d.rotation.y = t * 0.9 + idx));
      this.workspaceAgents.forEach((ag) => {
        ag.mesh.position.y = ag.baseY + Math.abs(Math.sin(t * 2.4 + ag.phase)) * 0.2;
      });

      this.hubPackets.forEach((pkt) => {
        const dist = 3.5 + ((t * 2.4 + pkt.phase) % 1) * 5.7;
        pkt.mesh.position.set(Math.cos(pkt.angle) * dist, 0.14, Math.sin(pkt.angle) * dist);
      });

      if (this.tesseractLines && this.tesseractVerts4D.length === 16) {
        const projected = this.tesseractVerts4D.map(([x, y, z, w]) => {
          const c1 = Math.cos(t * 0.75);
          const s1 = Math.sin(t * 0.75);
          const xw = x * c1 - w * s1;
          const ww = x * s1 + w * c1;
          const yw = y * c1 - ww * s1;
          const w2 = y * s1 + ww * c1;
          const d4 = 2.6 / (2.6 - w2 * 0.6);
          return [xw * d4 * 2.6, yw * d4 * 2.6, z * d4 * 2.6];
        });
        const posAttr = this.tesseractLines.geometry.getAttribute('position') as THREE.BufferAttribute;
        this.tesseractEdges.forEach(([a, b], idx) => {
          posAttr.setXYZ(idx * 2, projected[a][0], projected[a][1], projected[a][2]);
          posAttr.setXYZ(idx * 2 + 1, projected[b][0], projected[b][1], projected[b][2]);
        });
        posAttr.needsUpdate = true;
        this.tesseractLines.rotation.y = t * 0.3;
      }

      this.citadelPulses.forEach((p) => {
        const s = 0.96 + 0.06 * Math.sin(t * 3 + p.phase);
        p.mesh.scale.set(s, 1, s);
      });

      this.controls?.update();
      if (this.renderer && this.scene && this.camera) {
        this.renderer.render(this.scene, this.camera);
      }
    };
    this.rafId = requestAnimationFrame(tick);
  }
}
