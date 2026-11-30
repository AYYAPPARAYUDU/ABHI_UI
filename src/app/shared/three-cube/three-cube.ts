import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import * as THREE from 'three';
import { AudioService } from '../../core/services/audio';

@Component({
  selector: 'app-three-cube',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './three-cube.html',
  styleUrl: './three-cube.scss'
})
export class ThreeCube implements AfterViewInit, OnDestroy {
  @ViewChild('cubeCanvas', { static: true }) canvasContainer!: ElementRef<HTMLDivElement>;

  private platformId = inject(PLATFORM_ID);
  private audio = inject(AudioService);
  private isBrowser = isPlatformBrowser(this.platformId);

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private cubeMesh!: THREE.Mesh;
  private edgesMesh!: THREE.LineSegments;
  private animId: number | null = null;

  isWireframe = signal<boolean>(false);
  rotSpeed = signal<number>(1);
  cubeColor = signal<string>('#d4af37');

  private isDragging = false;
  private prevMouseX = 0;
  private prevMouseY = 0;

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.initCube();
    this.animate();
  }

  ngOnDestroy(): void {
    if (this.animId !== null) cancelAnimationFrame(this.animId);
    if (this.renderer) this.renderer.dispose();
  }

  toggleWireframe(): void {
    this.audio.playToggle();
    const next = !this.isWireframe();
    this.isWireframe.set(next);
    if (this.cubeMesh) {
      (this.cubeMesh.material as THREE.MeshStandardMaterial).wireframe = next;
    }
  }

  changeColor(hex: string): void {
    this.audio.playClick();
    this.cubeColor.set(hex);
    if (this.cubeMesh) {
      (this.cubeMesh.material as THREE.MeshStandardMaterial).color.set(hex);
    }
  }

  onMouseDown(e: MouseEvent): void {
    this.isDragging = true;
    this.prevMouseX = e.clientX;
    this.prevMouseY = e.clientY;
  }

  onMouseMove(e: MouseEvent): void {
    if (!this.isDragging || !this.cubeMesh) return;
    const deltaX = e.clientX - this.prevMouseX;
    const deltaY = e.clientY - this.prevMouseY;

    this.cubeMesh.rotation.y += deltaX * 0.01;
    this.cubeMesh.rotation.x += deltaY * 0.01;
    if (this.edgesMesh) {
      this.edgesMesh.rotation.y = this.cubeMesh.rotation.y;
      this.edgesMesh.rotation.x = this.cubeMesh.rotation.x;
    }

    this.prevMouseX = e.clientX;
    this.prevMouseY = e.clientY;
  }

  onMouseUp(): void {
    this.isDragging = false;
  }

  private initCube(): void {
    const el = this.canvasContainer.nativeElement;
    const width = el.clientWidth || 360;
    const height = el.clientHeight || 320;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    this.camera.position.z = 4.5;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    el.appendChild(this.renderer.domElement);

    const ambLight = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(3, 4, 3);
    this.scene.add(dirLight);

    const geo = new THREE.BoxGeometry(1.8, 1.8, 1.8);
    const mat = new THREE.MeshStandardMaterial({
      color: this.cubeColor(),
      roughness: 0.2,
      metalness: 0.8
    });
    this.cubeMesh = new THREE.Mesh(geo, mat);
    this.scene.add(this.cubeMesh);

    const edges = new THREE.EdgesGeometry(geo);
    this.edgesMesh = new THREE.LineSegments(
      edges,
      new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 2 })
    );
    this.scene.add(this.edgesMesh);
  }

  private animate = (): void => {
    this.animId = requestAnimationFrame(this.animate);

    if (!this.isDragging && this.cubeMesh) {
      const spd = 0.008 * this.rotSpeed();
      this.cubeMesh.rotation.x += spd;
      this.cubeMesh.rotation.y += spd * 1.2;
      if (this.edgesMesh) {
        this.edgesMesh.rotation.x = this.cubeMesh.rotation.x;
        this.edgesMesh.rotation.y = this.cubeMesh.rotation.y;
      }
    }

    this.renderer.render(this.scene, this.camera);
  };
}
