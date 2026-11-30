import { Component, ElementRef, ViewChild, AfterViewInit, OnDestroy, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DsaService, Quadtree, Point2D, BoundingBox, LruCache, SearchItem } from '../../core/services/dsa';
import { AudioService } from '../../core/services/audio';

@Component({
  selector: 'app-dsa-engine',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dsa-engine.html',
  styleUrl: './dsa-engine.scss'
})
export class DsaEngine implements AfterViewInit, OnDestroy {
  @ViewChild('quadCanvas') quadCanvasRef?: ElementRef<HTMLCanvasElement>;

  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  dsa = inject(DsaService);
  audio = inject(AudioService);

  // 1. Trie State
  trieQuery = signal<string>('three');
  trieMatches = signal<SearchItem[]>([]);
  trieExecTime = signal<string>('0.04ms');

  // 2. LRU Cache State
  lru = new LruCache<string, string>(5);
  lruKeys = signal<string[]>([]);
  lastLruAction = signal<string>('Initialized with capacity 5');

  // 3. Quadtree Canvas State
  private animId: number | null = null;
  private particles: Point2D[] = [];
  queryBox: BoundingBox = { x: 120, y: 50, w: 180, h: 140 };
  pointsFoundCount = signal<number>(0);

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    this.initLru();
    this.searchTrie('three');
    this.initQuadtreeCanvas();
  }

  ngOnDestroy(): void {
    if (this.animId !== null) cancelAnimationFrame(this.animId);
  }

  // Trie Search Trigger
  searchTrie(prefix: string): void {
    this.trieQuery.set(prefix);
    const start = performance.now();
    const results = this.dsa.searchTrie.searchPrefix(prefix);
    const end = performance.now();

    this.trieMatches.set(results);
    this.trieExecTime.set(`${(end - start).toFixed(2)}ms`);
    this.audio.playHover();
  }

  // LRU Operations
  private initLru(): void {
    ['geo_sphere', 'geo_cube', 'geo_torus'].forEach(k => {
      this.lru.put(k, `Buffer[${k}]`);
    });
    this.updateLruState();
  }

  accessLru(key: string): void {
    this.audio.playClick();
    const val = this.lru.get(key);
    if (val) {
      this.lastLruAction.set(`HIT: "${key}" moved to HEAD (MRU)`);
    } else {
      this.lru.put(key, `Buffer[${key}]`);
      this.lastLruAction.set(`MISS: "${key}" inserted at HEAD`);
    }
    this.updateLruState();
  }

  private updateLruState(): void {
    this.lruKeys.set(this.lru.getKeysInOrder());
  }

  // Quadtree Canvas Simulation
  private initQuadtreeCanvas(): void {
    const canvas = this.quadCanvasRef?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = canvas.parentElement?.clientWidth || 700;
    canvas.height = 320;

    // Seed 120 random particles
    for (let i = 0; i < 110; i++) {
      this.particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 1.5,
        vy: (Math.random() - 0.5) * 1.5,
        radius: 3,
        color: '#d4af37'
      });
    }

    const loop = () => {
      this.animId = requestAnimationFrame(loop);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Rebuild Quadtree each frame
      const qt = new Quadtree({ x: 0, y: 0, w: canvas.width, h: canvas.height });

      // Move & insert particles
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        qt.insert(p);
      }

      // Draw Quadtree subdivisions
      this.drawQuadtree(ctx, qt);

      // Query Points inside query box
      const found = qt.query(this.queryBox);
      this.pointsFoundCount.set(found.length);

      // Draw all points
      for (const p of this.particles) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = found.includes(p) ? '#10b981' : 'rgba(255, 255, 255, 0.4)';
        ctx.fill();
      }

      // Draw Query Range Box
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.strokeRect(this.queryBox.x, this.queryBox.y, this.queryBox.w, this.queryBox.h);
      ctx.setLineDash([]);
    };

    loop();
  }

  private drawQuadtree(ctx: CanvasRenderingContext2D, qt: Quadtree): void {
    ctx.strokeStyle = 'rgba(212, 175, 55, 0.12)';
    ctx.lineWidth = 1;
    ctx.strokeRect(qt.boundary.x, qt.boundary.y, qt.boundary.w, qt.boundary.h);

    if (qt.divided) {
      this.drawQuadtree(ctx, qt.nw!);
      this.drawQuadtree(ctx, qt.ne!);
      this.drawQuadtree(ctx, qt.sw!);
      this.drawQuadtree(ctx, qt.se!);
    }
  }
}
