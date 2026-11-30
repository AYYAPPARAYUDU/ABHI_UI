import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, PLATFORM_ID, inject, HostListener } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as THREE from 'three';
import { ThemeService } from '../../core/services/theme';

@Component({
  selector: 'app-three-hero',
  standalone: true,
  templateUrl: './three-hero.html',
  styleUrl: './three-hero.scss'
})
export class ThreeHero implements AfterViewInit, OnDestroy {
  @ViewChild('canvasContainer', { static: true }) containerRef!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);
  private theme = inject(ThemeService);
  private isBrowser = isPlatformBrowser(this.platformId);

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private animFrameId: number | null = null;

  private coreMesh!: THREE.Mesh;
  private wireframeMesh!: THREE.Mesh;
  private particles!: THREE.Points;
  private pointLight!: THREE.PointLight;

  private mouseX = 0;
  private mouseY = 0;
  private targetX = 0;
  private targetY = 0;

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.initThree();
    this.animate();
  }

  ngOnDestroy(): void {
    if (this.animFrameId !== null) {
      cancelAnimationFrame(this.animFrameId);
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }

  @HostListener('window:mousemove', ['$event'])
  onMouseMove(e: MouseEvent): void {
    const halfX = window.innerWidth / 2;
    const halfY = window.innerHeight / 2;
    this.mouseX = (e.clientX - halfX) * 0.0008;
    this.mouseY = (e.clientY - halfY) * 0.0008;
  }

  @HostListener('window:resize')
  onResize(): void {
    if (!this.containerRef) return;
    const width = this.containerRef.nativeElement.clientWidth;
    const height = this.containerRef.nativeElement.clientHeight;
    if (this.camera && this.renderer) {
      this.camera.aspect = width / height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(width, height);
    }
  }

  private initThree(): void {
    const container = this.containerRef.nativeElement;
    const width = container.clientWidth || 600;
    const height = container.clientHeight || 500;

    // 1. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    this.camera.position.z = 7;

    // 2. Renderer with Antialiasing and Transparency
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(this.renderer.domElement);

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);

    this.pointLight = new THREE.PointLight(0xd4af37, 3, 50);
    this.pointLight.position.set(5, 5, 5);
    this.scene.add(this.pointLight);

    const secondaryLight = new THREE.PointLight(0x00f0ff, 2, 50);
    secondaryLight.position.set(-5, -5, -2);
    this.scene.add(secondaryLight);

    // 4. Center Geometric Core (Icosahedron + Wireframe cage)
    const coreGeo = new THREE.IcosahedronGeometry(1.8, 1);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x141824,
      metalness: 0.85,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      wireframe: false
    });
    this.coreMesh = new THREE.Mesh(coreGeo, coreMat);
    this.scene.add(this.coreMesh);

    const wireGeo = new THREE.IcosahedronGeometry(2.1, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    this.wireframeMesh = new THREE.Mesh(wireGeo, wireMat);
    this.scene.add(this.wireframeMesh);

    // 5. Star Particle Cloud
    const particleCount = 900;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = (Math.random() - 0.5) * 20;
      positions[i + 2] = (Math.random() - 0.5) * 20;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.04,
      color: 0xf3e5ab,
      transparent: true,
      opacity: 0.6
    });
    this.particles = new THREE.Points(particleGeo, particleMat);
    this.scene.add(this.particles);
  }

  private animate = (): void => {
    this.animFrameId = requestAnimationFrame(this.animate);

    // Smooth cursor inertia tracking
    this.targetX += (this.mouseX - this.targetX) * 0.05;
    this.targetY += (this.mouseY - this.targetY) * 0.05;

    // Rotate Meshes
    if (this.coreMesh) {
      this.coreMesh.rotation.x += 0.004;
      this.coreMesh.rotation.y += 0.006;
      this.coreMesh.rotation.x += this.targetY * 0.5;
      this.coreMesh.rotation.y += this.targetX * 0.5;
    }

    if (this.wireframeMesh) {
      this.wireframeMesh.rotation.x -= 0.003;
      this.wireframeMesh.rotation.y -= 0.004;
    }

    if (this.particles) {
      this.particles.rotation.y += 0.0008;
    }

    // Dynamic point light tracking
    if (this.pointLight) {
      this.pointLight.position.x = Math.sin(Date.now() * 0.001) * 4;
      this.pointLight.position.y = Math.cos(Date.now() * 0.001) * 4;
    }

    this.renderer.render(this.scene, this.camera);
  };
}
