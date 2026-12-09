import { Component, ElementRef, ViewChild, ViewChildren, QueryList, AfterViewInit, OnDestroy, HostListener, PLATFORM_ID, inject, signal, computed } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AbhiThreeStageComponent } from '../../shared/abhi-three-stage/abhi-three-stage';

export type SpatialCategory = 'all' | 'hyper-geometry' | 'logistics' | 'work-env';
export type ScenarioId =
  | 'abhi-core'
  | 'abhi-office'
  | 'tesseract'
  | 'order-truck'
  | 'hypersphere'
  | 'warehouse'
  | 'satellite'
  | 'workspace-3d';

export type OrderStage = 'idle' | 'packing' | 'loading' | 'transit' | 'delivered';
export type WorkspaceMode = 'focus' | 'cyber' | 'daylight';

export interface SpatialScenario {
  id: ScenarioId;
  title: string;
  subtitle: string;
  badge: string;
  category: Exclude<SpatialCategory, 'all'>;
  categoryLabel: string;
  metricLabel: string;
}

interface Vec4 {
  x: number;
  y: number;
  z: number;
  w: number;
}

interface WarehousePackage {
  x: number;
  colorType: 'accent' | 'secondary' | 'cyan';
  scanned: boolean;
  zone: 'A' | 'B';
}

interface ThemePalette {
  isDark: boolean;
  accent: string;
  accentSecondary: string;
  textPrimary: string;
  textMuted: string;
  cyberCyan: string;
  bgSecondary: string;
  surfaceTint: string;
  surfaceTintStrong: string;
  strokeTint: string;
  gridTint: string;
}

