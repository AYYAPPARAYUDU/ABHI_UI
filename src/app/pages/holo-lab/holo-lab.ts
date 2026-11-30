import {
  Component,
  ElementRef,
  ViewChild,
  ViewChildren,
  QueryList,
  AfterViewInit,
  OnDestroy,
  HostListener,
  PLATFORM_ID,
  inject,
  signal,
  computed
} from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import * as THREE from 'three';
import { AudioService } from '../../core/services/audio';
import { ThemeService } from '../../core/services/theme';
import { Agent3dComponent } from '../../core/common-component/agent-3d/agent-3d.component';
import { ThreeHologramPortrait } from '../../shared/three-hologram-portrait/three-hologram-portrait';

export type ShowcaseCategory = 'all' | 'geometries' | 'shaders' | 'architectures';
export type CardKind = 'agent-3d' | 'three' | 'parallax' | 'waveform' | 'canvas3d' | 'iso-stack';
export type MeshPrimitiveType = 'torus-knot' | 'box' | 'icosahedron' | 'cylinder' | 'dodecahedron';
export type Canvas3dSceneType =
  | 'dna-helix'
  | 'orbital-atom'
  | 'galaxy-vortex'
  | 'microservices-3d'
  | 'terrain-mesh';
export type CardTier = 'core' | 'advanced';

export interface HoloCardItem {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  category: 'geometries' | 'shaders' | 'architectures';
  kind: CardKind;
  tier: CardTier;
  primitive?: MeshPrimitiveType;
  canvasScene?: Canvas3dSceneType;
  polyLabel: string;
  wireframe: boolean;
  colorIndex: number;
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

interface MiniThreeInstance {
  cardId: string;
  canvas: HTMLCanvasElement;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  mesh: THREE.Mesh;
  edges: THREE.LineSegments | null;
}

interface Card3dInteraction {
  rotX: number;
  rotY: number;
  dragging: boolean;
  prevX: number;
  prevY: number;
  hoverX: number;
  hoverY: number;
  hovering: boolean;
}

interface GalaxyParticle {
  radius: number;
  angle: number;
  yOffset: number;
  size: number;
  speed: number;
  alpha: number;
  arm: number;
}

interface MicroNode {
  id: string;
  label: string;
  role: string;
  x: number;
  y: number;
  z: number;
}

interface ProjectedPoint {
  sx: number;
  sy: number;
  z: number;
  scale: number;
}

@Component({
  selector: 'app-holo-lab',
  standalone: true,
  imports: [CommonModule, Agent3dComponent, ThreeHologramPortrait],
  templateUrl: './holo-lab.html',
  styleUrl: './holo-lab.scss'
})
export class HoloLab implements AfterViewInit, OnDestroy {
  @ViewChildren('threeCanvas') threeCanvases!: QueryList<ElementRef<HTMLCanvasElement>>;
  @ViewChildren('canvas3dEl') canvas3dEls!: QueryList<ElementRef<HTMLCanvasElement>>;
  @ViewChild('waveCanvas') waveCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('popupThreeCanvas') popupThreeCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('popupWaveCanvas') popupWaveCanvasRef?: ElementRef<HTMLCanvasElement>;
  @ViewChild('popupCanvas3d') popupCanvas3dRef?: ElementRef<HTMLCanvasElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly audio = inject(AudioService);
  readonly theme = inject(ThemeService);

  readonly colorSwatches: readonly ColorSwatch[] = [
    { name: 'Imperial Gold', hex: '#d4af37' },
    { name: 'Cyber Cyan', hex: '#00f5d4' },
    { name: 'Quantum Violet', hex: '#8b5cf6' },
    { name: 'Neon Magenta', hex: '#ff007f' },
    { name: 'Cobalt Sky', hex: '#38bdf8' },
    { name: 'Emerald Pulse', hex: '#10b981' }
  ];

  readonly isoStackLayers = [
    { id: 'edge', label: 'Edge CDN', meta: 'Anycast PoPs // TLS 1.3' },
    { id: 'ui', label: 'Angular 22 UI', meta: 'Standalone // Zoneless' },
    { id: 'state', label: 'Signal State', meta: 'Computed // Fine-Grained' },
    { id: 'webgl', label: 'WebGL Engine', meta: 'Three.js // 60 FPS GPU' }
  ] as const;

  readonly activeCategory = signal<ShowcaseCategory>('all');
  readonly statusToast = signal<string | null>(null);

  // VoiceBot 3D AI Agent Core (Card #1) state
  readonly agentOnline = signal<boolean>(true);
  readonly agentColor = signal<string>('#F24E90');

