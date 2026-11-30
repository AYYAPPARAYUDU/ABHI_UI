import {
  Component,
  ElementRef,
  Input,
  NgZone,
  OnDestroy,
  AfterViewInit,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { AudioService } from '../../core/services/audio';

export type PortraitCrop = 'portrait' | 'full-body';

@Component({
  selector: 'app-three-hologram-portrait',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="holo-portrait-shell" [class.is-compact]="compact">
      <!-- Top HUD -->
      <div class="holo-hud-top font-mono">
        <span class="holo-tag">3D_DOTS // 46,080 PARTICLES</span>
        <div class="holo-hud-right">
          <button
            type="button"
            class="crop-pill"
            (click)="toggleCrop()"
            title="Switch between Close-Up Portrait & Full-Body"
          >
            {{ crop() === 'portrait' ? '👤 Portrait' : '🧍 Full View' }}
          </button>
          <button
            type="button"
            class="crop-pill"
            (click)="resetCamera()"
            title="Reset 3D View"
          >
            ↺ Reset
          </button>
          <span class="live-pill">
            <span class="pulse-dot"></span>
            360° 3D
          </span>
        </div>
      </div>

      <!-- Three.js WebGL Stage (Pure 3D Dots) -->
      <div
        #stageContainer
        class="holo-canvas-stage"
        (pointermove)="onPointerMove($event)"
        (pointerleave)="onPointerLeave()"
      >
        <canvas #holoCanvas class="holo-webgl-canvas"></canvas>
      </div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .holo-portrait-shell {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
      padding: 0.9rem;
      border-radius: var(--radius-md, 16px);
      background: var(--glass-bg, var(--bg-card));
      border: 1px solid var(--glass-border, var(--border-subtle));
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      box-shadow: var(--shadow-lg, 0 20px 48px rgba(0, 0, 0, 0.35));
      overflow: hidden;
    }

    .holo-hud-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 0.5rem;
      font-size: 0.68rem;
      color: var(--text-muted);
      letter-spacing: 0.05em;
    }

    .holo-hud-right {
      display: flex;
      align-items: center;
      gap: 0.4rem;
    }

    .crop-pill {
      padding: 0.2rem 0.55rem;
      border-radius: 9999px;
      border: 1px solid var(--glass-border, var(--border-subtle));
      background: rgba(255, 255, 255, 0.04);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: 0.66rem;
      cursor: pointer;
      transition: all 0.2s ease;

      &:hover {
        border-color: var(--accent, #F24E90);
        color: var(--text-primary);
      }
    }

    .live-pill {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      padding: 0.2rem 0.55rem;
      border-radius: 9999px;
      background: var(--badge-bg, rgba(242, 78, 144, 0.14));
      border: 1px solid var(--glass-border, rgba(242, 78, 144, 0.3));
      color: var(--accent, #F24E90);
      font-weight: 700;
      font-size: 0.65rem;
    }

    .pulse-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--accent, #F24E90);
      box-shadow: 0 0 8px var(--accent, #F24E90);
      animation: holoPulse 1.6s ease-in-out infinite;
    }

    .holo-canvas-stage {
      position: relative;
      width: 100%;
      height: 410px;
      border-radius: 12px;
      overflow: hidden;
      background: radial-gradient(circle at 50% 45%, rgba(var(--accent-rgb, 242, 78, 144), 0.1), rgba(8, 6, 12, 0.82) 85%);
      border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.08));
      cursor: grab;

      &:active {
        cursor: grabbing;
      }
    }

    .is-compact .holo-canvas-stage {
      height: 290px;
    }

    .holo-webgl-canvas {
      width: 100%;
      height: 100%;
      display: block;
    }

    @media (max-width: 520px) {
      .holo-canvas-stage {
        height: 320px;
      }
    }

    @keyframes holoPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.4; transform: scale(0.8); }
    }
  `]
})
export class ThreeHologramPortrait implements AfterViewInit, OnDestroy {
  @ViewChild('stageContainer', { static: true }) stageRef!: ElementRef<HTMLDivElement>;
  @ViewChild('holoCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;

  @Input() imageSrc = 'assets/ayyappa-portrait.jpg';
  @Input() initialMode = 'dots';
  @Input() compact = false;

  private platformId = inject(PLATFORM_ID);
  private ngZone = inject(NgZone);
  private audio = inject(AudioService);
  private isBrowser = isPlatformBrowser(this.platformId);

  readonly crop = signal<PortraitCrop>('portrait');

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls?: OrbitControls;
  private resizeObserver?: ResizeObserver;
  private animId: number | null = null;

  private pointsObj?: THREE.Points;
  private pointsMaterial?: THREE.ShaderMaterial;
  private basePositions?: Float32Array;
  private currentPositions?: Float32Array;
  private velocities?: Float32Array;

  private sourceImg?: HTMLImageElement;
  private croppedCanvas?: HTMLCanvasElement;

  private targetMouseX = 0;
  private targetMouseY = 0;
  private smoothMouseX = 0;
  private smoothMouseY = 0;
  private pointerActive = false;

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.ngZone.runOutsideAngular(() => {
      this.initThree();
      this.loadPortraitImage();
    });
  }

  ngOnDestroy(): void {
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    this.disposePoints();
    this.renderer?.dispose();
  }

  toggleCrop(): void {
    this.audio.playClick();
    this.crop.update(c => (c === 'portrait' ? 'full-body' : 'portrait'));
    this.prepareCroppedCanvas();
    this.buildParticleDots();
  }

  resetCamera(): void {
    this.audio.playClick();
    if (!this.camera || !this.controls) return;
    this.camera.position.set(0, 0, 5.2);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  onPointerMove(e: PointerEvent): void {
    const rect = this.stageRef.nativeElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.targetMouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.targetMouseY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    this.pointerActive = true;
  }

  onPointerLeave(): void {
    this.targetMouseX = 0;
    this.targetMouseY = 0;
    this.pointerActive = false;
  }

  private initThree(): void {
    const container = this.stageRef.nativeElement;
    const canvas = this.canvasRef.nativeElement;
    const width = container.clientWidth || 400;
    const height = container.clientHeight || 410;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(0, 0, 5.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 2.4;
    this.controls.maxDistance = 8.5;

    this.resizeObserver = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0 && this.renderer && this.camera) {
        this.camera.aspect = w / h;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(w, h);
      }
    });
    this.resizeObserver.observe(container);

    const startTime = performance.now();
    const animate = (now: number) => {
      this.animId = requestAnimationFrame(animate);
      const t = (now - startTime) * 0.001;

      this.smoothMouseX += (this.targetMouseX - this.smoothMouseX) * 0.085;
      this.smoothMouseY += (this.targetMouseY - this.smoothMouseY) * 0.085;

      this.controls?.update();

      if (this.pointsMaterial) {
        this.pointsMaterial.uniforms['uTime'].value = t;
      }

      if (this.pointsObj && this.basePositions && this.currentPositions && this.velocities) {
        this.updateParticlePhysics();
      }

      this.renderer.render(this.scene, this.camera);
    };

    this.animId = requestAnimationFrame(animate);
  }

  private loadPortraitImage(): void {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      this.sourceImg = img;
      this.prepareCroppedCanvas();
      this.buildParticleDots();
    };
    img.src = this.imageSrc;
  }

  private prepareCroppedCanvas(): void {
    if (!this.sourceImg) return;
    const img = this.sourceImg;

    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 800;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (this.crop() === 'full-body') {
      // Fit full height of left-panel full-body shot (head to shoes) without cropping
      const regX = img.width * 0.04;
      const regW = img.width * 0.44;
      const regY = img.height * 0.04;
      const regH = img.height * 0.92;
      const scale = Math.min(canvas.width / regW, canvas.height / regH);
      const drawW = regW * scale;
      const drawH = regH * scale;
      const dx = (canvas.width - drawW) * 0.5;
      const dy = (canvas.height - drawH) * 0.5;
      ctx.drawImage(img, regX, regY, regW, regH, dx, dy, drawW, drawH);
    } else {
      const regX = img.width * 0.515;
      const regW = img.width * 0.445;
      const regY = img.height * 0.045;
      const regH = img.height * 0.91;

      const targetAspect = canvas.width / canvas.height;
      const srcAspect = regW / regH;

      let sx = regX;
      let sy = regY;
      let sw = regW;
      let sh = regH;

      if (srcAspect < targetAspect) {
        sh = regW / targetAspect;
        sy = regY + (regH - sh) * 0.1;
      } else if (srcAspect > targetAspect) {
        sw = regH * targetAspect;
        sx = regX + (regW - sw) * 0.5;
      }

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
    }
    this.croppedCanvas = canvas;
  }

  private buildParticleDots(): void {
    if (!this.scene || !this.croppedCanvas) return;
    this.disposePoints();

    const cols = 192;
    const rows = 240;
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = cols;
    sampleCanvas.height = rows;
    const sCtx = sampleCanvas.getContext('2d');
    if (!sCtx) return;

    sCtx.drawImage(this.croppedCanvas, 0, 0, cols, rows);
    const imgData = sCtx.getImageData(0, 0, cols, rows).data;

    const total = cols * rows;
    const positions = new Float32Array(total * 3);
    const basePos = new Float32Array(total * 3);
    const velocities = new Float32Array(total * 3);
    const colors = new Float32Array(total * 3);
    const sizes = new Float32Array(total);
    const alphas = new Float32Array(total);

    let idx3 = 0;
    let idx1 = 0;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const p = (y * cols + x) * 4;
        const rawR = imgData[p] / 255;
        const rawG = imgData[p + 1] / 255;
        const rawB = imgData[p + 2] / 255;
        const rawA = imgData[p + 3] / 255;
        const luma = 0.299 * rawR + 0.587 * rawG + 0.114 * rawB;

        // Boost pixel color richness & vibrance slightly
        const satBoost = 1.22;
        const brightBoost = 1.1;
        const r = Math.min(1, Math.max(0, (luma + (rawR - luma) * satBoost) * brightBoost));
        const g = Math.min(1, Math.max(0, (luma + (rawG - luma) * satBoost) * brightBoost));
        const b = Math.min(1, Math.max(0, (luma + (rawB - luma) * satBoost) * brightBoost));

        const u = x / (cols - 1) - 0.5;
        const v = y / (rows - 1) - 0.5;

        // Tighter subject mask so background dots outside the person are hidden
        const isFull = this.crop() === 'full-body';
        const dist = isFull
          ? Math.sqrt((u * 3.1) ** 2 + (v * 1.95) ** 2)
          : Math.sqrt((u * 2.25) ** 2 + (v * 2.0) ** 2);
        const rawFade = Math.max(0, 1 - Math.max(0, (dist - 0.78) / 0.18));
        const fade = rawA < 0.1 ? 0 : rawFade * rawA;

        const px = u * 3.2;
        const py = -v * 4.0;
        const pz = Math.cos(u * 2.2) * Math.cos(v * 1.8) * 0.36 + luma * 0.22;

        positions[idx3] = px;
        positions[idx3 + 1] = py;
        positions[idx3 + 2] = pz;

        basePos[idx3] = px;
        basePos[idx3 + 1] = py;
        basePos[idx3 + 2] = pz;

        colors[idx3] = r;
        colors[idx3 + 1] = g;
        colors[idx3 + 2] = b;

        sizes[idx1] = fade > 0.02 ? 1.9 * (0.75 + 0.25 * fade) : 0;
        alphas[idx1] = fade > 0.02 ? fade : 0;

        idx3 += 3;
        idx1 += 1;
      }
    }

    this.basePositions = basePos;
    this.currentPositions = positions;
    this.velocities = velocities;

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geo.setAttribute('aAlpha', new THREE.BufferAttribute(alphas, 1));

    this.pointsMaterial = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) }
      },
      vertexShader: `
        attribute vec3 aColor;
        attribute float aSize;
        attribute float aAlpha;
        varying vec3 vColor;
        varying float vAlpha;
        uniform float uTime;
        uniform float uPixelRatio;

        void main() {
          vColor = aColor;
          vAlpha = aAlpha;
          vec3 pos = position;
          pos.z += sin(pos.x * 2.0 + pos.y * 1.6 + uTime * 1.8) * 0.01;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = aSize * uPixelRatio * (4.6 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec2 c = gl_PointCoord - vec2(0.5);
          float d = length(c);
          if (d > 0.5) discard;
          float circle = smoothstep(0.5, 0.46, d);
          gl_FragColor = vec4(vColor, vAlpha * circle);
        }
      `
    });

    this.pointsObj = new THREE.Points(geo, this.pointsMaterial);
    this.scene.add(this.pointsObj);
  }

  private updateParticlePhysics(): void {
    if (!this.pointsObj || !this.basePositions || !this.currentPositions || !this.velocities) return;

    const posAttr = this.pointsObj.geometry.getAttribute('position') as THREE.BufferAttribute;
    const mx = this.smoothMouseX * 1.6;
    const my = this.smoothMouseY * 2.0;
    const repelRadius = 0.52;

    for (let i = 0; i < this.currentPositions.length; i += 3) {
      const bx = this.basePositions[i];
      const by = this.basePositions[i + 1];
      const bz = this.basePositions[i + 2];

      let cx = this.currentPositions[i];
      let cy = this.currentPositions[i + 1];
      let cz = this.currentPositions[i + 2];

      if (this.pointerActive) {
        const dx = cx - mx;
        const dy = cy - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < repelRadius && dist > 0.001) {
          const force = (1 - dist / repelRadius) * 0.055;
          this.velocities[i] += (dx / dist) * force;
          this.velocities[i + 1] += (dy / dist) * force;
          this.velocities[i + 2] += force * 1.2;
        }
      }

      this.velocities[i] += (bx - cx) * 0.12;
      this.velocities[i + 1] += (by - cy) * 0.12;
      this.velocities[i + 2] += (bz - cz) * 0.12;

      this.velocities[i] *= 0.8;
      this.velocities[i + 1] *= 0.8;
      this.velocities[i + 2] *= 0.8;

      cx += this.velocities[i];
      cy += this.velocities[i + 1];
      cz += this.velocities[i + 2];

      this.currentPositions[i] = cx;
      this.currentPositions[i + 1] = cy;
      this.currentPositions[i + 2] = cz;
    }

    posAttr.needsUpdate = true;
  }

  private disposePoints(): void {
    if (this.pointsObj) {
      this.scene.remove(this.pointsObj);
      this.pointsObj.geometry.dispose();
      this.pointsMaterial?.dispose();
      this.pointsObj = undefined;
      this.pointsMaterial = undefined;
      this.basePositions = undefined;
      this.currentPositions = undefined;
      this.velocities = undefined;
    }
  }
}
