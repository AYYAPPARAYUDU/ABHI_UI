import {
  Component,
  ElementRef,
  inject,
  Input,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';

@Component({
  selector: 'app-agent-3d',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div #container class="three-container">
      <!-- Glowing background behind the 3D canvas (cheap blur, no performance hit) -->
      <div class="glow-bg"></div>
      <!-- Shadow/Reflection base -->
      <div class="reflection-base"></div>
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      height: 100%;
    }

    .three-container {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: grab;

      &:active {
        cursor: grabbing;
      }

      canvas {
        display: block;
        margin: 0 auto;
      }
    }

    .glow-bg {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 70%;
      height: 70%;
      background: radial-gradient(
        circle,
        var(--accent-glow, rgba(242, 78, 144, 0.22)) 0%,
        rgba(255, 107, 0, 0.06) 50%,
        transparent 100%
      );
      filter: blur(30px);
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
    }

    .reflection-base {
      position: absolute;
      bottom: -14px;
      left: 50%;
      transform: translateX(-50%) scaleX(1.5);
      width: 8rem;
      height: 2rem;
      background: rgba(0, 0, 0, 0.4);
      filter: blur(1.5rem);
      border-radius: 50%;
      pointer-events: none;
      z-index: 0;
    }
  `]
})
export class Agent3dComponent implements OnInit, OnDestroy, OnChanges {
  @ViewChild('container', { static: true }) containerRef!: ElementRef<HTMLDivElement>;

  @Input() track: any = null; // RemoteTrack | null
  @Input() customColorHex = ''; // e.g. '#007bff'
  @Input() forceOnline = false;
  @Input() isPlayground = false;

  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private coreGroup!: THREE.Group;
  private topicsGroup!: THREE.Group;
  private innerMesh!: THREE.Mesh;
  private outerMesh!: THREE.Mesh;
  private startTime = performance.now();
  private animationId?: number;
  private audioTimeoutId?: ReturnType<typeof setTimeout>;
  private light1!: THREE.PointLight;
  private light2!: THREE.PointLight;
  private resizeObserver?: ResizeObserver;

  // Audio Analysis
  private audioContext?: AudioContext;
  private analyser?: AnalyserNode;
  private source?: MediaStreamAudioSourceNode;
  private dataArray?: Uint8Array;
  private intensity = 0;

  // Reusable topic materials (avoid creating new ones on every theme switch)
  private topicMaterials: THREE.MeshStandardMaterial[] = [];

  ngOnInit(): void {
    if (!this.isBrowser) return;
    // Run 3D rendering and audio outside Angular zone to avoid
    // triggering change detection on every requestAnimationFrame tick
    this.ngZone.runOutsideAngular(() => {
      this.init3D();
      this.initAudio();
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!this.isBrowser) return;
    if (changes['track'] || changes['customColorHex'] || changes['forceOnline']) {
      const isOnline =
        this.forceOnline || !!this.customColorHex || !!(this.track && this.track.mediaStream);
      this.updateTheme(isOnline);
      if (this.track && this.track.mediaStream) {
        this.initAudio();
      } else if (changes['track'] && !this.track?.mediaStream) {
        this.cleanupAudio();
      }
    }
  }

  ngOnDestroy(): void {
    if (!this.isBrowser) return;
    this.cleanup();
  }

  private updateTheme(isOnline: boolean): void {
    if (!this.innerMesh || !this.outerMesh || !this.topicsGroup || !this.light1 || !this.light2) {
      return;
    }

    if (isOnline || this.customColorHex || this.forceOnline) {
      let primaryHex = 0xff6b00;
      let secondaryHex = 0xf24e90;
      let glowHex = 0xffb380;

      if (this.customColorHex) {
        const c = new THREE.Color(this.customColorHex);
        primaryHex = c.getHex();
        const c2 = c.clone().offsetHSL(0.08, 0.15, 0.1);
        secondaryHex = c2.getHex();
        const cGlow = c.clone().offsetHSL(0, -0.1, 0.25);
        glowHex = cGlow.getHex();
      }

      this.light1.color.setHex(primaryHex);
      this.light2.color.setHex(secondaryHex);

      (this.innerMesh.material as THREE.MeshStandardMaterial).color.setHex(primaryHex);
      (this.innerMesh.material as THREE.MeshStandardMaterial).emissive.setHex(glowHex);
      (this.innerMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.9;

      (this.outerMesh.material as THREE.MeshStandardMaterial).color.setHex(secondaryHex);
      (this.outerMesh.material as THREE.MeshStandardMaterial).opacity = 0.8;

      const topicColors = [primaryHex, secondaryHex, 0xffffff];
      this.topicMaterials.forEach((mat, i) => {
        mat.color.setHex(topicColors[i % 3]);
        mat.emissive.setHex(glowHex);
        mat.emissiveIntensity = 0.9;
      });
    } else {
      // OFF: Black and White Theme
      this.light1.color.setHex(0xffffff);
      this.light2.color.setHex(0xffffff);

      (this.innerMesh.material as THREE.MeshStandardMaterial).color.setHex(0x111111);
      (this.innerMesh.material as THREE.MeshStandardMaterial).emissive.setHex(0x111111);
      (this.innerMesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5;

      (this.outerMesh.material as THREE.MeshStandardMaterial).color.setHex(0xffffff);
      (this.outerMesh.material as THREE.MeshStandardMaterial).opacity = 0.4;

      this.topicMaterials.forEach((mat) => {
        mat.color.setHex(0xffffff);
        mat.emissive.setHex(0xffffff);
        mat.emissiveIntensity = 0.4;
      });
    }
  }

  private initAudio(): void {
    this.cleanupAudio();
    if (!this.track || !this.track.mediaStream) {
      this.ngZone.runOutsideAngular(() => {
        this.audioTimeoutId = setTimeout(() => this.initAudio(), 1000);
      });
      return;
    }
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioContext = new AudioCtx();
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume().catch(() => {});
      }
      this.analyser = this.audioContext.createAnalyser();
      this.source = this.audioContext.createMediaStreamSource(this.track.mediaStream);
      this.source.connect(this.analyser);
      this.analyser.fftSize = 64;
      this.dataArray = new Uint8Array(this.analyser.frequencyBinCount);

      this.updateTheme(true);
    } catch {
      // Ignore audio initialization errors when no stream/permission exists
    }
  }

  private cleanupAudio(): void {
    if (this.audioTimeoutId) {
      clearTimeout(this.audioTimeoutId);
      this.audioTimeoutId = undefined;
    }
    if (this.source) {
      this.source.disconnect();
      this.source = undefined;
    }
    if (this.audioContext) {
      this.audioContext.close().catch(() => {});
      this.audioContext = undefined;
    }
    this.analyser = undefined;
    this.dataArray = undefined;
    this.intensity = 0;
  }

  private updateIntensity(): void {
    if (!this.analyser || !this.dataArray) return;
    this.analyser.getByteFrequencyData(this.dataArray as Uint8Array<ArrayBuffer>);
    let sum = 0;
    for (let i = 0; i < this.dataArray.length; i++) sum += this.dataArray[i];
    const avg = sum / this.dataArray.length;
    const target = avg / 255;
    this.intensity += (target - this.intensity) * 0.15;
  }

  private init3D(): void {
    const container = this.containerRef.nativeElement;
    const width = container.clientWidth || 320;
    const height = container.clientHeight || 220;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.updateCameraForResponsive();

    this.renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      preserveDrawingBuffer: true
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.customColorHex ? 1.5 : 2));
    this.renderer.domElement.style.position = 'relative';
    this.renderer.domElement.style.zIndex = '1';
    container.appendChild(this.renderer.domElement);

    this.coreGroup = new THREE.Group();

    const isOffline = !this.track && !this.customColorHex && !this.forceOnline;

    // Inner Core
    const innerGeo = new THREE.IcosahedronGeometry(1.2, 2);
    const innerMat = new THREE.MeshStandardMaterial({ flatShading: true });
    this.innerMesh = new THREE.Mesh(innerGeo, innerMat);
    this.coreGroup.add(this.innerMesh);

    // Outer Shell (Wireframe)
    const outerGeo = new THREE.IcosahedronGeometry(1.6, 2);
    const outerMat = new THREE.MeshStandardMaterial({
      wireframe: true,
      transparent: true,
      opacity: 0.5
    });
    this.outerMesh = new THREE.Mesh(outerGeo, outerMat);
    this.coreGroup.add(this.outerMesh);

    this.scene.add(this.coreGroup);

    // Orbiting Data Nodes
    this.topicsGroup = new THREE.Group();
    const topicGeo = new THREE.SphereGeometry(0.12, 16, 16);

    for (let i = 0; i < 6; i++) {
      const tMat = new THREE.MeshStandardMaterial();
      this.topicMaterials.push(tMat);
      const topic = new THREE.Mesh(topicGeo, tMat);

      const angle = (i / 6) * Math.PI * 2;
      topic.position.x = Math.cos(angle) * 2.8;
      topic.position.z = Math.sin(angle) * 2.8;
      topic.position.y = (Math.random() - 0.5) * 1.5;

      this.topicsGroup.add(topic);
    }
    this.scene.add(this.topicsGroup);

    // Lighting
    this.scene.add(new THREE.AmbientLight(0xffffff, 0.4));

    this.light1 = new THREE.PointLight(0xf24e90, 2, 20);
    this.light1.position.set(5, 5, 5);
    this.scene.add(this.light1);

    this.light2 = new THREE.PointLight(0xff6b00, 2, 20);
    this.light2.position.set(-5, -5, 5);
    this.scene.add(this.light2);

    this.updateTheme(!isOffline);

    this.animate();

    this.resizeObserver = new ResizeObserver(() => {
      this.onResize();
    });
    this.resizeObserver.observe(container);
  }

  private animate = (): void => {
    this.animationId = requestAnimationFrame(this.animate);
    const t = (performance.now() - this.startTime) * 0.001;

    this.updateIntensity();

    // Core Rotation with secondary movement
    this.coreGroup.rotation.y += 0.005 + this.intensity * 0.01;
    this.coreGroup.rotation.x += 0.002 + Math.sin(t * 0.5) * 0.001;

    // Organic Breathing
    const breathe = Math.sin(t * 1.5) * 0.05;
    const targetScale = 1 + this.intensity * 0.5 + breathe;
    const currentScale = this.innerMesh.scale.x;
    const lerpScale = currentScale + (targetScale - currentScale) * 0.15;
    this.innerMesh.scale.set(lerpScale, lerpScale, lerpScale);

    // Outer Shell Counter-rotation
    this.outerMesh.rotation.y -= 0.008;
    this.outerMesh.rotation.z += 0.004;

    // Topics Orbit
    this.topicsGroup.rotation.y -= 0.015;
    this.topicsGroup.children.forEach((node, i) => {
      node.position.y = Math.cos(t * 2 + i) * 0.2;
      const mesh = node as THREE.Mesh;
      (mesh.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.5 + this.intensity * 2;
    });

    this.renderer.render(this.scene, this.camera);
  };

  private updateCameraForResponsive(): void {
    if (!this.camera || !this.containerRef?.nativeElement) return;
    const container = this.containerRef.nativeElement;
    const height = container.clientHeight;
    const width = container.clientWidth;

    if (this.isPlayground) {
      if (window.innerWidth < 768) {
        this.camera.position.z = 4.8;
      } else if (window.innerWidth < 1200) {
        this.camera.position.z = 5.8;
      } else {
        this.camera.position.z = 6.4;
      }
    } else if (height < 350) {
      if (width < 340) {
        this.camera.position.z = 7.8;
      } else {
        this.camera.position.z = 7.2;
      }
    } else if (window.innerWidth < 768) {
      this.camera.position.z = 5.2;
    } else if (window.innerWidth < 1200) {
      this.camera.position.z = 6.2;
    } else {
      this.camera.position.z = 7.0;
    }
  }

  private onResize = (): void => {
    const container = this.containerRef.nativeElement;
    if (!container || !this.camera || !this.renderer) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    this.camera.aspect = width / height;
    this.updateCameraForResponsive();
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private cleanup(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = undefined;
    }
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = undefined;
    }

    this.cleanupAudio();

    if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
      try {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      } catch {
        // Ignore DOM detach errors
      }
    }

    const sceneToDispose = this.scene;
    const rendererToDispose = this.renderer;
    this.scene = undefined as unknown as THREE.Scene;
    this.renderer = undefined as unknown as THREE.WebGLRenderer;

    this.ngZone.runOutsideAngular(() => {
      setTimeout(() => {
        try {
          if (sceneToDispose) {
            sceneToDispose.traverse((object: THREE.Object3D) => {
              const mesh = object as THREE.Mesh;
              if (mesh.isMesh) {
                mesh.geometry?.dispose();
                if (Array.isArray(mesh.material)) {
                  mesh.material.forEach((m) => m?.dispose());
                } else {
                  mesh.material?.dispose();
                }
              }
            });
          }
          if (rendererToDispose) {
            rendererToDispose.dispose();
            rendererToDispose.forceContextLoss();
          }
        } catch {
          // Ignore WebGL context disposal errors
        }
      }, 10);
    });
  }
}