  readonly cards = signal<HoloCardItem[]>([
    {
      id: 'voicebot-agent-core',
      title: 'VoiceBot 3D AI Agent Core',
      subtitle: 'Dual-icosahedron neural core with 6 orbiting data nodes & live pulse',
      badge: 'THREE.JS // AI CORE',
      category: 'geometries',
      kind: 'agent-3d',
      tier: 'core',
      polyLabel: 'Live WebGL',
      wireframe: false,
      colorIndex: 3
    },
    {
      id: 'torus-knot',
      title: 'Quantum Torus Knot',
      subtitle: 'Parametric (p=2, q=3) PBR manifold with specular highlights',
      badge: 'THREE.JS // PBR',
      category: 'geometries',
      kind: 'three',
      tier: 'core',
      primitive: 'torus-knot',
      polyLabel: '14.8k tris',
      wireframe: false,
      colorIndex: 0
    },
    {
      id: 'cyber-cube',
      title: 'Cyber Hexacube',
      subtitle: 'Rotating hexahedron core with luminous edge-wire lattice',
      badge: 'THREE.JS // EDGES',
      category: 'geometries',
      kind: 'three',
      tier: 'core',
      primitive: 'box',
      polyLabel: '0.8k tris',
      wireframe: false,
      colorIndex: 1
    },
    {
      id: 'icosahedron',
      title: 'Icosahedron Geosphere',
      subtitle: '20-face faceted geodesic polyhedron with flat shading',
      badge: 'THREE.JS // FACETED',
      category: 'geometries',
      kind: 'three',
      tier: 'core',
      primitive: 'icosahedron',
      polyLabel: '2.5k tris',
      wireframe: false,
      colorIndex: 2
    },
    {
      id: 'cylinder',
      title: 'Quantum Core Cylinder',
      subtitle: 'Radial containment column with metallic anisotropy',
      badge: 'THREE.JS // CORE',
      category: 'geometries',
      kind: 'three',
      tier: 'core',
      primitive: 'cylinder',
      polyLabel: '4.2k tris',
      wireframe: false,
      colorIndex: 4
    },
    {
      id: 'dodecahedron',
      title: 'Dodecahedron Prism',
      subtitle: '12-pentagon crystalline prism with dual-tone rim light',
      badge: 'THREE.JS // PRISM',
      category: 'geometries',
      kind: 'three',
      tier: 'core',
      primitive: 'dodecahedron',
      polyLabel: '3.8k tris',
      wireframe: false,
      colorIndex: 3
    },
    {
      id: 'parallax-card',
      title: '3D Holographic Parallax Card',
      subtitle: 'CSS perspective mouse-tilt surface with dynamic specular glare',
      badge: 'CSS 3D // PARALLAX',
      category: 'shaders',
      kind: 'parallax',
      tier: 'core',
      polyLabel: 'GPU Layer',
      wireframe: false,
      colorIndex: 1
    },
    {
      id: 'sine-shader',
      title: 'Real-Time Audio/Sine Wave Shader',
      subtitle: 'Multi-harmonic phase-shifted oscilloscope canvas renderer',
      badge: 'CANVAS 2D // WAVE',
      category: 'shaders',
      kind: 'waveform',
      tier: 'core',
      polyLabel: '60 FPS',
      wireframe: false,
      colorIndex: 5
    },
    // =========================================================================
    // 6 NEW ADVANCED 3D & ARCHITECTURE MODULES
    // =========================================================================
    {
      id: 'dna-helix',
      title: '3D DNA Double Helix',
      subtitle: 'Depth-sorted double-strand helix with glowing base-pair rungs',
      badge: 'CANVAS 3D // BIO-HELIX',
      category: 'geometries',
      kind: 'canvas3d',
      tier: 'advanced',
      canvasScene: 'dna-helix',
      polyLabel: '44 Nodes',
      wireframe: false,
      colorIndex: 1
    },
    {
      id: 'orbital-atom',
      title: '3D Orbital Atom System',
      subtitle: 'Tilted 3D orbital rings, proton nucleus & electron trails',
      badge: 'CANVAS 3D // QUANTUM',
      category: 'geometries',
      kind: 'canvas3d',
      tier: 'advanced',
      canvasScene: 'orbital-atom',
      polyLabel: '4 Orbitals',
      wireframe: false,
      colorIndex: 4
    },
    {
      id: 'galaxy-vortex',
      title: '3D Particle Galaxy Vortex',
      subtitle: '440-star logarithmic spiral starfield with depth projection',
      badge: 'CANVAS 3D // STARFIELD',
      category: 'shaders',
      kind: 'canvas3d',
      tier: 'advanced',
      canvasScene: 'galaxy-vortex',
      polyLabel: '440 Stars',
      wireframe: false,
      colorIndex: 2
    },
    {
      id: 'microservices-3d',
      title: '3D Microservices Topology',
      subtitle: 'Interactive node-link mesh: Gateway, Auth, VoiceBot, Kafka, Vector & Redis',
      badge: 'ARCH 3D // TOPOLOGY',
      category: 'architectures',
      kind: 'canvas3d',
      tier: 'advanced',
      canvasScene: 'microservices-3d',
      polyLabel: '6 Services',
      wireframe: false,
      colorIndex: 5
    },
    {
      id: 'terrain-mesh',
      title: '3D Terrain Wave Mesh',
      subtitle: 'Perspective wireframe heightfield with harmonic interference',
      badge: 'CANVAS 3D // MESH',
      category: 'shaders',
      kind: 'canvas3d',
      tier: 'advanced',
      canvasScene: 'terrain-mesh',
      polyLabel: '484 Verts',
      wireframe: true,
      colorIndex: 0
    },
    {
      id: 'iso-cloud-stack',
      title: '3D Isometric Cloud Stack',
      subtitle: 'CSS 3D stacked layers (Edge CDN, Angular 22, Signals, WebGL) fan-out',
      badge: 'CSS 3D // ARCH STACK',
      category: 'architectures',
      kind: 'iso-stack',
      tier: 'advanced',
      polyLabel: '4 Layers',
      wireframe: false,
      colorIndex: 3
    }
  ]);

  readonly visibleCount = computed(() => {
    const cat = this.activeCategory();
    const complexity = this.theme.uiComplexity();
    return this.cards().filter((c) => {
      if (complexity === 'normal' && c.tier === 'advanced') return false;
      return cat === 'all' || c.category === cat;
    }).length;
  });

  // Parallax card tilt state (shared for card + popup preview)
  readonly parallaxTiltX = signal<number>(0);
  readonly parallaxTiltY = signal<number>(0);
  readonly parallaxGlareX = signal<number>(50);
  readonly parallaxGlareY = signal<number>(50);

  // Big-Screen Popup Modal state
  readonly expandedCardId = signal<string | null>(null);
  readonly expandedCard = computed(
    () => this.cards().find((c) => c.id === this.expandedCardId()) ?? null
  );
  readonly popupWireframe = signal<boolean>(false);
  readonly popupColor = signal<string>('#d4af37');
  readonly popupAutoRotate = signal<boolean>(true);
  readonly popupZoom = signal<number>(4.6);

  // Internal runtime references
  private miniInstances = new Map<string, MiniThreeInstance>();
  private cardInteractions = new Map<string, Card3dInteraction>();
  private galleryAnimId: number | null = null;
  private wavePhase = 0;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  // Precomputed 3D datasets (allocated once for 60 FPS zero-GC rendering)
  private galaxyParticles: GalaxyParticle[] = [];
  private readonly microNodes: readonly MicroNode[] = [
    { id: 'gw', label: 'API Gateway', role: 'INGRESS', x: 0, y: -1.05, z: 0.45 },
    { id: 'auth', label: 'Auth', role: 'JWT / RBAC', x: -1.35, y: -0.25, z: 0.7 },
    { id: 'voice', label: 'VoiceBot', role: 'AI CORE', x: 1.35, y: -0.25, z: 0.7 },
    { id: 'kafka', label: 'Kafka', role: 'EVENT BUS', x: 0, y: 0.25, z: -0.85 },
    { id: 'vector', label: 'Vector DB', role: 'EMBEDDINGS', x: 1.15, y: 1.05, z: -0.35 },
    { id: 'redis', label: 'Redis', role: 'CACHE', x: -1.15, y: 1.05, z: -0.35 }
  ];
  private readonly microEdges: readonly [number, number][] = [
    [0, 1],
    [0, 2],
    [1, 5],
    [2, 3],
    [2, 4],
    [3, 4],
    [3, 5],
    [1, 3]
  ];

  // Popup runtime references
  private popupScene: THREE.Scene | null = null;
  private popupCamera: THREE.PerspectiveCamera | null = null;
  private popupRenderer: THREE.WebGLRenderer | null = null;
  private popupMesh: THREE.Mesh | null = null;
  private popupEdges: THREE.LineSegments | null = null;
  private popupAnimId: number | null = null;
  private popupDragging = false;
  private popupPrevX = 0;
  private popupPrevY = 0;
  private popupCanvasRotX = 0.22;
  private popupCanvasRotY = 0;
  private popupCanvasHoverX = -9999;
  private popupCanvasHoverY = -9999;
  private popupTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    this.initGalaxyParticles();
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    setTimeout(() => {
      this.initGalleryScenes();
      this.startGalleryLoop();
    }, 30);
  }

  ngOnDestroy(): void {
    if (this.galleryAnimId !== null) {
      cancelAnimationFrame(this.galleryAnimId);
      this.galleryAnimId = null;
    }
    if (this.toastTimer) clearTimeout(this.toastTimer);
    if (this.popupTimer) clearTimeout(this.popupTimer);

    this.disposeMiniInstances();
    this.disposePopupScene();
    this.cardInteractions.clear();
    this.galaxyParticles = [];
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    if (!this.isBrowser) return;
    this.miniInstances.forEach((inst) => {
      const parent = inst.canvas.parentElement;
      if (!parent || parent.clientWidth === 0) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight || 220;
      inst.camera.aspect = w / h;
      inst.camera.updateProjectionMatrix();
      inst.renderer.setSize(w, h, false);
    });

    if (this.popupRenderer && this.popupCamera && this.popupThreeCanvasRef) {
      const parent = this.popupThreeCanvasRef.nativeElement.parentElement;
      if (parent && parent.clientWidth > 0) {
        const w = parent.clientWidth;
        const h = parent.clientHeight || 520;
        this.popupCamera.aspect = w / h;
        this.popupCamera.updateProjectionMatrix();
        this.popupRenderer.setSize(w, h, false);
      }
    }
  }

