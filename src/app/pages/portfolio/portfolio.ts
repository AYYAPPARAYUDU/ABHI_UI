import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  inject,
  signal
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Agent3dComponent } from '../../core/common-component/agent-3d/agent-3d.component';
import { ThreeHologramPortrait } from '../../shared/three-hologram-portrait/three-hologram-portrait';
import { AudioService } from '../../core/services/audio';
import { ThemeService } from '../../core/services/theme';
import { PROFILE_DATA, ProfileConfig } from '../../core/config/profile.config';

interface EcosystemWorkspace {
  title: string;
  route: string;
  badge: string;
  description: string;
  metric: string;
}

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, Agent3dComponent, ThreeHologramPortrait],
  templateUrl: './portfolio.html',
  styleUrl: './portfolio.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Portfolio implements AfterViewInit, OnDestroy {
  private readonly ngZone = inject(NgZone);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly hostEl = inject(ElementRef<HTMLElement>);

  readonly audio = inject(AudioService);
  readonly theme = inject(ThemeService);

  @ViewChild('tesseractCanvas') tesseractCanvas?: ElementRef<HTMLCanvasElement>;

  private tesseractRafId: number | null = null;
  private tesseractAngle = 0;
  private typingTimerId: ReturnType<typeof setTimeout> | null = null;

  readonly profile: ProfileConfig = PROFILE_DATA;

  readonly typedRoles: readonly string[] = [
    'Angular 22 & Three.js Architect',
    'WebGL Shader & 4D Spatial Engineer',
    'Multi-Agent AI Interface Builder',
    'Zero-Runtime Design System Creator'
  ];
  readonly typedHeadline = signal<string>('Angular 22 & Three.js Architect');

  readonly heroMetrics: readonly { value: string; label: string }[] = [
    { value: '11', label: 'Live Modules' },
    { value: '46K', label: '3D Particles' },
    { value: '103+', label: 'UI Primitives' },
    { value: '12', label: 'Themes' }
  ];

  readonly heroCapabilities: readonly string[] = [
    'Angular 22',
    'Three.js / WebGL',
    'Design Systems',
    'TypeScript'
  ];

  readonly stageBadges: readonly string[] = [
    '60 FPS WebGL',
    '@google/model-viewer',
    '4D Tesseract',
    '79+ UI Primitives'
  ];

  readonly ecosystemWorkspaces: readonly EcosystemWorkspace[] = [
    {
      title: 'Quantum Core & Colony',
      route: '/quantum-worlds',
      badge: 'Three.js 3D',
      description: '3,000-dot Quantum Singularity, 37-tile Hex Colony, Hub-Spoke Brain & Agent Office.',
      metric: '6 Worlds'
    },
    {
      title: 'Spatial 3D & 4D Worlds',
      route: '/spatial-4d',
      badge: '4D Engine',
      description: 'Rotating 4D tesseract hypercubes, logistics dispatch, and spatial environments.',
      metric: '4D + WebGL'
    },
    {
      title: '3D Animated Characters',
      route: '/characters-3d',
      badge: 'GLB + MV',
      description: '@google/model-viewer, Three.js GLTFLoader skeletal rigs & 3D environments.',
      metric: 'GLTF 2.0'
    },
    {
      title: '3D Holo Lab',
      route: '/holo-lab',
      badge: 'WebGL 2.0',
      description: 'Interactive Three.js spatial shaders, audio reactivity, and geometry.',
      metric: '60 FPS GPU'
    },
    {
      title: 'Telemetry Dashboards',
      route: '/dashboards',
      badge: 'Live Metrics',
      description: 'High-density executive analytics, Radar & Throughput graphs, and real-time feeds.',
      metric: '<16ms Frame'
    },
    {
      title: 'Component Foundry',
      route: '/components',
      badge: '79+ Primitives',
      description: 'Tokenized inputs, modals, data tables, and accessible UI blocks.',
      metric: 'WCAG AAA'
    }
  ];

  readonly quickCommands: readonly string[] = ['help', 'profile', 'skills', 'projects', 'theme'];

  readonly terminalCommand = signal<string>('');
  readonly terminalLogs = signal<string[]>([
    `ABHI UI Neural Engine v5.0 // READY`,
    `Operator: ${this.profile.name} [${this.profile.role}]`,
    `WebGL 3D Core: ACTIVE [60 FPS] | Themes: 12`,
    `Type "help" or click a quick command below.`
  ]);

  readonly contactName = signal<string>('');
  readonly contactEmail = signal<string>('');
  readonly contactMessage = signal<string>('');
  readonly contactSent = signal<boolean>(false);

  runQuickCommand(cmd: string): void {
    this.terminalCommand.set(cmd);
    this.executeCommand();
  }

  executeCommand(): void {
    const cmd = this.terminalCommand().trim().toLowerCase();
    if (!cmd) return;

    this.audio.playClick();
    const currentLogs = [...this.terminalLogs(), `> ${cmd}`];

    switch (cmd) {
      case 'help':
        currentLogs.push('Commands: profile | skills | projects | linkedin | theme | clear');
        break;
      case 'profile':
        currentLogs.push(`${this.profile.name} — ${this.profile.role}`);
        currentLogs.push(this.profile.bioSummary);
        break;
      case 'linkedin':
        currentLogs.push(`LinkedIn: ${this.profile.linkedinUrl}`);
        break;
      case 'skills':
        this.profile.skills.forEach((cat) => {
          currentLogs.push(`${cat.name}: ${cat.skills.map((s) => s.name).join(', ')}`);
        });
        break;
      case 'projects':
        this.profile.projects.forEach((p, idx) => {
          currentLogs.push(`${idx + 1}. ${p.title} [${p.status}] — ${p.metrics}`);
        });
        break;
      case 'theme':
        this.theme.cycleTheme();
        currentLogs.push(`Theme switched to: ${this.theme.getCurrentMeta().name}`);
        break;
      case 'clear':
        this.terminalLogs.set([]);
        this.terminalCommand.set('');
        return;
      default:
        currentLogs.push(`Unknown command "${cmd}". Type "help" for options.`);
    }

    this.terminalLogs.set(currentLogs);
    this.terminalCommand.set('');
  }

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.startTesseractLoop();
      this.startTypingEffect();
    }
  }

  ngOnDestroy(): void {
    if (this.tesseractRafId !== null) {
      cancelAnimationFrame(this.tesseractRafId);
      this.tesseractRafId = null;
    }
    if (this.typingTimerId !== null) {
      clearTimeout(this.typingTimerId);
      this.typingTimerId = null;
    }
  }

  private startTypingEffect(): void {
    let phraseIdx = 0;
    let charIdx = 0;
    let isDeleting = false;

    const tick = (): void => {
      const target = this.typedRoles[phraseIdx];
      let delayMs = 55;

      if (!isDeleting) {
        charIdx += 1;
        this.typedHeadline.set(target.slice(0, charIdx));
        if (charIdx >= target.length) {
          isDeleting = true;
          delayMs = 1750;
        }
      } else {
        charIdx = Math.max(0, charIdx - 1);
        this.typedHeadline.set(target.slice(0, charIdx));
        delayMs = 28;
        if (charIdx === 0) {
          isDeleting = false;
          phraseIdx = (phraseIdx + 1) % this.typedRoles.length;
          delayMs = 240;
        }
      }

      this.typingTimerId = setTimeout(() => {
        this.ngZone.run(tick);
      }, delayMs);
    };

    this.typedHeadline.set('');
    this.ngZone.runOutsideAngular(() => {
      this.typingTimerId = setTimeout(() => this.ngZone.run(tick), 160);
    });
  }

  private startTesseractLoop(): void {
    const canvas = this.tesseractCanvas?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vertices4D: [number, number, number, number][] = [];
    for (let i = 0; i < 16; i++) {
      vertices4D.push([
        i & 1 ? 1 : -1,
        i & 2 ? 1 : -1,
        i & 4 ? 1 : -1,
        i & 8 ? 1 : -1
      ]);
    }

    const edges: [number, number][] = [];
    for (let i = 0; i < 16; i++) {
      for (let j = i + 1; j < 16; j++) {
        const diff = i ^ j;
        if (diff !== 0 && (diff & (diff - 1)) === 0) {
          edges.push([i, j]);
        }
      }
    }

    const render = (): void => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(120, Math.floor(rect.width * dpr));
      const targetH = Math.max(70, Math.floor(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      this.tesseractAngle += 0.016;
      const a = this.tesseractAngle;
      const b = this.tesseractAngle * 0.72;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      const cosB = Math.cos(b);
      const sinB = Math.sin(b);

      const scale = Math.min(w, h) * 0.34;
      const cx = w * 0.5;
      const cy = h * 0.5;

      const projected: { x: number; y: number; wCoord: number }[] = vertices4D.map(([vx, vy, vz, vw]) => {
        // XW rotation
        const x1 = vx * cosA - vw * sinA;
        const w1 = vx * sinA + vw * cosA;
        // YW rotation
        const y1 = vy * cosB - w1 * sinB;
        const w2 = vy * sinB + w1 * cosB;
        // XZ rotation
        const x2 = x1 * cosB - vz * sinB;
        const z1 = x1 * sinB + vz * cosB;

        const wDist = 2.6;
        const p4 = 1 / (wDist - w2);
        const x3 = x2 * p4;
        const y3 = y1 * p4;
        const z3 = z1 * p4;

        const zDist = 2.8;
        const p3 = 1 / (zDist - z3);
        return {
          x: cx + x3 * p3 * scale * 2.2,
          y: cy + y3 * p3 * scale * 2.2,
          wCoord: w2
        };
      });

      const styles = getComputedStyle(this.hostEl.nativeElement);
      const accentColor = styles.getPropertyValue('--accent').trim() || '#38bdf8';

      ctx.lineCap = 'round';
      for (const [i, j] of edges) {
        const p1 = projected[i];
        const p2 = projected[j];
        const depthAlpha = Math.max(0.28, Math.min(0.95, 0.62 + (p1.wCoord + p2.wCoord) * 0.16));
        ctx.globalAlpha = depthAlpha;
        ctx.strokeStyle = accentColor;
        ctx.lineWidth = (p1.wCoord + p2.wCoord > 0 ? 1.6 : 1.0) * dpr;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }

      ctx.globalAlpha = 0.9;
      ctx.fillStyle = accentColor;
      for (const pt of projected) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 1.8 * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      this.tesseractRafId = requestAnimationFrame(render);
    };

    this.ngZone.runOutsideAngular(() => {
      this.tesseractRafId = requestAnimationFrame(render);
    });
  }

  submitContact(): void {
    if (!this.contactName().trim() || !this.contactEmail().trim()) return;
    this.audio.playSuccess();
    this.contactSent.set(true);
    setTimeout(() => {
      this.contactSent.set(false);
      this.contactName.set('');
      this.contactEmail.set('');
      this.contactMessage.set('');
    }, 4000);
  }
}