@Component({
  selector: 'app-spatial-4d',
  standalone: true,
  imports: [CommonModule, AbhiThreeStageComponent],
  templateUrl: './spatial-4d.html',
  styleUrl: './spatial-4d.scss'
})
export class Spatial4d implements AfterViewInit, OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  @ViewChildren('scenarioCanvas')
  private scenarioCanvases!: QueryList<ElementRef<HTMLCanvasElement>>;

  @ViewChild('modalCanvas')
  private modalCanvas?: ElementRef<HTMLCanvasElement>;

  // Filter & Modal state
  readonly activeCategory = signal<SpatialCategory>('all');
  readonly activeModalId = signal<ScenarioId | null>(null);

  // Card 1: 4D Tesseract controls
  readonly tesseractWAngle = signal<number>(35);
  readonly tesseractAutoRotate = signal<boolean>(true);

  // Card 2: Order & Truck Logistics state
  readonly orderStage = signal<OrderStage>('idle');
  readonly orderProgress = signal<number>(0);

  // Card 3: Hypersphere wave state
  readonly hypersphereAutoFlow = signal<boolean>(true);

  // Card 4: Warehouse Conveyor state
  readonly warehouseRunning = signal<boolean>(true);
  readonly warehouseSpeed = signal<1 | 2>(1);

  // Card 5: Satellite Telemetry state
  readonly satelliteLinkActive = signal<boolean>(true);

  // Card 6: Spatial Workspace mode
  readonly workspaceMode = signal<WorkspaceMode>('focus');

  // ABHI Core & Agent Office interactive state
  readonly abhiCoreSwarmDeployed = signal<boolean>(true);
  readonly abhiCoreEnergyState = signal<'IDLE' | 'EXECUTING' | 'LISTENING' | 'VERIFIED'>('EXECUTING');
  readonly abhiOfficeDispatchActive = signal<boolean>(true);

  readonly scenarios: readonly SpatialScenario[] = [
    {
      id: 'abhi-core',
      title: 'ABHI Quantum Arc Reactor Core',
      subtitle: 'Fibonacci 3D quantum dot singularity, dual orbital rings & 10-agent MARK-85 swarm with laser tethers.',
      badge: 'ABHI // 3D CORE',
      category: 'hyper-geometry',
      categoryLabel: '4D Hyper-Geometry',
      metricLabel: '10 AGENTS'
    },
    {
      id: 'abhi-office',
      title: 'ABHI 3D Agent Office Workspace',
      subtitle: '5 autonomous agents (Olivia, Leo, Maya, Alex, Nova) navigating 3D workstations & central holo-table.',
      badge: 'ABHI // WORKSPACE',
      category: 'work-env',
      categoryLabel: 'Work Environments',
      metricLabel: '5 DESKS'
    },
    {
      id: 'tesseract',
      title: 'True 4D Tesseract Hypercube',
      subtitle: '16-vertex, 32-edge 4D (x,y,z,w) rotation in XW/YW/ZW planes with stereographic projection.',
      badge: '4D // TESSERACT',
      category: 'hyper-geometry',
      categoryLabel: '4D Hyper-Geometry',
      metricLabel: '16V / 32E'
    },
    {
      id: 'order-truck',
      title: 'Order & Truck Logistics 3D Simulator',
      subtitle: 'End-to-end fulfillment pipeline: packing, cargo loading, illuminated highway transit & delivery.',
      badge: '3D // LOGISTICS',
      category: 'logistics',
      categoryLabel: 'Real-World Logistics',
      metricLabel: '4-STAGE SIM'
    },
    {
      id: 'hypersphere',
      title: '4D Klein / Hypersphere Wave Manifold',
      subtitle: 'Parametric 4D Clifford-Klein point cloud rotating continuously through the W time dimension.',
      badge: '4D // MANIFOLD',
      category: 'hyper-geometry',
      categoryLabel: '4D Hyper-Geometry',
      metricLabel: '288 PTS'
    },
    {
      id: 'warehouse',
      title: 'Smart Automated Warehouse Conveyor',
      subtitle: 'Isometric 3D belt routing sorted packages beneath an articulated laser scanner arm.',
      badge: 'ISO // CONVEYOR',
      category: 'logistics',
      categoryLabel: 'Real-World Logistics',
      metricLabel: 'AUTO SORT'
    },
    {
      id: 'satellite',
      title: '3D Orbital Satellite & Ground Link',
      subtitle: 'Wireframe 3D globe with inclined orbital satellite and pulsing line-of-sight telemetry beam.',
      badge: '3D // ORBITAL',
      category: 'logistics',
      categoryLabel: 'Real-World Logistics',
      metricLabel: 'LEO 540KM'
    },
    {
      id: 'workspace-3d',
      title: '3D Spatial Developer Work Environment',
      subtitle: 'Interactive isometric dual-monitor workstation, mechanical deck, server tower & ambient lamp.',
      badge: '3D // WORKSPACE',
      category: 'work-env',
      categoryLabel: 'Work Environments',
      metricLabel: '3 MODES'
    }
  ];

  readonly visibleScenarios = computed(() => {
    const cat = this.activeCategory();
    if (cat === 'all') return this.scenarios;
    return this.scenarios.filter((s) => s.category === cat);
  });

  readonly activeModalScenario = computed(() => {
    const id = this.activeModalId();
    if (!id) return null;
    return this.scenarios.find((s) => s.id === id) ?? null;
  });

  readonly orderStageLabel = computed(() => {
    switch (this.orderStage()) {
      case 'idle':
        return 'Idle — Ready to Dispatch';
      case 'packing':
        return '1. Packing Box';
      case 'loading':
        return '2. Loading Truck';
      case 'transit':
        return '3. In Transit';
      case 'delivered':
        return '4. Delivered ✓';
    }
  });

  // Animation & timer handles
  private rafId: number | null = null;
  private orderTimers: ReturnType<typeof setTimeout>[] = [];
  private simTime = 0;
  private lastTimestamp = 0;
  private stageStartTime = 0;

  // Interactive drag rotation for 3D/4D canvases
  private dragRotX = 0.35;
  private dragRotY = 0.45;
  private isDragging = false;
  private lastPointerX = 0;
  private lastPointerY = 0;

  // Precomputed 4D Tesseract geometry (16 vertices, 32 edges)
  private readonly tesseractVertices: Vec4[] = [];
  private readonly tesseractEdges: [number, number][] = [];

  // Warehouse packages state
  private warehousePackages: WarehousePackage[] = [
    { x: 0.12, colorType: 'accent', scanned: false, zone: 'A' },
    { x: 0.45, colorType: 'secondary', scanned: false, zone: 'B' },
    { x: 0.78, colorType: 'cyan', scanned: true, zone: 'A' }
  ];

  constructor() {
    this.initTesseractGeometry();
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.lastTimestamp = performance.now();
    this.startLoop();
  }

  ngOnDestroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearOrderTimers();
  }

  @HostListener('window:keydown.escape')
  onEscapeKey(): void {
    if (this.activeModalId() !== null) {
      this.closeModal();
    }
  }

  setCategory(category: SpatialCategory): void {
    this.activeCategory.set(category);
  }

  openModal(id: ScenarioId): void {
    this.activeModalId.set(id);
  }

  closeModal(): void {
    this.activeModalId.set(null);
  }

  // Card 1 controls
  onWAngleInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.tesseractAutoRotate.set(false);
    this.tesseractWAngle.set(Number(target.value));
  }

  toggleTesseractAutoRotate(): void {
    this.tesseractAutoRotate.update((v) => !v);
  }

  // Card 2 controls
  placeOrderAndDispatch(): void {
    if (this.orderStage() !== 'idle' && this.orderStage() !== 'delivered') {
      return;
    }
    this.clearOrderTimers();
    this.orderStage.set('packing');
    this.orderProgress.set(0);
    this.stageStartTime = performance.now();

    this.orderTimers.push(
      setTimeout(() => {
        this.orderStage.set('loading');
        this.stageStartTime = performance.now();
      }, 2100),
      setTimeout(() => {
        this.orderStage.set('transit');
        this.stageStartTime = performance.now();
      }, 4200),
      setTimeout(() => {
        this.orderStage.set('delivered');
        this.orderProgress.set(100);
        this.stageStartTime = performance.now();
      }, 7600)
    );
  }

  resetOrderSim(): void {
    this.clearOrderTimers();
    this.orderStage.set('idle');
    this.orderProgress.set(0);
  }

  // Card 3 controls
  toggleHypersphereFlow(): void {
    this.hypersphereAutoFlow.update((v) => !v);
  }

  // Card 4 controls
  toggleWarehouseRun(): void {
    this.warehouseRunning.update((v) => !v);
  }

  toggleWarehouseSpeed(): void {
    this.warehouseSpeed.update((s) => (s === 1 ? 2 : 1));
  }

  // Card 5 controls
  toggleSatelliteLink(): void {
    this.satelliteLinkActive.update((v) => !v);
  }

  // Card 6 controls
  setWorkspaceMode(mode: WorkspaceMode): void {
    this.workspaceMode.set(mode);
  }

  toggleAbhiCoreSwarm(): void {
    this.abhiCoreSwarmDeployed.update((v) => !v);
  }

  cycleAbhiCoreEnergy(): void {
    const order: ('IDLE' | 'EXECUTING' | 'LISTENING' | 'VERIFIED')[] = ['IDLE', 'EXECUTING', 'LISTENING', 'VERIFIED'];
    const next = order[(order.indexOf(this.abhiCoreEnergyState()) + 1) % order.length];
    this.abhiCoreEnergyState.set(next);
  }

  toggleAbhiOfficeDispatch(): void {
    this.abhiOfficeDispatchActive.update((v) => !v);
  }

  // Pointer drag interaction for spatial rotation
  onCanvasPointerDown(event: PointerEvent): void {
    this.isDragging = true;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
  }

  onCanvasPointerMove(event: PointerEvent): void {
    if (!this.isDragging) return;
    const dx = event.clientX - this.lastPointerX;
    const dy = event.clientY - this.lastPointerY;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.dragRotY += dx * 0.008;
    this.dragRotX = Math.max(-1.1, Math.min(1.1, this.dragRotX + dy * 0.008));
  }

  onCanvasPointerUp(): void {
    this.isDragging = false;
  }

  private clearOrderTimers(): void {
    for (const t of this.orderTimers) {
      clearTimeout(t);
    }
    this.orderTimers = [];
  }

  private initTesseractGeometry(): void {
    for (let i = 0; i < 16; i++) {
      this.tesseractVertices.push({
        x: i & 1 ? 1 : -1,
        y: i & 2 ? 1 : -1,
        z: i & 4 ? 1 : -1,
        w: i & 8 ? 1 : -1
      });
    }
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const diff = i ^ j;
        if (diff !== 0 && (diff & (diff - 1)) === 0) {
          this.tesseractEdges.push([i, j]);
        }
      }
    }
  }

  private startLoop(): void {
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - this.lastTimestamp) / 1000);
      this.lastTimestamp = now;
      this.simTime += dt;

      if (this.tesseractAutoRotate()) {
        this.tesseractWAngle.update((deg) => (deg + dt * 36) % 360);
      }

      if (this.warehouseRunning()) {
        const speedFactor = this.warehouseSpeed() * 0.16 * dt;
        for (const pkg of this.warehousePackages) {
          pkg.x += speedFactor;
          if (pkg.x > 0.44 && pkg.x < 0.56) {
            pkg.scanned = true;
          }
          if (pkg.x > 1.08) {
            pkg.x = -0.08;
            pkg.scanned = false;
            pkg.zone = pkg.zone === 'A' ? 'B' : 'A';
          }
        }
      }

      const palette = this.readThemePalette();
      this.renderVisibleCanvases(now, palette);

      this.rafId = requestAnimationFrame(tick);
    };

    this.rafId = requestAnimationFrame(tick);
  }

  private readThemePalette(): ThemePalette {
    const style = getComputedStyle(document.documentElement);
    const isDark = document.body.getAttribute('data-mode') !== 'light';
    return {
      isDark,
      accent: style.getPropertyValue('--accent').trim() || '#F24E90',
      accentSecondary: style.getPropertyValue('--accent-secondary').trim() || '#FF6B00',
      textPrimary: style.getPropertyValue('--text-primary').trim() || (isDark ? '#ffffff' : '#0f172a'),
      textMuted: style.getPropertyValue('--text-muted').trim() || '#64748b',
      cyberCyan: isDark ? (style.getPropertyValue('--cyber-cyan').trim() || '#00f0ff') : '#0284c7',
      bgSecondary: style.getPropertyValue('--bg-secondary').trim() || (isDark ? '#1a050c' : '#f1f5f9'),
      surfaceTint: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(15, 23, 42, 0.05)',
      surfaceTintStrong: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(15, 23, 42, 0.12)',
      strokeTint: isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(15, 23, 42, 0.24)',
      gridTint: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.12)'
    };
  }

  private renderVisibleCanvases(now: number, palette: ThemePalette): void {
    if (this.scenarioCanvases) {
      for (const ref of this.scenarioCanvases) {
        const canvas = ref.nativeElement;
        const id = canvas.dataset['scenario'] as ScenarioId | undefined;
        if (id) {
          this.renderScenarioToCanvas(canvas, id, now, palette, false);
        }
      }
    }

    const modalId = this.activeModalId();
    if (modalId && this.modalCanvas?.nativeElement) {
      this.renderScenarioToCanvas(this.modalCanvas.nativeElement, modalId, now, palette, true);
    }
  }

  private renderScenarioToCanvas(
    canvas: HTMLCanvasElement,
    id: ScenarioId,
    now: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);
    const w = rect.width;
    const h = rect.height;
    ctx.clearRect(0, 0, w, h);

    switch (id) {
      case 'abhi-core':
        this.drawAbhiCore(ctx, w, h, palette, isModal);
        break;
      case 'abhi-office':
        this.drawAbhiOffice(ctx, w, h, palette, isModal);
        break;
      case 'tesseract':
        this.drawTesseract(ctx, w, h, palette, isModal);
        break;
      case 'order-truck':
        this.drawOrderTruck(ctx, w, h, now, palette, isModal);
        break;
      case 'hypersphere':
        this.drawHypersphere(ctx, w, h, palette, isModal);
        break;
      case 'warehouse':
        this.drawWarehouse(ctx, w, h, palette, isModal);
        break;
      case 'satellite':
        this.drawSatellite(ctx, w, h, palette, isModal);
        break;
      case 'workspace-3d':
        this.drawWorkspace3d(ctx, w, h, palette, isModal);
        break;
    }

    ctx.restore();
  }

  /* ========================================================================
     1. TRUE 4D TESSERACT HYPERCUBE
     ======================================================================== */
  private drawTesseract(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * (isModal ? 0.25 : 0.27);

    const wRad = (this.tesseractWAngle() * Math.PI) / 180;
    const ywRad = wRad * 0.72 + this.simTime * (this.tesseractAutoRotate() ? 0.35 : 0);
    const zwRad = wRad * 0.45;
    const rotY = this.dragRotY + (this.tesseractAutoRotate() ? this.simTime * 0.28 : 0);
    const rotX = this.dragRotX;

    // Subtle 4D coordinate grid backdrop
    ctx.strokeStyle = palette.gridTint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 1.45, 0, Math.PI * 2);
    ctx.stroke();

    const projected: { sx: number; sy: number; wVal: number; zVal: number }[] = [];

    for (const v of this.tesseractVertices) {
      // XW plane rotation
      let x = v.x * Math.cos(wRad) - v.w * Math.sin(wRad);
      let w4 = v.x * Math.sin(wRad) + v.w * Math.cos(wRad);
      let y = v.y;
      let z = v.z;

      // YW plane rotation
      const y2 = y * Math.cos(ywRad) - w4 * Math.sin(ywRad);
      const w2 = y * Math.sin(ywRad) + w4 * Math.cos(ywRad);
      y = y2;
      w4 = w2;

      // ZW plane rotation
      const z2 = z * Math.cos(zwRad) - w4 * Math.sin(zwRad);
      const w3 = z * Math.sin(zwRad) + w4 * Math.cos(zwRad);
      z = z2;
      w4 = w3;

      // Stereographic 4D -> 3D projection
      const dist4 = 2.65;
      const p4 = dist4 / (dist4 - w4);
      const x3 = x * p4;
      const y3 = y * p4;
      const z3 = z * p4;

      // 3D camera rotation (dragRotX, rotY)
      const rx = x3 * Math.cos(rotY) - z3 * Math.sin(rotY);
      const rz = x3 * Math.sin(rotY) + z3 * Math.cos(rotY);
      const ry = y3 * Math.cos(rotX) - rz * Math.sin(rotX);
      const rz2 = y3 * Math.sin(rotX) + rz * Math.cos(rotX);

      // Perspective 3D -> 2D
      const dist3 = 3.8;
      const p3 = dist3 / (dist3 - rz2);
      projected.push({
        sx: cx + rx * p3 * scale,
        sy: cy + ry * p3 * scale,
        wVal: w4,
        zVal: rz2
      });
    }

    // Draw 32 edges
    for (const [i, j] of this.tesseractEdges) {
      const a = projected[i];
      const b = projected[j];
      const avgW = (a.wVal + b.wVal) * 0.5;
      const alpha = Math.max(0.22, Math.min(0.95, 0.55 + avgW * 0.28));

      ctx.beginPath();
      ctx.moveTo(a.sx, a.sy);
      ctx.lineTo(b.sx, b.sy);
      ctx.lineWidth = avgW > 0.1 ? 2.1 : 1.25;
      ctx.strokeStyle = avgW > 0 ? palette.accent : palette.cyberCyan;
      ctx.globalAlpha = alpha;
      ctx.stroke();
    }

    // Draw 16 vertices
    ctx.globalAlpha = 1;
    for (const p of projected) {
      const radius = Math.max(2.2, 4.2 + p.wVal * 1.4);
      ctx.beginPath();
      ctx.arc(p.sx, p.sy, radius, 0, Math.PI * 2);
      ctx.fillStyle = p.wVal > 0 ? palette.accentSecondary : palette.cyberCyan;
      ctx.fill();
      ctx.strokeStyle = palette.textPrimary;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    // HUD readout
    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`W-PLANE: ${Math.round(this.tesseractWAngle())}°`, 12, h - 12);
  }

  /* ========================================================================
     2. REAL-WORLD ORDER & TRUCK LOGISTICS 3D SIMULATOR
     ======================================================================== */
  private drawOrderTruck(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    now: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const stage = this.orderStage();
    const elapsed = (now - this.stageStartTime) / 1000;
    const roadY = h * 0.76;

    // Ground & highway strip
    ctx.fillStyle = palette.surfaceTint;
    ctx.fillRect(0, roadY, w, h - roadY);
    ctx.strokeStyle = palette.strokeTint;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, roadY);
    ctx.lineTo(w, roadY);
    ctx.stroke();

    // Scrolling road dashes during transit
    const dashScroll = stage === 'transit' ? (this.simTime * 190) % 44 : 0;
    ctx.strokeStyle = palette.strokeTint;
    ctx.lineWidth = 2;
    ctx.setLineDash([18, 26]);
    ctx.lineDashOffset = dashScroll;
    ctx.beginPath();
    ctx.moveTo(10, roadY + (h - roadY) * 0.5);
    ctx.lineTo(w - 10, roadY + (h - roadY) * 0.5);
    ctx.stroke();
    ctx.setLineDash([]);

    // Warehouse dock on left
    const dockW = isModal ? 86 : 56;
    const dockH = isModal ? 96 : 64;
    ctx.fillStyle = palette.surfaceTint;
    ctx.strokeStyle = palette.strokeTint;
    ctx.lineWidth = 1.2;
    ctx.fillRect(14, roadY - dockH, dockW, dockH);
    ctx.strokeRect(14, roadY - dockH, dockW, dockH);
    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 9px "JetBrains Mono", monospace';
    ctx.fillText('HUB-01', 20, roadY - dockH + 14);

    // Destination pin on right
    const destX = w - (isModal ? 64 : 42);
    ctx.strokeStyle = stage === 'delivered' ? palette.cyberCyan : palette.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(destX, roadY - 26, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(destX, roadY - 16);
    ctx.lineTo(destX, roadY);
    ctx.stroke();

    // Calculate truck X position
    let truckX = dockW + 24;
    if (stage === 'transit') {
      const t = Math.min(1, elapsed / 3.4);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      truckX = dockW + 24 + eased * (destX - (dockW + 24) - (isModal ? 128 : 96));
    } else if (stage === 'delivered') {
      truckX = destX - (isModal ? 128 : 96);
    }

    const truckW = isModal ? 116 : 84;
    const truckH = isModal ? 54 : 40;
    const truckY = roadY - truckH - 10;

    // Headlight beam in transit
    if (stage === 'transit') {
      const cabFrontX = truckX + truckW + (isModal ? 26 : 18);
      const beamGrad = ctx.createLinearGradient(cabFrontX, truckY + truckH * 0.6, cabFrontX + 95, truckY + truckH);
      beamGrad.addColorStop(0, 'rgba(255, 220, 120, 0.55)');
      beamGrad.addColorStop(1, 'rgba(255, 220, 120, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(cabFrontX, truckY + truckH * 0.58);
      ctx.lineTo(cabFrontX + 95, truckY + truckH * 0.25);
      ctx.lineTo(cabFrontX + 95, roadY);
      ctx.closePath();
      ctx.fill();
    }

    // Truck cargo bay (3D isometric depth offset)
    ctx.fillStyle = palette.surfaceTintStrong;
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.6;
    ctx.fillRect(truckX, truckY, truckW * 0.72, truckH);
    ctx.strokeRect(truckX, truckY, truckW * 0.72, truckH);

    // 3D top roof slant on cargo bay
    ctx.beginPath();
    ctx.moveTo(truckX, truckY);
    ctx.lineTo(truckX + 10, truckY - 8);
    ctx.lineTo(truckX + truckW * 0.72 + 10, truckY - 8);
    ctx.lineTo(truckX + truckW * 0.72, truckY);
    ctx.closePath();
    ctx.fillStyle = palette.surfaceTintStrong;
    ctx.fill();
    ctx.stroke();

    // Truck cab
    const cabX = truckX + truckW * 0.72 + 2;
    const cabW = truckW * 0.34;
    ctx.fillStyle = palette.accentSecondary;
    ctx.globalAlpha = 0.85;
    ctx.fillRect(cabX, truckY + truckH * 0.24, cabW, truckH * 0.76);
    ctx.globalAlpha = 1;
    // Cab windshield
    ctx.fillStyle = palette.cyberCyan;
    ctx.globalAlpha = 0.65;
    ctx.fillRect(cabX + cabW * 0.42, truckY + truckH * 0.32, cabW * 0.48, truckH * 0.3);
    ctx.globalAlpha = 1;

    // Wheels
    const wheelR = isModal ? 9 : 6.5;
    const wheelCenters = [truckX + 16, truckX + truckW * 0.56, cabX + cabW * 0.6];
    const wheelAngle = stage === 'transit' ? this.simTime * 14 : 0;
    for (const wx of wheelCenters) {
      const wy = roadY - wheelR;
      ctx.beginPath();
      ctx.arc(wx, wy, wheelR, 0, Math.PI * 2);
      ctx.fillStyle = '#11151f';
      ctx.fill();
      ctx.strokeStyle = palette.textPrimary;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      // Wheel spoke
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(wheelAngle) * (wheelR - 2), wy + Math.sin(wheelAngle) * (wheelR - 2));
      ctx.stroke();
    }

    // Stage 1 & 2: Animated Package Box
    const boxSize = isModal ? 22 : 16;
    if (stage === 'idle' || stage === 'packing') {
      const boxX = dockW + 4;
      const boxY = roadY - boxSize;
      ctx.fillStyle = palette.accentSecondary;
      ctx.fillRect(boxX, boxY, boxSize, boxSize);
      ctx.strokeStyle = palette.textPrimary;
      ctx.strokeRect(boxX, boxY, boxSize, boxSize);

      if (stage === 'packing') {
        const dropT = Math.min(1, elapsed / 1.1);
        const itemY = boxY - 36 * (1 - dropT);
        ctx.fillStyle = palette.cyberCyan;
        ctx.fillRect(boxX + 4, itemY + 4, boxSize - 8, boxSize - 8);
        // Sealing flaps after drop
        if (elapsed > 1.1) {
          const flapT = Math.min(1, (elapsed - 1.1) / 0.8);
          ctx.strokeStyle = palette.accent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(boxX, boxY);
          ctx.lineTo(boxX + (boxSize * 0.5) * flapT, boxY - 5 * (1 - flapT));
          ctx.moveTo(boxX + boxSize, boxY);
          ctx.lineTo(boxX + boxSize - (boxSize * 0.5) * flapT, boxY - 5 * (1 - flapT));
          ctx.stroke();
        }
      }
    } else if (stage === 'loading') {
      const loadT = Math.min(1, elapsed / 1.9);
      const startX = dockW + 4;
      const targetBoxX = truckX + truckW * 0.25;
      const curX = startX + (targetBoxX - startX) * loadT;
      const curY = roadY - boxSize - Math.sin(loadT * Math.PI) * 14;
      ctx.fillStyle = palette.accentSecondary;
      ctx.fillRect(curX, curY, boxSize, boxSize);
      ctx.strokeStyle = palette.textPrimary;
      ctx.strokeRect(curX, curY, boxSize, boxSize);
    } else if (stage === 'delivered') {
      // Delivered checkmark badge
      ctx.fillStyle = palette.cyberCyan;
      ctx.beginPath();
      ctx.arc(destX, roadY - 54, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#071018';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(destX - 6, roadY - 54);
      ctx.lineTo(destX - 1, roadY - 49);
      ctx.lineTo(destX + 7, roadY - 59);
      ctx.stroke();
    }

    // Stage status HUD
    ctx.fillStyle = palette.textPrimary;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(this.orderStageLabel().toUpperCase(), 14, 22);
  }

  /* ========================================================================
     3. 4D KLEIN / HYPERSPHERE WAVE MANIFOLD
     ======================================================================== */
  private drawHypersphere(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const scale = Math.min(w, h) * (isModal ? 0.3 : 0.32);
    const t = this.hypersphereAutoFlow() ? this.simTime * 0.85 : 1.2;

    const uSteps = 24;
    const vSteps = 12;

    for (let iu = 0; iu < uSteps; iu++) {
      const u = (iu / uSteps) * Math.PI * 2;
      for (let iv = 0; iv < vSteps; iv++) {
        const v = (iv / vSteps) * Math.PI * 2;

        // 4D Clifford Torus / Hypersphere wave embedding
        const r1 = 0.72 + 0.16 * Math.sin(u * 2 + t);
        const r2 = 0.68 + 0.16 * Math.cos(v * 2 - t);
        const x4 = r1 * Math.cos(u);
        const y4 = r1 * Math.sin(u);
        const z4 = r2 * Math.cos(v);
        const w4 = r2 * Math.sin(v);

        // Rotate in XW and ZW planes
        const xw = x4 * Math.cos(t * 0.7) - w4 * Math.sin(t * 0.7);
        const wRot = x4 * Math.sin(t * 0.7) + w4 * Math.cos(t * 0.7);

        // Stereographic 4D -> 3D
        const p4 = 2.4 / (2.4 - wRot);
        const x3 = xw * p4;
        const y3 = y4 * p4;
        const z3 = z4 * p4;

        // 3D tilt
        const rotY = this.dragRotY + t * 0.25;
        const rx = x3 * Math.cos(rotY) - z3 * Math.sin(rotY);
        const rz = x3 * Math.sin(rotY) + z3 * Math.cos(rotY);
        const ry = y3 * Math.cos(this.dragRotX) - rz * Math.sin(this.dragRotX);
        const rz2 = y3 * Math.sin(this.dragRotX) + rz * Math.cos(this.dragRotX);

        const p3 = 3.2 / (3.2 - rz2);
        const sx = cx + rx * p3 * scale;
        const sy = cy + ry * p3 * scale;
        const dotR = Math.max(1.2, 2.3 * p3);

        ctx.beginPath();
        ctx.arc(sx, sy, dotR, 0, Math.PI * 2);
        ctx.fillStyle = wRot > 0 ? palette.accent : palette.cyberCyan;
        ctx.globalAlpha = Math.max(0.2, Math.min(0.95, 0.55 + wRot * 0.35));
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  /* ========================================================================
     4. SMART AUTOMATED WAREHOUSE CONVEYOR
     ======================================================================== */
  private drawWarehouse(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const beltY = h * 0.68;
    const beltH = isModal ? 28 : 22;
    const beltLeft = w * 0.08;
    const beltRight = w * 0.92;
    const beltW = beltRight - beltLeft;

    // Conveyor track
    ctx.fillStyle = palette.surfaceTint;
    ctx.strokeStyle = palette.strokeTint;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(beltLeft, beltY, beltW, beltH, beltH / 2);
    ctx.fill();
    ctx.stroke();

    // Moving belt rollers
    const rollerCount = 9;
    for (let i = 0; i < rollerCount; i++) {
      const rx = beltLeft + 16 + (i / (rollerCount - 1)) * (beltW - 32);
      ctx.beginPath();
      ctx.arc(rx, beltY + beltH * 0.5, 4, 0, Math.PI * 2);
      ctx.fillStyle = palette.textMuted;
      ctx.fill();
    }

    // Robotic scanner gantry & arm
    const scanX = w * 0.5;
    const armAngle = Math.sin(this.simTime * 2.2) * 0.08;
    ctx.strokeStyle = palette.textPrimary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(scanX - 18, beltY);
    ctx.lineTo(scanX - 18, h * 0.22);
    ctx.lineTo(scanX + Math.sin(armAngle) * 10, h * 0.22);
    ctx.lineTo(scanX + Math.sin(armAngle) * 10, h * 0.34);
    ctx.stroke();

    // Scanner head
    ctx.fillStyle = palette.accent;
    ctx.fillRect(scanX - 14 + Math.sin(armAngle) * 10, h * 0.34, 28, 10);

    // Pulsing laser scan cone
    if (this.warehouseRunning()) {
      const laserAlpha = 0.25 + 0.25 * Math.sin(this.simTime * 8);
      ctx.fillStyle = `rgba(0, 240, 255, ${laserAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.moveTo(scanX + Math.sin(armAngle) * 10, h * 0.34 + 10);
      ctx.lineTo(scanX - 24, beltY);
      ctx.lineTo(scanX + 24, beltY);
      ctx.closePath();
      ctx.fill();
    }

    // Packages on conveyor
    const pkgSize = isModal ? 34 : 26;
    for (const pkg of this.warehousePackages) {
      const px = beltLeft + pkg.x * beltW - pkgSize * 0.5;
      const py = beltY - pkgSize;
      if (px < beltLeft - 20 || px > beltRight + 10) continue;

      const color =
        pkg.colorType === 'accent'
          ? palette.accent
          : pkg.colorType === 'secondary'
            ? palette.accentSecondary
            : palette.cyberCyan;

      // Isometric top face
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + 8, py - 6);
      ctx.lineTo(px + pkgSize + 8, py - 6);
      ctx.lineTo(px + pkgSize, py);
      ctx.closePath();
      ctx.fill();

      // Front face
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.85;
      ctx.fillRect(px, py, pkgSize, pkgSize);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = palette.textPrimary;
      ctx.lineWidth = 1;
      ctx.strokeRect(px, py, pkgSize, pkgSize);

      if (pkg.scanned) {
        ctx.fillStyle = palette.textPrimary;
        ctx.font = '700 8px "JetBrains Mono", monospace';
        ctx.fillText(pkg.zone, px + pkgSize * 0.35, py + pkgSize * 0.6);
      }
    }

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(
      `BELT: ${this.warehouseRunning() ? 'ACTIVE' : 'PAUSED'} // ${this.warehouseSpeed()}x`,
      12,
      20
    );
  }

  /* ========================================================================
     5. 3D ORBITAL SATELLITE & GROUND LINK
     ======================================================================== */
  private drawSatellite(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const cx = w * 0.5;
    const cy = h * 0.54;
    const globeR = Math.min(w, h) * (isModal ? 0.28 : 0.29);
    const spin = this.simTime * 0.35;

    // Globe outer sphere
    ctx.beginPath();
    ctx.arc(cx, cy, globeR, 0, Math.PI * 2);
    ctx.fillStyle = palette.surfaceTint;
    ctx.fill();
    ctx.strokeStyle = palette.cyberCyan;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Latitude lines
    for (const lat of [-0.5, 0, 0.5]) {
      const ly = cy + lat * globeR;
      const lr = Math.sqrt(Math.max(0, 1 - lat * lat)) * globeR;
      ctx.beginPath();
      ctx.ellipse(cx, ly, lr, lr * 0.25, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Rotating longitude meridians
    for (let i = 0; i < 4; i++) {
      const a = spin + (i * Math.PI) / 4;
      const rx = Math.abs(Math.cos(a)) * globeR;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.max(2, rx), globeR, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Ground station pin
    const gsX = cx + Math.sin(spin + 0.6) * globeR * 0.72;
    const gsY = cy + globeR * 0.22;
    ctx.beginPath();
    ctx.arc(gsX, gsY, 4, 0, Math.PI * 2);
    ctx.fillStyle = palette.accentSecondary;
    ctx.fill();

    // Orbit ellipse & satellite position
    const orbitRx = globeR * 1.65;
    const orbitRy = globeR * 0.62;
    const orbitTilt = -0.35;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(orbitTilt);
    ctx.strokeStyle = palette.strokeTint;
    ctx.setLineDash([4, 6]);
    ctx.beginPath();
    ctx.ellipse(0, 0, orbitRx, orbitRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    const satAngle = this.simTime * 1.15;
    const ox = Math.cos(satAngle) * orbitRx;
    const oy = Math.sin(satAngle) * orbitRy;
    const satX = cx + ox * Math.cos(orbitTilt) - oy * Math.sin(orbitTilt);
    const satY = cy + ox * Math.sin(orbitTilt) + oy * Math.cos(orbitTilt);

    // Pulsing telemetry beam
    if (this.satelliteLinkActive()) {
      const pulse = 0.4 + 0.5 * Math.abs(Math.sin(this.simTime * 4));
      ctx.strokeStyle = palette.accent;
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(satX, satY);
      ctx.lineTo(gsX, gsY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    // Draw Satellite body + solar panels
    ctx.save();
    ctx.translate(satX, satY);
    ctx.rotate(orbitTilt);
    ctx.fillStyle = palette.cyberCyan;
    ctx.fillRect(-16, -3, 10, 6);
    ctx.fillRect(6, -3, 10, 6);
    ctx.fillStyle = palette.textPrimary;
    ctx.fillRect(-5, -5, 10, 10);
    ctx.restore();
  }

  /* ========================================================================
     6. 3D SPATIAL DEVELOPER WORK ENVIRONMENT
     ======================================================================== */
  private drawWorkspace3d(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const mode = this.workspaceMode();
    const cx = w * 0.5;
    const cy = h * 0.62;
    const s = isModal ? 1.32 : 0.92;

    const screenColor =
      mode === 'cyber' ? palette.cyberCyan : mode === 'daylight' ? '#38bdf8' : palette.accent;
    const lampGlow =
      mode === 'cyber'
        ? 'rgba(0, 240, 255, 0.16)'
        : mode === 'daylight'
          ? 'rgba(255, 255, 255, 0.22)'
          : 'rgba(255, 165, 64, 0.2)';

    // Ambient lamp cone
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.moveTo(cx - 86 * s, cy - 58 * s);
    ctx.lineTo(cx - 125 * s, cy + 16 * s);
    ctx.lineTo(cx - 35 * s, cy + 16 * s);
    ctx.closePath();
    ctx.fill();

    // Isometric desk top
    ctx.fillStyle = palette.surfaceTintStrong;
    ctx.strokeStyle = palette.strokeTint;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx - 115 * s, cy + 6 * s);
    ctx.lineTo(cx - 75 * s, cy - 30 * s);
    ctx.lineTo(cx + 110 * s, cy - 30 * s);
    ctx.lineTo(cx + 75 * s, cy + 28 * s);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dual glowing monitors
    const drawMonitor = (mx: number, my: number, mw: number, mh: number, skew: number) => {
      ctx.fillStyle = 'rgba(10, 14, 24, 0.9)';
      ctx.strokeStyle = screenColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + mw, my + skew);
      ctx.lineTo(mx + mw, my + mh + skew);
      ctx.lineTo(mx, my + mh);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Animated code lines inside monitor
      ctx.fillStyle = screenColor;
      ctx.globalAlpha = 0.7;
      for (let line = 0; line < 4; line++) {
        const lw = ((Math.sin(this.simTime * 2 + line * 1.7) + 1) * 0.35 + 0.25) * (mw - 12);
        const ly = my + 8 + line * 7;
        ctx.fillRect(mx + 6, ly + (skew * 0.2), lw, 2.5);
      }
      ctx.globalAlpha = 1;
    };

    drawMonitor(cx - 56 * s, cy - 72 * s, 54 * s, 36 * s, -4 * s);
    drawMonitor(cx + 4 * s, cy - 76 * s, 56 * s, 36 * s, 6 * s);

    // Mechanical keyboard
    ctx.fillStyle = palette.surfaceTintStrong;
    ctx.strokeStyle = screenColor;
    ctx.lineWidth = 1;
    ctx.fillRect(cx - 32 * s, cy - 10 * s, 52 * s, 14 * s);
    ctx.strokeRect(cx - 32 * s, cy - 10 * s, 52 * s, 14 * s);

    // Server tower on right side of desk
    ctx.fillStyle = palette.surfaceTint;
    ctx.strokeStyle = palette.strokeTint;
    ctx.fillRect(cx + 68 * s, cy - 54 * s, 26 * s, 48 * s);
    ctx.strokeRect(cx + 68 * s, cy - 54 * s, 26 * s, 48 * s);
    // Pulsing LED strip on tower
    ctx.fillStyle = screenColor;
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(this.simTime * 5);
    ctx.fillRect(cx + 72 * s, cy - 48 * s, 3 * s, 34 * s);
    ctx.globalAlpha = 1;

    // Ambient desk lamp
    ctx.strokeStyle = palette.textPrimary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 88 * s, cy - 14 * s);
    ctx.lineTo(cx - 96 * s, cy - 46 * s);
    ctx.lineTo(cx - 82 * s, cy - 58 * s);
    ctx.stroke();

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`ENV: ${mode.toUpperCase()}`, 12, 20);
  }

  // =========================================================================
  // 7. ABHI QUANTUM ARC REACTOR CORE (Fibonacci Dot Sphere + 10-Agent Swarm)
  // =========================================================================
  private drawAbhiCore(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) * (isModal ? 0.24 : 0.25);
    const t = this.simTime;
    const deployed = this.abhiCoreSwarmDeployed();
    const energy = this.abhiCoreEnergyState();

    const coreColor =
      energy === 'EXECUTING'
        ? palette.cyberCyan
        : energy === 'LISTENING'
          ? palette.accent
          : energy === 'VERIFIED'
            ? '#10b981'
            : palette.accentSecondary;

    // 1. Plasma Corona Glow
    const glow = ctx.createRadialGradient(cx, cy, scale * 0.1, cx, cy, scale * 1.45);
    glow.addColorStop(0, `${coreColor}55`);
    glow.addColorStop(0.5, `${palette.accent}22`);
    glow.addColorStop(1, 'transparent');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // 2. Dual Orbital Rings
    const drawOrbitalRing = (rx: number, ry: number, tilt: number, speed: number, color: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt + t * speed);
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = isModal ? 2 : 1.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    };
    drawOrbitalRing(scale * 1.15, scale * 0.36, 0.4, 0.45, coreColor);
    drawOrbitalRing(scale * 1.28, scale * 0.42, -0.6, -0.35, palette.accent);

    // 3. Fibonacci Quantum Dot Sphere (240 points projected in 3D)
    const numDots = isModal ? 320 : 180;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const rotY = t * 0.55 + this.dragRotY;
    const rotX = 0.35 + this.dragRotX;

    for (let i = 0; i < numDots; i++) {
      const y = 1 - (i / (numDots - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const wave = 1 + 0.08 * Math.sin(t * 3.5 + i * 0.3);
      const px = Math.cos(theta) * r * wave;
      const py = y * wave;
      const pz = Math.sin(theta) * r * wave;

      // Rotate Y then X
      const x1 = px * Math.cos(rotY) - pz * Math.sin(rotY);
      const z1 = px * Math.sin(rotY) + pz * Math.cos(rotY);
      const y2 = py * Math.cos(rotX) - z1 * Math.sin(rotX);
      const z2 = py * Math.sin(rotX) + z1 * Math.cos(rotX);

      const persp = 3.2 / (3.2 - z2);
      const sx = cx + x1 * scale * 0.88 * persp;
      const sy = cy + y2 * scale * 0.88 * persp;
      const alpha = Math.max(0.18, Math.min(1, (z2 + 1.2) / 2.2));

      ctx.fillStyle = coreColor;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, (isModal ? 2.4 : 1.8) * persp, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 4. 10 Orbiting MARK-Series Swarm Agents + Laser Tethers
    const agentNames = ['CMD', 'WEB', 'MEM', 'SEC', 'QA', 'RAG', 'OS', 'NET', 'OPT', 'LOG'];
    const agentColors = ['#00f0ff', '#10b981', '#a855f7', '#f59e0b', '#f24e90', '#38bdf8', '#f97316', '#22d3ee', '#eab308', '#ec4899'];
    const orbitR = deployed ? scale * 1.55 : scale * 0.48;

    for (let a = 0; a < agentNames.length; a++) {
      const angle = (a / agentNames.length) * Math.PI * 2 + t * 0.42;
      const ax3d = Math.cos(angle) * orbitR;
      const az3d = Math.sin(angle) * orbitR;
      const ay3d = Math.sin(t * 2.2 + a) * (deployed ? 12 : 4);

      const persp = 420 / (420 - az3d);
      const sx = cx + ax3d * persp;
      const sy = cy + (ay3d + az3d * 0.28) * persp;

      if (deployed) {
        ctx.strokeStyle = agentColors[a];
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sx, sy);
        ctx.stroke();
      }

      ctx.globalAlpha = 0.95;
      ctx.fillStyle = agentColors[a];
      ctx.beginPath();
      ctx.arc(sx, sy, (isModal ? 6.5 : 4.2) * persp, 0, Math.PI * 2);
      ctx.fill();

      if (isModal) {
        ctx.fillStyle = palette.textPrimary;
        ctx.font = '600 9px "JetBrains Mono", monospace';
        ctx.fillText(agentNames[a], sx + 9, sy + 3);
      }
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`STATE: ${energy} // ${deployed ? 'SWARM DEPLOYED' : 'DOCKED'}`, 12, 20);
  }

  // =========================================================================
  // 8. ABHI 3D AGENT OFFICE WORKSPACE (5 Autonomous Agents + Holo Table)
  // =========================================================================
  private drawAbhiOffice(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    palette: ThemePalette,
    isModal: boolean
  ): void {
    const cx = w / 2;
    const cy = h * 0.56;
    const s = Math.min(w, h) * (isModal ? 0.0042 : 0.0044);
    const t = this.simTime;
    const dispatched = this.abhiOfficeDispatchActive();

    const iso = (x: number, y: number, z: number): [number, number] => [
      cx + (x - z) * 0.866 * s,
      cy + (x + z) * 0.42 * s - y * s
    ];

    // 1. Isometric Office Floor Grid
    ctx.strokeStyle = palette.gridTint;
    ctx.lineWidth = 1;
    for (let g = -120; g <= 120; g += 30) {
      const [x1, y1] = iso(g, 0, -120);
      const [x2, y2] = iso(g, 0, 120);
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const [x3, y3] = iso(-120, 0, g);
      const [x4, y4] = iso(120, 0, g);
      ctx.beginPath();
      ctx.moveTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.stroke();
    }

    // 2. Central Holographic Conference Table
    const [tx, ty] = iso(0, 12, 0);
    ctx.fillStyle = `${palette.cyberCyan}22`;
    ctx.strokeStyle = palette.cyberCyan;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(tx, ty, 34 * s, 17 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Floating hologram prism above table
    const [hx, hy] = iso(0, 32 + Math.sin(t * 2.5) * 4, 0);
    ctx.strokeStyle = palette.accent;
    ctx.beginPath();
    ctx.moveTo(hx, hy - 12 * s);
    ctx.lineTo(hx + 10 * s, hy);
    ctx.lineTo(hx, hy + 10 * s);
    ctx.lineTo(hx - 10 * s, hy);
    ctx.closePath();
    ctx.stroke();

    // 3. 5 ABHI Autonomous Office Agents (Olivia, Leo, Maya, Alex, Nova)
    const officeAgents = [
      { name: 'Olivia', role: 'MGR', color: '#f97316', desk: [-85, -75], lounge: [-38, 65] },
      { name: 'Leo', role: 'RES', color: '#10b981', desk: [85, -75], lounge: [-18, 72] },
      { name: 'Maya', role: 'DEV', color: '#38bdf8', desk: [-90, 20], lounge: [0, 76] },
      { name: 'Alex', role: 'SEC', color: '#f43f5e', desk: [90, 20], lounge: [18, 72] },
      { name: 'Nova', role: 'QA', color: '#a855f7', desk: [0, -95], lounge: [38, 65] }
    ];

    for (let i = 0; i < officeAgents.length; i++) {
      const ag = officeAgents[i];
      const [dx, dz] = ag.desk;
      const [lx, lz] = ag.lounge;

      // Desk Pad
      const [deskX, deskY] = iso(dx, 2, dz);
      ctx.fillStyle = palette.surfaceTint;
      ctx.strokeStyle = `${ag.color}88`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(deskX, deskY, 18 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Animated Agent Position (at desk when dispatched, or walking to lounge)
      const mix = dispatched ? 0.08 + 0.08 * Math.sin(t * 1.4 + i) : 0.92;
      const ax = dx + (lx - dx) * mix;
      const az = dz + (lz - dz) * mix;
      const bob = Math.abs(Math.sin(t * 4 + i)) * (dispatched ? 2.5 : 1.5);
      const [px, py] = iso(ax, 14 + bob, az);

      // Status Beam to Central Holo Table when working
      if (dispatched) {
        ctx.strokeStyle = ag.color;
        ctx.globalAlpha = 0.3;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(hx, hy);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Agent Avatar Capsule + Head
      ctx.fillStyle = ag.color;
      ctx.beginPath();
      ctx.arc(px, py, 6.5 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.isDark ? '#ffffff' : '#0f172a';
      ctx.beginPath();
      ctx.arc(px, py - 9 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = palette.textPrimary;
      ctx.font = `600 ${isModal ? 10 : 8}px "JetBrains Mono", monospace`;
      ctx.fillText(isModal ? `${ag.name} (${ag.role})` : ag.name, px + 9 * s, py - 3 * s);
    }

    ctx.fillStyle = palette.textMuted;
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.fillText(`OFFICE: ${dispatched ? '5 AGENTS EXECUTING' : 'LOUNGE STANDBY'}`, 12, 20);
  }
}