  @HostListener('window:keydown.escape')
  onEscapeKey(): void {
    if (this.expandedCardId()) {
      this.closePopup();
    }
  }

  setComplexity(mode: 'advanced' | 'normal'): void {
    if (this.theme.uiComplexity() === mode) return;
    this.audio.playToggle();
    this.theme.setUiComplexity(mode);
    if (mode === 'normal' && this.activeCategory() === 'architectures') {
      this.activeCategory.set('all');
    }
    setTimeout(() => this.onWindowResize(), 20);
    this.showToast(
      mode === 'advanced'
        ? `⚡ Advanced Mode: ${this.visibleCount()} 3D & Arch Modules`
        : `✨ Normal Mode: ${this.visibleCount()} Core 3D Modules`
    );
  }

  setCategory(cat: ShowcaseCategory): void {
    this.audio.playClick();
    this.activeCategory.set(cat);
    setTimeout(() => this.onWindowResize(), 20);
  }

  isCardHidden(card: HoloCardItem): boolean {
    if (this.theme.uiComplexity() === 'normal' && card.tier === 'advanced') {
      return true;
    }
    const cat = this.activeCategory();
    return cat !== 'all' && card.category !== cat;
  }

  getCardColor(card: HoloCardItem): string {
    if (card.kind === 'agent-3d') {
      return this.agentColor();
    }
    return this.colorSwatches[card.colorIndex]?.hex ?? '#d4af37';
  }

  toggleAgentOnline(): void {
    this.audio.playToggle();
    const next = !this.agentOnline();
    this.agentOnline.set(next);
    this.showToast(next ? 'AI Core Pulse: ONLINE' : 'AI Core Pulse: OFFLINE');
  }

  onAgentColorPick(event: Event): void {
    const hex = (event.target as HTMLInputElement).value;
    if (!hex) return;
    this.agentColor.set(hex);
    if (!this.agentOnline()) {
      this.agentOnline.set(true);
    }
    if (this.expandedCard()?.kind === 'agent-3d') {
      this.popupColor.set(hex);
    }
    this.showToast(`AI Core Color: ${hex.toUpperCase()}`);
  }

  // ===========================================================================
  // Card Icon Actions
  // ===========================================================================

  toggleCardWireframe(cardId: string): void {
    this.audio.playToggle();
    let updatedState = false;

    this.cards.update((list) =>
      list.map((c) => {
        if (c.id !== cardId) return c;
        updatedState = !c.wireframe;
        return { ...c, wireframe: updatedState };
      })
    );

    const inst = this.miniInstances.get(cardId);
    if (inst) {
      const mat = inst.mesh.material as THREE.MeshStandardMaterial;
      mat.wireframe = updatedState;
    }

    this.showToast(updatedState ? 'Wireframe overlay enabled' : 'Solid shader restored');
  }

  cycleCardColor(cardId: string): void {
    this.audio.playClick();
    let nextHex = '#d4af37';
    let nextName = 'Imperial Gold';

    this.cards.update((list) =>
      list.map((c) => {
        if (c.id !== cardId) return c;
        const nextIdx = (c.colorIndex + 1) % this.colorSwatches.length;
        nextHex = this.colorSwatches[nextIdx].hex;
        nextName = this.colorSwatches[nextIdx].name;
        return { ...c, colorIndex: nextIdx };
      })
    );

    const inst = this.miniInstances.get(cardId);
    if (inst) {
      const mat = inst.mesh.material as THREE.MeshStandardMaterial;
      mat.color.set(nextHex);
      if (inst.edges) {
        (inst.edges.material as THREE.LineBasicMaterial).color.set(nextHex);
      }
    }

    this.showToast(`Accent: ${nextName}`);
  }

