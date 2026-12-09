import {
  Component,
  ElementRef,
  ViewChild,
  AfterViewInit,
  OnDestroy,
  NgZone,
  PLATFORM_ID,
  inject,
  signal,
  ChangeDetectionStrategy,
  CUSTOM_ELEMENTS_SCHEMA
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AudioService } from '../../core/services/audio';
import { AuthService } from '../../core/services/auth';
import { ThreeHologramPortrait } from '../../shared/three-hologram-portrait/three-hologram-portrait';

export type EnvThemeId = 'cyber-studio' | 'daylight-park' | 'obsidian-showroom' | 'sunset-horizon';

export interface EnvSpec {
  id: EnvThemeId;
  label: string;
  bgGradient: string;
  hemiSky: number;
  hemiGround: number;
  dirColor: number;
  rimColor: number;
  floorColor: number;
  showGrid: boolean;
}

export interface CharacterModelSpec {
  id: string;
  name: string;
  subtitle: string;
  glbUrl: string;
  scale: number;
  yOffset: number;
  yRotation?: number;
  defaultClip: string;
  sourceLabel: string;
}

export interface PackageCardSpec {
  name: string;
  badge: string;
  bestFor: string;
  keyFeatures: string;
  status: 'Integrated Live' | 'Ecosystem Reference';
  url: string;
}

export interface AssetLibrarySpec {
  name: string;
  tag: string;
  description: string;
  url: string;
}

@Component({
  selector: 'app-characters-3d',
  standalone: true,
  imports: [CommonModule, ThreeHologramPortrait],
  templateUrl: './characters-3d.html',
  styleUrl: './characters-3d.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class Characters3d implements AfterViewInit, OnDestroy {
  @ViewChild('stageBox') stageBoxRef?: ElementRef<HTMLDivElement>;
  @ViewChild('glbCanvas') glbCanvasRef?: ElementRef<HTMLCanvasElement>;

  private readonly platformId = inject(PLATFORM_ID);
  private readonly ngZone = inject(NgZone);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  readonly audio = inject(AudioService);
  readonly auth = inject(AuthService);

  readonly environments: EnvSpec[] = [
    {
      id: 'cyber-studio',
      label: '🌌 Cyber Studio',
      bgGradient: 'radial-gradient(circle at 50% 42%, rgba(242, 78, 144, 0.14), rgba(8, 6, 14, 0.72) 84%)',
      hemiSky: 0xffffff,
      hemiGround: 0x334155,
      dirColor: 0xffffff,
      rimColor: 0xf24e90,
      floorColor: 0x0f172a,
      showGrid: true
    },
    {
      id: 'daylight-park',
      label: '☀️ Daylight Outdoor',
      bgGradient: 'linear-gradient(180deg, rgba(56, 189, 248, 0.25) 0%, rgba(16, 185, 129, 0.16) 70%, rgba(15, 23, 42, 0.45) 100%)',
      hemiSky: 0xe0f2fe,
      hemiGround: 0x166534,
      dirColor: 0xfffbeb,
      rimColor: 0x38bdf8,
      floorColor: 0x14532d,
      showGrid: false
    },
    {
      id: 'obsidian-showroom',
      label: '🏛️ Obsidian Showroom',
      bgGradient: 'radial-gradient(circle at 50% 35%, rgba(214, 180, 106, 0.18), rgba(6, 8, 14, 0.88) 80%)',
      hemiSky: 0xfef3c7,
      hemiGround: 0x18181b,
      dirColor: 0xfde68a,
      rimColor: 0xd6b46a,
      floorColor: 0x18181b,
      showGrid: false
    },
    {
      id: 'sunset-horizon',
      label: '🌅 Sunset Horizon',
      bgGradient: 'linear-gradient(180deg, rgba(255, 107, 0, 0.24) 0%, rgba(242, 78, 144, 0.18) 55%, rgba(18, 7, 34, 0.78) 100%)',
      hemiSky: 0xffedd5,
      hemiGround: 0x4c1d95,
      dirColor: 0xfdba74,
      rimColor: 0xff6b00,
      floorColor: 0x2e1065,
      showGrid: true
    }
  ];

  readonly models: CharacterModelSpec[] = [
    {
      id: 'robot',
      name: 'Expressive Bot',
      subtitle: 'Rigged .GLB • 13 Skeletal Animations',
      glbUrl: 'https://threejs.org/examples/models/gltf/RobotExpressive/RobotExpressive.glb',
      scale: 0.62,
      yOffset: -1.15,
      defaultClip: 'Wave',
      sourceLabel: 'Three.js GLB'
    },
    {
      id: 'xbot',
      name: 'Xbot Humanoid',
      subtitle: 'Rigged .GLB • Mixamo Skeleton',
      glbUrl: 'https://threejs.org/examples/models/gltf/Xbot.glb',
      scale: 1.28,
      yOffset: -1.15,
      defaultClip: 'idle',
      sourceLabel: 'Mixamo GLB'
    },
    {
      id: 'soldier',
      name: 'Cyber Explorer',
      subtitle: 'Rigged .GLB • Walk / Run / Idle',
      glbUrl: 'https://threejs.org/examples/models/gltf/Soldier.glb',
      scale: 1.25,
      yOffset: -1.15,
      yRotation: Math.PI,
      defaultClip: 'Walk',
      sourceLabel: 'Three.js GLB'
    }
  ];

  readonly mvModels: readonly { id: string; name: string; subtitle: string; src: string; animationName?: string }[] = [
    {
      id: 'mv-astronaut',
      name: 'Astronaut',
      subtitle: '@google/model-viewer • PBR + WebXR AR',
      src: 'https://modelviewer.dev/shared-assets/models/Astronaut.glb'
    },
    {
      id: 'mv-robot',
      name: 'Expressive Bot (MV)',
      subtitle: '@google/model-viewer • Autoplay Wave',
      src: 'https://modelviewer.dev/shared-assets/models/RobotExpressive.glb',
      animationName: 'Wave'
    }
  ];

  readonly activeMode = signal<'glb' | 'model-viewer' | 'portrait'>('glb');
  readonly activeEnv = signal<EnvSpec>(this.environments[0]);
  readonly selectedModel = signal<CharacterModelSpec>(this.models[0]);
  readonly selectedMvModel = signal(this.mvModels[0]);
  readonly isLoading = signal<boolean>(true);
  readonly loadError = signal<string | null>(null);
  readonly autoRotate = signal<boolean>(false);
  readonly animationNames = signal<string[]>([]);
  readonly activeAnimation = signal<string>('');
  readonly statusToast = signal<string | null>(null);

  readonly packagesCatalog: PackageCardSpec[] = [
    {
      name: 'Three.js (Vanilla)',
      badge: 'GLTFLoader + AnimationMixer',
      bestFor: 'Framework-agnostic control (Angular, Vue, Svelte, JS) with zero wrapper overhead.',
      keyFeatures: 'Uses GLTFLoader to load rigged .glb/.gltf characters and AnimationMixer to crossfade skeletal clips.',
      status: 'Integrated Live',
      url: 'https://threejs.org/'
    },
    {
      name: 'React Three Fiber + @react-three/drei',
      badge: 'useGLTF + useAnimations',
      bestFor: 'Full interactivity & games in React/Next.js needing cursor tracking & custom shaders.',
      keyFeatures: 'Declarative <primitive> mounting with useAnimations hook to play, pause, and crossfade baked .glb tracks.',
      status: 'Ecosystem Reference',
      url: 'https://docs.pmnd.rs/react-three-fiber/'
    },
    {
      name: 'Google <model-viewer>',
      badge: 'v4.4.0 • Web Component + AR',
      bestFor: 'Fast, simple embeds for animated mascots or product avatars with minimal code.',
      keyFeatures: 'Standard HTML <model-viewer autoplay animation-name="Wave"> with built-in camera controls and WebXR AR.',
      status: 'Integrated Live',
      url: 'https://modelviewer.dev/'
    },
    {
      name: '@splinetool/react-spline',
      badge: 'GUI Visual 3D',
      bestFor: 'Visual-first workflows designing mouse-look events and state transitions in a GUI.',
      keyFeatures: 'Exports scenes directly from the Spline editor with built-in state and event triggers.',
      status: 'Ecosystem Reference',
      url: 'https://spline.design/'
    },
    {
      name: 'Babylon.js',
      badge: 'IK + Crowd Physics',
      bestFor: 'Heavy 3D web apps, browser games, or virtual worlds requiring built-in physics.',
      keyFeatures: 'Native support for animation blending, inverse kinematics (IK), and bone attachments out of the box.',
      status: 'Ecosystem Reference',
      url: 'https://www.babylonjs.com/'
    }
  ];

  readonly assetLibraries: AssetLibrarySpec[] = [
    {
      name: 'Mixamo',
      tag: 'Free Motion Capture',
      description: 'Free library of 3D characters and thousands of motion-captured animations ready for Blender & .glb export.',
      url: 'https://www.mixamo.com/'
    },
    {
      name: 'Ready Player Me',
      tag: 'Avatar SDK',
      description: 'Dedicated Web/React SDK for generating customizable, rigged 3D avatars with facial & body blendshapes.',
      url: 'https://readyplayer.me/'
    },
    {
      name: 'Meshy AI',
      tag: 'AI Text-to-3D Rig',
      description: 'Generates and auto-rigs custom 3D characters with preset animations exported directly to .glb.',
      url: 'https://www.meshy.ai/'
    }
  ];

  readonly r3fSnippet = `import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { useGLTF, useAnimations, OrbitControls } from '@react-three/drei';

function Character({ actionName = 'Wave' }) {
  const { scene, animations } = useGLTF('/character.glb');
  const { actions } = useAnimations(animations, scene);

  useEffect(() => {
    const action = actions[actionName];
    if (action) {
      action.reset().fadeIn(0.3).play();
      return () => action.fadeOut(0.3);
    }
  }, [actionName, actions]);

  return <primitive object={scene} />;
}`;

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls?: OrbitControls;
  private loader = new GLTFLoader();
  private mixer: THREE.AnimationMixer | null = null;
  private actionsMap = new Map<string, THREE.AnimationAction>();
  private currentAction: THREE.AnimationAction | null = null;
  private activeModelRoot: THREE.Object3D | null = null;

  // Environment scene nodes
  private hemiLight!: THREE.HemisphereLight;
  private dirLight!: THREE.DirectionalLight;
  private rimLight!: THREE.PointLight;
  private floorDisc!: THREE.Mesh;
  private gridHelper!: THREE.GridHelper;
  private envStars!: THREE.Points;

  private resizeObserver?: ResizeObserver;
  private animId: number | null = null;
  private clock = new THREE.Clock();

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    void import('@google/model-viewer');
    this.ngZone.runOutsideAngular(() => {
      this.initThree();
      this.loadGlbModel(this.selectedModel());
    });
  }

  ngOnDestroy(): void {
    if (this.animId !== null) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    this.resizeObserver?.disconnect();
    this.controls?.dispose();
    this.disposeCurrentModel();
    this.renderer?.dispose();
  }

  selectMode(mode: 'glb' | 'model-viewer' | 'portrait'): void {
    this.audio.playToggle();
    this.activeMode.set(mode);
  }

  selectMvModel(spec: { id: string; name: string; subtitle: string; src: string; animationName?: string }): void {
    this.audio.playClick();
    this.activeMode.set('model-viewer');
    this.selectedMvModel.set(spec);
  }

  selectModel(spec: CharacterModelSpec): void {
    this.audio.playClick();
    this.activeMode.set('glb');
    this.selectedModel.set(spec);
    this.loadGlbModel(spec);
  }

  setEnvironment(env: EnvSpec): void {
    this.audio.playClick();
    this.activeEnv.set(env);
    if (this.hemiLight && this.dirLight && this.rimLight && this.floorDisc && this.gridHelper) {
      this.hemiLight.color.setHex(env.hemiSky);
      this.hemiLight.groundColor.setHex(env.hemiGround);
      this.dirLight.color.setHex(env.dirColor);
      this.rimLight.color.setHex(env.rimColor);
      (this.floorDisc.material as THREE.MeshStandardMaterial).color.setHex(env.floorColor);
      this.gridHelper.visible = env.showGrid;
    }
  }

  playAnimationClip(name: string): void {
    this.audio.playToggle();
    const nextAction = this.actionsMap.get(name);
    if (!nextAction) return;

    if (this.currentAction && this.currentAction !== nextAction) {
      this.currentAction.fadeOut(0.3);
    }
    nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(0.3).play();
    this.currentAction = nextAction;
    this.activeAnimation.set(name);
  }

  toggleRotate(): void {
    this.audio.playToggle();
    const next = !this.autoRotate();
    this.autoRotate.set(next);
    if (this.controls) {
      this.controls.autoRotate = next;
    }
  }

  resetCamera(): void {
    this.audio.playClick();
    this.setFrontCameraView();
    this.notify('Camera & 3D character view reset');
  }

  private setFrontCameraView(): void {
    if (!this.camera || !this.controls) return;
    this.camera.position.set(0, 0.85, 4.2);
    this.controls.target.set(0, 0.1, 0);
    this.controls.update();
  }

  downloadModelOrCode(): void {
    this.audio.playClick();
    const spec = this.selectedModel();
    const fileName = `${spec.id}-character.component.ts`;
    const content = `/**
 * ABHI UI — 3D Rigged Character Loader (Three.js GLTFLoader + AnimationMixer)
 * Model: ${spec.name} (${spec.glbUrl})
 * Author: Ayyappa Rayudu
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
loader.load('${spec.glbUrl}', (gltf) => {
  const model = gltf.scene;
  const mixer = new THREE.AnimationMixer(model);
  const clip = gltf.animations.find(a => a.name === '${spec.defaultClip}') || gltf.animations[0];
  if (clip) mixer.clipAction(clip).play();
});
`;
    if (this.auth.isAdmin()) {
      this.auth.downloadFile(fileName, content);
      this.notify(`Downloaded ${fileName}`);
    } else {
      this.auth.openAuthModal({ fileName, content });
    }
  }

  private initThree(): void {
    const container = this.stageBoxRef?.nativeElement;
    const canvas = this.glbCanvasRef?.nativeElement;
    if (!container || !canvas) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 480;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    this.camera.position.set(0, 0.85, 4.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.autoRotate = this.autoRotate();
    this.controls.autoRotateSpeed = 1.6;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 8.0;
    this.controls.target.set(0, 0.1, 0);

    const env = this.activeEnv();
    this.hemiLight = new THREE.HemisphereLight(env.hemiSky, env.hemiGround, 1.35);
    this.hemiLight.position.set(0, 10, 0);
    this.scene.add(this.hemiLight);

    this.dirLight = new THREE.DirectionalLight(env.dirColor, 2.0);
    this.dirLight.position.set(3, 6, 4);
    this.dirLight.castShadow = true;
    this.scene.add(this.dirLight);

    this.rimLight = new THREE.PointLight(env.rimColor, 2.4, 16);
    this.rimLight.position.set(-3, 2, -3);
    this.scene.add(this.rimLight);

    // 3D Environment Stage Floor + Grid
    const floorGeo = new THREE.CircleGeometry(2.6, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: env.floorColor,
      transparent: true,
      opacity: 0.45,
      roughness: 0.75,
      metalness: 0.2
    });
    this.floorDisc = new THREE.Mesh(floorGeo, floorMat);
    this.floorDisc.rotation.x = -Math.PI / 2;
    this.floorDisc.position.y = -1.16;
    this.floorDisc.receiveShadow = true;
    this.scene.add(this.floorDisc);

    this.gridHelper = new THREE.GridHelper(12, 24, 0xf24e90, 0x334155);
    this.gridHelper.position.y = -1.15;
    this.gridHelper.visible = env.showGrid;
    this.scene.add(this.gridHelper);

    // Ambient Environment Floating Particles
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(240 * 3);
    for (let i = 0; i < 240; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 12;
      starPos[i * 3 + 1] = Math.random() * 5 - 1;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.envStars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.04, transparent: true, opacity: 0.45 })
    );
    this.scene.add(this.envStars);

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
      const delta = this.clock.getDelta();
      if (this.mixer) {
        this.mixer.update(delta);
      }
      if (this.envStars) {
        this.envStars.rotation.y = t * 0.03;
      }
      this.controls?.update();
      this.renderer.render(this.scene, this.camera);
    };
    this.animId = requestAnimationFrame(animate);
  }

  private loadGlbModel(spec: CharacterModelSpec): void {
    if (!this.scene) return;
    this.ngZone.run(() => {
      this.isLoading.set(true);
      this.loadError.set(null);
      this.animationNames.set([]);
      this.activeAnimation.set('');
    });

    this.disposeCurrentModel();

    this.loader.load(
      spec.glbUrl,
      (gltf) => {
        const model = gltf.scene;
        model.scale.setScalar(spec.scale);
        model.position.set(0, spec.yOffset, 0);
        model.rotation.y = spec.yRotation ?? 0;
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        this.scene.add(model);
        this.activeModelRoot = model;
        this.setFrontCameraView();

        const mixer = new THREE.AnimationMixer(model);
        this.mixer = mixer;
        this.actionsMap.clear();

        const names: string[] = [];
        for (const clip of gltf.animations) {
          names.push(clip.name);
          this.actionsMap.set(clip.name, mixer.clipAction(clip));
        }

        const initialClip =
          names.find((n) => n.toLowerCase() === spec.defaultClip.toLowerCase()) || names[0] || '';

        this.ngZone.run(() => {
          this.isLoading.set(false);
          this.animationNames.set(names);
          if (initialClip) {
            this.playAnimationClip(initialClip);
          }
        });
      },
      undefined,
      () => {
        this.ngZone.run(() => {
          this.isLoading.set(false);
          this.loadError.set('Remote .glb unreachable (offline/CORS). Showing fallback 3D rig.');
          this.buildOfflineFallbackRig();
        });
      }
    );
  }

  private buildOfflineFallbackRig(): void {
    const group = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xf24e90, roughness: 0.35, metalness: 0.5 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.9, 12, 24), mat);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), mat);
    head.position.y = 0.95;
    group.add(body, head);
    this.scene.add(group);
    this.activeModelRoot = group;
  }

  private disposeCurrentModel(): void {
    if (this.mixer) {
      this.mixer.stopAllAction();
      this.mixer = null;
    }
    this.actionsMap.clear();
    this.currentAction = null;

    if (this.activeModelRoot) {
      this.activeModelRoot.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry.dispose();
          if (Array.isArray(m.material)) m.material.forEach((mt) => mt.dispose());
          else m.material.dispose();
        }
      });
      this.scene.remove(this.activeModelRoot);
      this.activeModelRoot = null;
    }
  }

  private notify(msg: string): void {
    this.statusToast.set(msg);
    setTimeout(() => this.statusToast.set(null), 2600);
  }
}