  captureCardSnapshot(card: HoloCardItem): void {
    if (!this.isBrowser) return;
    this.audio.playSuccess();

    if (card.kind === 'agent-3d') {
      const canvas = document.querySelector<HTMLCanvasElement>(
        '.holo-card--featured app-agent-3d canvas'
      );
      if (canvas) {
        this.downloadDataUrl(canvas.toDataURL('image/png'), `${card.id}-snapshot.png`);
        this.showToast(`Saved ${card.title} PNG`);
      }
      return;
    }

    if (card.kind === 'three') {
      const inst = this.miniInstances.get(card.id);
      if (!inst) return;
      inst.renderer.render(inst.scene, inst.camera);
      this.downloadDataUrl(inst.canvas.toDataURL('image/png'), `${card.id}-snapshot.png`);
      this.showToast(`Saved ${card.title} PNG`);
      return;
    }

    if (card.kind === 'canvas3d') {
      const el = this.canvas3dEls?.find(
        (ref) => ref.nativeElement.dataset['cardId'] === card.id
      );
      if (el) {
        this.downloadDataUrl(el.nativeElement.toDataURL('image/png'), `${card.id}-snapshot.png`);
        this.showToast(`Saved ${card.title} PNG`);
      }
      return;
    }

    if (card.kind === 'waveform' && this.waveCanvasRef) {
      const canvas = this.waveCanvasRef.nativeElement;
      this.downloadDataUrl(canvas.toDataURL('image/png'), `${card.id}-snapshot.png`);
      this.showToast('Saved Sine Wave PNG');
      return;
    }

    if (card.kind === 'iso-stack') {
      this.captureIsoStackSnapshot(card, this.getCardColor(card));
      return;
    }

    if (card.kind === 'parallax') {
      const offscreen = document.createElement('canvas');
      offscreen.width = 640;
      offscreen.height = 440;
      const ctx = offscreen.getContext('2d');
      if (ctx) {
        const accent = this.getCardColor(card);
        const grad = ctx.createLinearGradient(0, 0, 640, 440);
        grad.addColorStop(0, '#0b0f19');
        grad.addColorStop(0.5, '#151c2c');
        grad.addColorStop(1, '#090c14');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 640, 440);

        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.strokeRect(48, 48, 544, 344);

        ctx.fillStyle = accent;
        ctx.font = 'bold 24px monospace';
        ctx.fillText('ABHI // HOLOGRAPHIC PARALLAX', 80, 120);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '16px sans-serif';
        ctx.fillText('3D CSS Perspective Specular Card', 80, 160);
        this.downloadDataUrl(offscreen.toDataURL('image/png'), `${card.id}-snapshot.png`);
        this.showToast('Saved Holographic Card PNG');
      }
    }
  }

  // ===========================================================================
  // Card-Level Mouse Interaction (Parallax + Canvas3D Orbit/Hover)
  // ===========================================================================

  onParallaxMove(event: MouseEvent): void {
    const target = event.currentTarget as HTMLElement | null;
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    this.parallaxTiltX.set((0.5 - y) * 20);
    this.parallaxTiltY.set((x - 0.5) * 22);
    this.parallaxGlareX.set(Math.round(x * 100));
    this.parallaxGlareY.set(Math.round(y * 100));
  }

  onParallaxLeave(): void {
    this.parallaxTiltX.set(0);
    this.parallaxTiltY.set(0);
    this.parallaxGlareX.set(50);
    this.parallaxGlareY.set(50);
  }

  onCard3dMouseDown(cardId: string, event: MouseEvent): void {
    const state = this.getOrCreateCardInteraction(cardId);
    state.dragging = true;
    state.prevX = event.clientX;
    state.prevY = event.clientY;
  }

  onCard3dMouseMove(cardId: string, event: MouseEvent): void {
    const state = this.getOrCreateCardInteraction(cardId);
    const canvas = event.currentTarget as HTMLCanvasElement | null;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      state.hoverX = event.clientX - rect.left;
      state.hoverY = event.clientY - rect.top;
      state.hovering = true;
    }
    if (!state.dragging) return;
    const dx = event.clientX - state.prevX;
    const dy = event.clientY - state.prevY;
    state.rotY += dx * 0.012;
    state.rotX = Math.max(-1.1, Math.min(1.1, state.rotX + dy * 0.012));
    state.prevX = event.clientX;
    state.prevY = event.clientY;
  }

  onCard3dMouseUp(cardId: string): void {
    const state = this.cardInteractions.get(cardId);
    if (state) state.dragging = false;
  }

  onCard3dMouseLeave(cardId: string): void {
    const state = this.cardInteractions.get(cardId);
    if (state) {
      state.dragging = false;
      state.hovering = false;
    }
  }

  // ===========================================================================
  // Big-Screen 3D Popup Modal
  // ===========================================================================

  openPopup(card: HoloCardItem): void {
    this.audio.playClick();
    this.disposePopupScene();

    this.expandedCardId.set(card.id);
    this.popupWireframe.set(card.wireframe);
    this.popupColor.set(this.getCardColor(card));
    this.popupAutoRotate.set(true);
    this.popupZoom.set(4.6);
    this.popupCanvasRotX = 0.24;
    this.popupCanvasRotY = 0;
    this.popupCanvasHoverX = -9999;
    this.popupCanvasHoverY = -9999;

    if (!this.isBrowser) return;
    this.popupTimer = setTimeout(() => {
      if (card.kind === 'three') {
        this.initPopupThree(card.primitive ?? 'torus-knot');
      } else if (card.kind === 'waveform') {
        this.startPopupWaveLoop();
      } else if (card.kind === 'canvas3d' && card.canvasScene) {
        this.startPopupCanvas3dLoop(card.canvasScene);
      }
    }, 30);
  }

  closePopup(): void {
    this.audio.playClick();
    if (this.popupTimer) {
      clearTimeout(this.popupTimer);
      this.popupTimer = null;
    }
    this.disposePopupScene();
    this.expandedCardId.set(null);
  }

  togglePopupWireframe(): void {
    this.audio.playToggle();
    const next = !this.popupWireframe();
    this.popupWireframe.set(next);
    if (this.popupMesh) {
      (this.popupMesh.material as THREE.MeshStandardMaterial).wireframe = next;
    }
  }

  setPopupColor(hex: string): void {
    this.audio.playClick();
    this.popupColor.set(hex);
    if (this.expandedCard()?.kind === 'agent-3d') {
      this.agentColor.set(hex);
      if (!this.agentOnline()) {
        this.agentOnline.set(true);
      }
    }
    if (this.popupMesh) {
      (this.popupMesh.material as THREE.MeshStandardMaterial).color.set(hex);
    }
    if (this.popupEdges) {
      (this.popupEdges.material as THREE.LineBasicMaterial).color.set(hex);
    }
  }

  togglePopupAutoRotate(): void {
    this.audio.playToggle();
    this.popupAutoRotate.set(!this.popupAutoRotate());
  }

  capturePopupSnapshot(): void {
    if (!this.isBrowser) return;
    this.audio.playSuccess();
    const card = this.expandedCard();
    if (!card) return;

    if (card.kind === 'agent-3d') {
      const canvas = document.querySelector<HTMLCanvasElement>('.holo-modal app-agent-3d canvas');
      if (canvas) {
        this.downloadDataUrl(canvas.toDataURL('image/png'), `${card.id}-bigscreen.png`);
        this.showToast('Big-Screen AI Core PNG downloaded');
      }
      return;
    }

    if (card.kind === 'three' && this.popupRenderer && this.popupScene && this.popupCamera && this.popupThreeCanvasRef) {
      this.popupRenderer.render(this.popupScene, this.popupCamera);
      this.downloadDataUrl(
        this.popupThreeCanvasRef.nativeElement.toDataURL('image/png'),
        `${card.id}-bigscreen.png`
      );
      this.showToast('Big-Screen 3D PNG downloaded');
      return;
    }

    if (card.kind === 'canvas3d' && this.popupCanvas3dRef) {
      this.downloadDataUrl(
        this.popupCanvas3dRef.nativeElement.toDataURL('image/png'),
        `${card.id}-bigscreen.png`
      );
      this.showToast(`Big-Screen ${card.title} PNG downloaded`);
      return;
    }

    if (card.kind === 'waveform' && this.popupWaveCanvasRef) {
      this.downloadDataUrl(
        this.popupWaveCanvasRef.nativeElement.toDataURL('image/png'),
        `${card.id}-bigscreen.png`
      );
      this.showToast('Big-Screen Wave PNG downloaded');
      return;
    }

    if (card.kind === 'iso-stack') {
      this.captureIsoStackSnapshot(card, this.popupColor(), 'bigscreen');
      return;
    }

    this.captureCardSnapshot(card);
  }

  onPopupMouseDown(event: MouseEvent): void {
    this.popupDragging = true;
    this.popupPrevX = event.clientX;
    this.popupPrevY = event.clientY;
  }

  onPopupMouseMove(event: MouseEvent): void {
    const active = this.expandedCard();
    if (active?.kind === 'canvas3d' && this.popupCanvas3dRef) {
      const rect = this.popupCanvas3dRef.nativeElement.getBoundingClientRect();
      this.popupCanvasHoverX = event.clientX - rect.left;
      this.popupCanvasHoverY = event.clientY - rect.top;
    }

    if (!this.popupDragging) return;
    const dx = event.clientX - this.popupPrevX;
    const dy = event.clientY - this.popupPrevY;

    if (this.popupMesh) {
      this.popupMesh.rotation.y += dx * 0.01;
      this.popupMesh.rotation.x += dy * 0.01;
      if (this.popupEdges) {
        this.popupEdges.rotation.copy(this.popupMesh.rotation);
      }
    } else if (active?.kind === 'canvas3d') {
      this.popupCanvasRotY += dx * 0.01;
      this.popupCanvasRotX = Math.max(-1.2, Math.min(1.2, this.popupCanvasRotX + dy * 0.01));
    }

    this.popupPrevX = event.clientX;
    this.popupPrevY = event.clientY;
  }

  onPopupMouseUp(): void {
    this.popupDragging = false;
  }

  onPopupWheel(event: WheelEvent): void {
    event.preventDefault();
    const nextZ = Math.min(9.5, Math.max(2.2, this.popupZoom() + event.deltaY * 0.004));
    this.popupZoom.set(Number(nextZ.toFixed(2)));
    if (this.popupCamera) {
      this.popupCamera.position.z = nextZ;
    }
  }

  // ===========================================================================
  // Three.js Initialization & Rendering
  // ===========================================================================

  private initGalleryScenes(): void {
    this.disposeMiniInstances();

    this.threeCanvases.forEach((canvasEl) => {
      const canvas = canvasEl.nativeElement;
      const cardId = canvas.dataset['cardId'];
      if (!cardId) return;

      const card = this.cards().find((c) => c.id === cardId);
      if (!card || !card.primitive) return;

      const parent = canvas.parentElement;
      const width = parent?.clientWidth || 320;
      const height = parent?.clientHeight || 220;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
      camera.position.set(0, 0.3, 4.3);
      camera.lookAt(0, 0, 0);

      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true
      });
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      this.addStudioLights(scene);

      const colorHex = this.getCardColor(card);
      const { mesh, edges } = this.createPrimitiveObject(card.primitive, colorHex, card.wireframe, false);
      scene.add(mesh);
      if (edges) scene.add(edges);

      this.miniInstances.set(cardId, {
        cardId,
        canvas,
        scene,
        camera,
        renderer,
        mesh,
        edges
      });
    });
  }

  private initPopupThree(primitive: MeshPrimitiveType): void {
    if (!this.popupThreeCanvasRef) return;
    const canvas = this.popupThreeCanvasRef.nativeElement;
    const parent = canvas.parentElement;
    const width = parent?.clientWidth || 880;
    const height = parent?.clientHeight || 520;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.4, this.popupZoom());
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    });
    renderer.setSize(width, height, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    this.addStudioLights(scene);

    const grid = new THREE.GridHelper(12, 16, 0x334155, 0x1e293b);
    grid.position.y = -2.0;
    scene.add(grid);

    const { mesh, edges } = this.createPrimitiveObject(
      primitive,
      this.popupColor(),
      this.popupWireframe(),
      true
    );
    scene.add(mesh);
    if (edges) scene.add(edges);

    this.popupScene = scene;
    this.popupCamera = camera;
    this.popupRenderer = renderer;
    this.popupMesh = mesh;
    this.popupEdges = edges;

    const loop = () => {
      if (!this.popupRenderer || !this.popupScene || !this.popupCamera) return;
      this.popupAnimId = requestAnimationFrame(loop);

      if (this.popupAutoRotate() && !this.popupDragging && this.popupMesh) {
        this.popupMesh.rotation.y += 0.008;
        this.popupMesh.rotation.x += 0.003;
        if (this.popupEdges) {
          this.popupEdges.rotation.copy(this.popupMesh.rotation);
        }
      }

      this.popupRenderer.render(this.popupScene, this.popupCamera);
    };
    loop();
  }

  private startPopupWaveLoop(): void {
    const loop = () => {
      if (!this.popupWaveCanvasRef || this.expandedCard()?.kind !== 'waveform') return;
      this.popupAnimId = requestAnimationFrame(loop);
      this.drawWaveform(
        this.popupWaveCanvasRef.nativeElement,
        this.popupColor(),
        this.popupWireframe(),
        this.wavePhase
      );
    };
    loop();
  }

  private startPopupCanvas3dLoop(sceneType: Canvas3dSceneType): void {
    const loop = () => {
      if (!this.popupCanvas3dRef || this.expandedCard()?.kind !== 'canvas3d') return;
      this.popupAnimId = requestAnimationFrame(loop);

      if (this.popupAutoRotate() && !this.popupDragging) {
        this.popupCanvasRotY += 0.009;
      }

      const zoomScale = 4.6 / Math.max(2.2, this.popupZoom());
      this.renderCanvas3dScene(
        this.popupCanvas3dRef.nativeElement,
        sceneType,
        this.popupColor(),
        this.popupWireframe(),
        this.wavePhase,
        this.popupCanvasRotX,
        this.popupCanvasRotY,
        zoomScale * 1.45,
        this.popupCanvasHoverX,
        this.popupCanvasHoverY
      );
    };
    loop();
  }

  private startGalleryLoop(): void {
    const tick = () => {
      this.galleryAnimId = requestAnimationFrame(tick);
      this.wavePhase += 0.045;

      this.cards().forEach((card) => {
        if (this.isCardHidden(card) || card.kind === 'agent-3d' || card.kind === 'parallax' || card.kind === 'iso-stack') {
          return;
        }

        if (card.kind === 'three') {
          const inst = this.miniInstances.get(card.id);
          if (!inst) return;
          inst.mesh.rotation.y += 0.008;
          inst.mesh.rotation.x += 0.003;
          if (inst.edges) {
            inst.edges.rotation.copy(inst.mesh.rotation);
          }
          inst.renderer.render(inst.scene, inst.camera);
        } else if (card.kind === 'waveform' && this.waveCanvasRef) {
          this.drawWaveform(
            this.waveCanvasRef.nativeElement,
            this.getCardColor(card),
            card.wireframe,
            this.wavePhase
          );
        } else if (card.kind === 'canvas3d' && card.canvasScene) {
          const el = this.canvas3dEls?.find(
            (ref) => ref.nativeElement.dataset['cardId'] === card.id
          );
          if (!el) return;
          const inter = this.getOrCreateCardInteraction(card.id);
          if (!inter.dragging) {
            inter.rotY += 0.008;
          }
          this.renderCanvas3dScene(
            el.nativeElement,
            card.canvasScene,
            this.getCardColor(card),
            card.wireframe,
            this.wavePhase,
            inter.rotX,
            inter.rotY,
            1.0,
            inter.hovering ? inter.hoverX : -9999,
            inter.hovering ? inter.hoverY : -9999
          );
        }
      });
    };
    tick();
  }

  private addStudioLights(scene: THREE.Scene): void {
    const ambient = new THREE.AmbientLight(0xffffff, 0.75);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x00f5d4, 2.0, 20);
    rimLight.position.set(-4, -3, 3);
    scene.add(rimLight);
  }

  private createPrimitiveObject(
    primitive: MeshPrimitiveType,
    colorHex: string,
    wireframe: boolean,
    isPopup: boolean
  ): { mesh: THREE.Mesh; edges: THREE.LineSegments | null } {
    let geometry: THREE.BufferGeometry;
    let flatShading = false;

    switch (primitive) {
      case 'box':
        geometry = new THREE.BoxGeometry(1.75, 1.75, 1.75);
        break;
      case 'icosahedron':
        geometry = new THREE.IcosahedronGeometry(1.35, 1);
        flatShading = true;
        break;
      case 'cylinder':
        geometry = new THREE.CylinderGeometry(0.9, 0.9, 2.1, 28, 4);
        break;
      case 'dodecahedron':
        geometry = new THREE.DodecahedronGeometry(1.32, 0);
        flatShading = true;
        break;
      case 'torus-knot':
      default:
        geometry = new THREE.TorusKnotGeometry(1.0, 0.32, isPopup ? 160 : 100, isPopup ? 32 : 20);
        break;
    }

    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: 0.25,
      metalness: 0.78,
      wireframe,
      flatShading
    });

    const mesh = new THREE.Mesh(geometry, material);

    let edges: THREE.LineSegments | null = null;
    if (primitive === 'box') {
      const edgeGeo = new THREE.EdgesGeometry(geometry);
      const edgeMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(colorHex),
        transparent: true,
        opacity: 0.9
      });
      edges = new THREE.LineSegments(edgeGeo, edgeMat);
      edges.scale.setScalar(1.015);
    }

    return { mesh, edges };
  }

  // ===========================================================================
  // Canvas2D 3D Engines (60 FPS, Zero WebGL Context Overhead)
  // ===========================================================================

  private renderCanvas3dScene(
    canvas: HTMLCanvasElement,
    sceneType: Canvas3dSceneType,
    accentHex: string,
    wireframe: boolean,
    phase: number,
    rotX: number,
    rotY: number,
    zoom: number,
    hoverX: number,
    hoverY: number
  ): void {
    const parent = canvas.parentElement;
    if (parent && parent.clientWidth > 0) {
      const targetW = parent.clientWidth;
      const targetH = parent.clientHeight || 220;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    switch (sceneType) {
      case 'dna-helix':
        this.drawDnaHelix(ctx, w, h, accentHex, wireframe, phase, rotX, rotY, zoom);
        break;
      case 'orbital-atom':
        this.drawOrbitalAtom(ctx, w, h, accentHex, wireframe, phase, rotX, rotY, zoom);
        break;
      case 'galaxy-vortex':
        this.drawGalaxyVortex(ctx, w, h, accentHex, wireframe, phase, rotX, rotY, zoom);
        break;
      case 'microservices-3d':
        this.drawMicroservices3D(
          ctx,
          w,
          h,
          accentHex,
          wireframe,
          phase,
          rotX,
          rotY,
          zoom,
          hoverX,
          hoverY
        );
        break;
      case 'terrain-mesh':
        this.drawTerrainMesh(ctx, w, h, accentHex, wireframe, phase, rotX, rotY, zoom);
        break;
    }
  }

  private project3D(
    x: number,
    y: number,
    z: number,
    rotX: number,
    rotY: number,
    cx: number,
    cy: number,
    scalePx: number
  ): ProjectedPoint {
    // Rotate Y
    const cosY = Math.cos(rotY);
    const sinY = Math.sin(rotY);
    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;

    // Rotate X
    const cosX = Math.cos(rotX);
    const sinX = Math.sin(rotX);
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const fov = 4.6;
    const denom = Math.max(0.8, fov + z2);
    const perspective = fov / denom;

    return {
      sx: cx + x1 * scalePx * perspective,
      sy: cy + y2 * scalePx * perspective,
      z: z2,
      scale: perspective
    };
  }

  private drawDnaHelix(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    accentHex: string,
    wireframe: boolean,
    phase: number,
    rotX: number,
    rotY: number,
    zoom: number
  ): void {
    const cx = w / 2;
    const cy = h / 2 + 6;
    const scalePx = Math.min(w, h) * 0.25 * zoom;
    const pairs = 18;
    const radius = 0.82;
    const heightSpan = 2.6;

    interface HelixDrawItem {
      z: number;
      draw: () => void;
    }
    const items: HelixDrawItem[] = [];

    const strandA: ProjectedPoint[] = [];
    const strandB: ProjectedPoint[] = [];

    for (let i = 0; i < pairs; i++) {
      const t = i / (pairs - 1);
      const y = (t - 0.5) * heightSpan;
      const angle = t * Math.PI * 3.2 + phase * 0.65;

      const ax = Math.cos(angle) * radius;
      const az = Math.sin(angle) * radius;
      const bx = Math.cos(angle + Math.PI) * radius;
      const bz = Math.sin(angle + Math.PI) * radius;

      const pA = this.project3D(ax, y, az, rotX + 0.15, rotY, cx, cy, scalePx);
      const pB = this.project3D(bx, y, bz, rotX + 0.15, rotY, cx, cy, scalePx);
      strandA.push(pA);
      strandB.push(pB);

      const rungZ = (pA.z + pB.z) * 0.5;
      items.push({
        z: rungZ,
        draw: () => {
          const alpha = Math.max(0.2, Math.min(0.85, 0.65 - rungZ * 0.18));
          ctx.beginPath();
          ctx.moveTo(pA.sx, pA.sy);
          ctx.lineTo(pB.sx, pB.sy);
          ctx.strokeStyle = accentHex;
          ctx.globalAlpha = wireframe ? alpha * 0.6 : alpha * 0.55;
          ctx.lineWidth = wireframe ? 1.2 : 2.0 * ((pA.scale + pB.scale) * 0.5);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      });

      const drawSphere = (pt: ProjectedPoint, isPrimary: boolean) => {
        const r = Math.max(2.5, (wireframe ? 4.2 : 6.2) * pt.scale * zoom);
        const alpha = Math.max(0.28, Math.min(1, 0.85 - pt.z * 0.22));
        ctx.globalAlpha = alpha;
        if (wireframe) {
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
          ctx.strokeStyle = isPrimary ? accentHex : '#e2e8f0';
          ctx.lineWidth = 1.4;
          ctx.stroke();
        } else {
          const grad = ctx.createRadialGradient(
            pt.sx - r * 0.3,
            pt.sy - r * 0.3,
            r * 0.12,
            pt.sx,
            pt.sy,
            r
          );
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.35, isPrimary ? accentHex : '#38bdf8');
          grad.addColorStop(1, 'rgba(10, 14, 24, 0.85)');
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
          ctx.fillStyle = grad;
          ctx.shadowColor = isPrimary ? accentHex : '#38bdf8';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;
      };

      items.push({ z: pA.z, draw: () => drawSphere(pA, true) });
      items.push({ z: pB.z, draw: () => drawSphere(pB, false) });
    }

    // Backbone segments
    for (let i = 0; i < pairs - 1; i++) {
      const p1 = strandA[i];
      const p2 = strandA[i + 1];
      const q1 = strandB[i];
      const q2 = strandB[i + 1];

      items.push({
        z: (p1.z + p2.z) * 0.5,
        draw: () => {
          ctx.beginPath();
          ctx.moveTo(p1.sx, p1.sy);
          ctx.lineTo(p2.sx, p2.sy);
          ctx.strokeStyle = accentHex;
          ctx.globalAlpha = 0.7;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      });

      items.push({
        z: (q1.z + q2.z) * 0.5,
        draw: () => {
          ctx.beginPath();
          ctx.moveTo(q1.sx, q1.sy);
          ctx.lineTo(q2.sx, q2.sy);
          ctx.strokeStyle = '#38bdf8';
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      });
    }

    items.sort((a, b) => b.z - a.z);
    for (const item of items) item.draw();
  }

  private drawOrbitalAtom(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    accentHex: string,
    wireframe: boolean,
    phase: number,
    rotX: number,
    rotY: number,
    zoom: number
  ): void {
    const cx = w / 2;
    const cy = h / 2 + 8;
    const scalePx = Math.min(w, h) * 0.28 * zoom;

    const orbitals = [
      { tiltX: 0.45, tiltZ: 0.35, speed: 1.4, phaseOffset: 0 },
      { tiltX: -0.55, tiltZ: 0.95, speed: -1.15, phaseOffset: 2.1 },
      { tiltX: 0.85, tiltZ: -0.65, speed: 1.75, phaseOffset: 4.2 },
      { tiltX: -0.15, tiltZ: -0.25, speed: -1.5, phaseOffset: 1.0 }
    ];

    const orbitRadius = 1.28;
    const ringSteps = 44;

    // Draw orbital rings
    orbitals.forEach((orb, idx) => {
      ctx.beginPath();
      for (let i = 0; i <= ringSteps; i++) {
        const a = (i / ringSteps) * Math.PI * 2;
        const lx = Math.cos(a) * orbitRadius;
        const lz = Math.sin(a) * orbitRadius;
        const pt = this.project3D(
          lx * Math.cos(orb.tiltZ),
          lx * Math.sin(orb.tiltZ) * Math.cos(orb.tiltX) + lz * Math.sin(orb.tiltX),
          lz * Math.cos(orb.tiltX) - lx * Math.sin(orb.tiltZ) * Math.sin(orb.tiltX),
          rotX,
          rotY,
          cx,
          cy,
          scalePx
        );
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.strokeStyle = idx % 2 === 0 ? accentHex : '#38bdf8';
      ctx.globalAlpha = wireframe ? 0.55 : 0.38;
      ctx.lineWidth = wireframe ? 1.2 : 1.6;
      if (wireframe) ctx.setLineDash([4, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    });

    // Nucleus glow
    const nucPt = this.project3D(0, 0, 0, rotX, rotY, cx, cy, scalePx);
    const nucR = 13 * nucPt.scale * zoom;
    if (wireframe) {
      ctx.beginPath();
      ctx.arc(nucPt.sx, nucPt.sy, nucR, 0, Math.PI * 2);
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    } else {
      const grad = ctx.createRadialGradient(nucPt.sx - 3, nucPt.sy - 3, 2, nucPt.sx, nucPt.sy, nucR);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.45, accentHex);
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.2)');
      ctx.beginPath();
      ctx.arc(nucPt.sx, nucPt.sy, nucR, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.shadowColor = accentHex;
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Orbiting electrons + motion trails
    orbitals.forEach((orb, idx) => {
      const baseAngle = phase * orb.speed + orb.phaseOffset;
      for (let t = 5; t >= 0; t--) {
        const a = baseAngle - t * 0.12 * Math.sign(orb.speed);
        const lx = Math.cos(a) * orbitRadius;
        const lz = Math.sin(a) * orbitRadius;
        const pt = this.project3D(
          lx * Math.cos(orb.tiltZ),
          lx * Math.sin(orb.tiltZ) * Math.cos(orb.tiltX) + lz * Math.sin(orb.tiltX),
          lz * Math.cos(orb.tiltX) - lx * Math.sin(orb.tiltZ) * Math.sin(orb.tiltX),
          rotX,
          rotY,
          cx,
          cy,
          scalePx
        );
        const isHead = t === 0;
        const r = (isHead ? 5.2 : 3.2 - t * 0.4) * pt.scale * zoom;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, Math.max(1.2, r), 0, Math.PI * 2);
        ctx.fillStyle = isHead ? '#ffffff' : idx % 2 === 0 ? accentHex : '#38bdf8';
        ctx.globalAlpha = isHead ? 0.95 : (6 - t) * 0.12;
        if (isHead) {
          ctx.shadowColor = accentHex;
          ctx.shadowBlur = 12;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
      }
    });
  }

  private initGalaxyParticles(): void {
    const count = 440;
    const arms = 3;
    this.galaxyParticles = [];
    for (let i = 0; i < count; i++) {
      const arm = i % arms;
      const frac = i / count;
      const radius = 0.12 + Math.pow(frac, 0.72) * 1.65;
      const spinAngle = radius * 2.45;
      const armAngle = (arm / arms) * Math.PI * 2;
      // Deterministic pseudo-random scatter
      const hash1 = Math.sin(i * 12.9898) * 43758.5453;
      const rand1 = hash1 - Math.floor(hash1) - 0.5;
      const hash2 = Math.sin(i * 78.233) * 19341.123;
      const rand2 = hash2 - Math.floor(hash2) - 0.5;

      this.galaxyParticles.push({
        radius,
        angle: armAngle + spinAngle + rand1 * 0.55,
        yOffset: rand2 * (0.28 * (1 - frac * 0.6)),
        size: 1.1 + (1 - frac) * 2.1,
        speed: 0.25 + (1 - frac) * 0.35,
        alpha: 0.35 + (1 - frac) * 0.65,
        arm
      });
    }
  }

  private drawGalaxyVortex(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    accentHex: string,
    wireframe: boolean,
    phase: number,
    rotX: number,
    rotY: number,
    zoom: number
  ): void {
    const cx = w / 2;
    const cy = h / 2 + 8;
    const scalePx = Math.min(w, h) * 0.3 * zoom;

    // Galactic core glow
    const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 34 * zoom);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.35, accentHex);
    coreGrad.addColorStop(1, 'transparent');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 34 * zoom, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    const projected: { pt: ProjectedPoint; p: GalaxyParticle }[] = [];
    for (const p of this.galaxyParticles) {
      const a = p.angle + phase * p.speed * 0.35;
      const x = Math.cos(a) * p.radius;
      const z = Math.sin(a) * p.radius;
      const pt = this.project3D(x, p.yOffset, z, rotX + 0.58, rotY, cx, cy, scalePx);
      projected.push({ pt, p });
    }

    projected.sort((a, b) => b.pt.z - a.pt.z);

    if (wireframe) {
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = 0.26;
      ctx.beginPath();
      for (let i = 0; i < projected.length - 3; i += 3) {
        ctx.moveTo(projected[i].pt.sx, projected[i].pt.sy);
        ctx.lineTo(projected[i + 3].pt.sx, projected[i + 3].pt.sy);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    for (const { pt, p } of projected) {
      const r = Math.max(0.9, p.size * pt.scale * zoom);
      ctx.beginPath();
      ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
      ctx.fillStyle = p.arm === 0 ? accentHex : p.arm === 1 ? '#38bdf8' : '#e2e8f0';
      ctx.globalAlpha = Math.max(0.18, Math.min(1, p.alpha * pt.scale));
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  private drawMicroservices3D(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    accentHex: string,
    wireframe: boolean,
    phase: number,
    rotX: number,
    rotY: number,
    zoom: number,
    hoverX: number,
    hoverY: number
  ): void {
    const cx = w / 2;
    const cy = h / 2 + 8;
    const scalePx = Math.min(w, h) * 0.26 * zoom;

    const projected = this.microNodes.map((node, index) => ({
      index,
      node,
      pt: this.project3D(node.x, node.y, node.z, rotX + 0.18, rotY, cx, cy, scalePx)
    }));

    // Find hovered node
    let hoveredIdx = -1;
    let minDist = 36;
    if (hoverX > -1000) {
      for (const item of projected) {
        const d = Math.hypot(item.pt.sx - hoverX, item.pt.sy - hoverY);
        if (d < minDist) {
          minDist = d;
          hoveredIdx = item.index;
        }
      }
    }

    // Draw edges + animated data packets
    for (let eIdx = 0; eIdx < this.microEdges.length; eIdx++) {
      const [iA, iB] = this.microEdges[eIdx];
      const a = projected[iA].pt;
      const b = projected[iB].pt;
      const isHighlighted = hoveredIdx === iA || hoveredIdx === iB;

      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.strokeStyle = isHighlighted ? accentHex : '#64748b';
      ctx.globalAlpha = isHighlighted ? 0.9 : wireframe ? 0.45 : 0.38;
      ctx.lineWidth = isHighlighted ? 2.2 : 1.3;
      if (wireframe) ctx.setLineDash([4, 3]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      // Animated data packet
      const t = (phase * 0.32 + eIdx * 0.19) % 1;
      const px = a.sx + (b.sx - a.sx) * t;
      const py = a.sy + (b.sy - a.sy) * t;
      ctx.beginPath();
      ctx.arc(px, py, isHighlighted ? 3.5 : 2.4, 0, Math.PI * 2);
      ctx.fillStyle = accentHex;
      ctx.shadowColor = accentHex;
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // Depth sort nodes back-to-front
    const sorted = [...projected].sort((a, b) => b.pt.z - a.pt.z);
    for (const { index, node, pt } of sorted) {
      const isHovered = hoveredIdx === index;
      const boxW = Math.max(66, 76 * pt.scale * Math.min(1.35, zoom));
      const boxH = Math.max(24, 28 * pt.scale * Math.min(1.35, zoom));
      const x = pt.sx - boxW / 2;
      const y = pt.sy - boxH / 2;

      ctx.globalAlpha = Math.max(0.45, Math.min(1, 0.9 - pt.z * 0.16));
      ctx.fillStyle = isHovered ? accentHex : 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = isHovered ? '#ffffff' : accentHex;
      ctx.lineWidth = isHovered ? 2 : 1.25;

      ctx.beginPath();
      ctx.roundRect(x, y, boxW, boxH, 6);
      if (!wireframe) {
        ctx.fill();
      }
      ctx.stroke();

      ctx.fillStyle = isHovered ? '#090d16' : '#f8fafc';
      ctx.font = `700 ${Math.round(9.5 * Math.min(1.25, zoom))}px monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(node.label, pt.sx, pt.sy);
      ctx.globalAlpha = 1;
    }
    ctx.textAlign = 'start';
    ctx.textBaseline = 'alphabetic';
  }

  private drawTerrainMesh(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    accentHex: string,
    wireframe: boolean,
    phase: number,
    rotX: number,
    rotY: number,
    zoom: number
  ): void {
    const cx = w / 2;
    const cy = h / 2 + 16;
    const scalePx = Math.min(w, h) * 0.25 * zoom;
    const gridN = 18;
    const span = 2.6;

    const grid: ProjectedPoint[][] = [];
    for (let r = 0; r < gridN; r++) {
      const row: ProjectedPoint[] = [];
      const z = (r / (gridN - 1) - 0.5) * span;
      for (let c = 0; c < gridN; c++) {
        const x = (c / (gridN - 1) - 0.5) * span;
        const y =
          Math.sin(x * 2.4 + phase * 1.1) * Math.cos(z * 2.4 + phase * 0.8) * 0.38 +
          Math.sin((x + z) * 1.8 - phase) * 0.14;
        row.push(this.project3D(x, y, z, rotX + 0.52, rotY, cx, cy, scalePx));
      }
      grid.push(row);
    }

    for (let r = 0; r < gridN - 1; r++) {
      for (let c = 0; c < gridN - 1; c++) {
        const p0 = grid[r][c];
        const p1 = grid[r][c + 1];
        const p2 = grid[r + 1][c + 1];
        const p3 = grid[r + 1][c];
        const depthAlpha = Math.max(0.15, Math.min(0.85, 0.72 - p0.z * 0.2));

        ctx.beginPath();
        ctx.moveTo(p0.sx, p0.sy);
        ctx.lineTo(p1.sx, p1.sy);
        ctx.lineTo(p2.sx, p2.sy);
        ctx.lineTo(p3.sx, p3.sy);
        ctx.closePath();

        if (!wireframe) {
          ctx.fillStyle = accentHex;
          ctx.globalAlpha = depthAlpha * 0.14;
          ctx.fill();
        }
        ctx.strokeStyle = accentHex;
        ctx.globalAlpha = depthAlpha * (wireframe ? 0.85 : 0.55);
        ctx.lineWidth = wireframe ? 1.1 : 0.9;
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawWaveform(
    canvas: HTMLCanvasElement,
    accentHex: string,
    gridMode: boolean,
    phase: number
  ): void {
    const parent = canvas.parentElement;
    if (parent && parent.clientWidth > 0) {
      const targetW = parent.clientWidth;
      const targetH = parent.clientHeight || 220;
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle oscilloscope grid
    ctx.strokeStyle = gridMode ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.05)';
    ctx.lineWidth = 1;
    const step = gridMode ? 24 : 40;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Multi-harmonic sine waves
    const harmonics = [
      { amp: h * 0.22, freq: 0.02, speed: 1.0, alpha: 0.95, width: 2.5 },
      { amp: h * 0.14, freq: 0.035, speed: 1.6, alpha: 0.5, width: 1.5 },
      { amp: h * 0.08, freq: 0.055, speed: -1.2, alpha: 0.35, width: 1.2 }
    ];

    harmonics.forEach((wave) => {
      ctx.beginPath();
      ctx.strokeStyle = accentHex;
      ctx.globalAlpha = wave.alpha;
      ctx.lineWidth = wave.width;
      ctx.shadowColor = accentHex;
      ctx.shadowBlur = 10;

      for (let x = 0; x <= w; x += 3) {
        const envelope = Math.sin((x / w) * Math.PI);
        const y =
          h / 2 +
          Math.sin(x * wave.freq + phase * wave.speed) * wave.amp * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    });

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  private captureIsoStackSnapshot(card: HoloCardItem, accentHex: string, suffix = 'snapshot'): void {
    const offscreen = document.createElement('canvas');
    offscreen.width = 640;
    offscreen.height = 440;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 640, 440);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(1, '#121826');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 640, 440);

    const layers = [...this.isoStackLayers].reverse();
    layers.forEach((layer, idx) => {
      const cy = 300 - idx * 52;
      ctx.save();
      ctx.translate(320, cy);
      ctx.scale(1, 0.52);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(20, 28, 44, 0.9)';
      ctx.strokeStyle = accentHex;
      ctx.lineWidth = 3;
      ctx.fillRect(-105, -105, 210, 210);
      ctx.strokeRect(-105, -105, 210, 210);
      ctx.restore();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(layer.label.toUpperCase(), 440, cy + 4);
    });

    ctx.fillStyle = accentHex;
    ctx.font = 'bold 18px monospace';
    ctx.fillText('ABHI // 3D ISOMETRIC CLOUD STACK', 40, 48);

    this.downloadDataUrl(offscreen.toDataURL('image/png'), `${card.id}-${suffix}.png`);
    this.showToast(`Saved ${card.title} PNG`);
  }

  private getOrCreateCardInteraction(cardId: string): Card3dInteraction {
    let existing = this.cardInteractions.get(cardId);
    if (!existing) {
      existing = {
        rotX: 0.22,
        rotY: 0,
        dragging: false,
        prevX: 0,
        prevY: 0,
        hoverX: -9999,
        hoverY: -9999,
        hovering: false
      };
      this.cardInteractions.set(cardId, existing);
    }
    return existing;
  }

  private disposeMiniInstances(): void {
    this.miniInstances.forEach((inst) => {
      inst.mesh.geometry.dispose();
      (inst.mesh.material as THREE.Material).dispose();
      if (inst.edges) {
        inst.edges.geometry.dispose();
        (inst.edges.material as THREE.Material).dispose();
      }
      inst.renderer.dispose();
    });
    this.miniInstances.clear();
  }

  private disposePopupScene(): void {
    if (this.popupAnimId !== null) {
      cancelAnimationFrame(this.popupAnimId);
      this.popupAnimId = null;
    }
    if (this.popupMesh) {
      this.popupMesh.geometry.dispose();
      (this.popupMesh.material as THREE.Material).dispose();
      this.popupMesh = null;
    }
    if (this.popupEdges) {
      this.popupEdges.geometry.dispose();
      (this.popupEdges.material as THREE.Material).dispose();
      this.popupEdges = null;
    }
    if (this.popupRenderer) {
      this.popupRenderer.dispose();
      this.popupRenderer = null;
    }
    this.popupScene = null;
    this.popupCamera = null;
    this.popupDragging = false;
  }

  private downloadDataUrl(url: string, filename: string): void {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
  }

  private showToast(msg: string): void {
    this.statusToast.set(msg);
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.statusToast.set(null);
    }, 2400);
  }
}
