import { ChangeDetectionStrategy, Component, HostListener, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbhiStageMode, AbhiThreeStageComponent } from '../../shared/abhi-three-stage/abhi-three-stage';
import { AudioService } from '../../core/services/audio';

export interface QuantumWorldSpec {
  id: AbhiStageMode;
  name: string;
  tag: string;
  subtitle: string;
  stats: string;
}

@Component({
  selector: 'app-quantum-worlds',
  standalone: true,
  imports: [CommonModule, AbhiThreeStageComponent],
  templateUrl: './quantum-worlds.html',
  styleUrl: './quantum-worlds.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class QuantumWorlds {
  @ViewChild('modalStage') modalStageRef?: AbhiThreeStageComponent;
  readonly audio = inject(AudioService);

  readonly worlds: readonly QuantumWorldSpec[] = [
    {
      id: 'core',
      name: 'Quantum Core Singularity',
      tag: 'ABHI // MAIN_AGENT',
      subtitle: '3,000-dot Fibonacci quantum sphere, 10 hex pedestals, volumetric beams & 10-agent synaptic mesh.',
      stats: '3,000 Dots • 10 Pedestals'
    },
    {
      id: 'workspace',
      name: 'Hex-Grid Agent Colony',
      tag: 'ABHI // COLONY',
      subtitle: '37-tile hexagonal colony with 10 colored specialist workstations, solar arrays, cargo depots & helipads.',
      stats: '37 Hex Tiles • 10 Stations'
    },
    {
      id: 'hub-spoke',
      name: 'THE BRAIN Hub & Spoke',
      tag: 'ABHI // HUB-SPOKE',
      subtitle: 'Central command hub connected to 8 translucent colored office pods with live data packets.',
      stats: '8 Pods • Live Packets'
    },
    {
      id: 'agent-office',
      name: '3D Autonomous Agent Office',
      tag: 'ABHI // OFFICE',
      subtitle: '5-desk 3D office workspace (Olivia, Leo, Maya, Alex, Nova) with central holographic conference table.',
      stats: '5 Desks • Holo Table'
    },
    {
      id: 'tesseract-3d',
      name: '4D Tesseract Orbital',
      tag: '4D // WEBGL',
      subtitle: 'True 3D WebGL stereographic 4D hypercube rotating across XW/YW planes inside an orbital starfield.',
      stats: '16 Vertices • 32 Edges'
    },
    {
      id: 'cyber-citadel',
      name: 'Cyber Server Citadel',
      tag: '3D // INFRA',
      subtitle: '25-tower autonomous compute citadel with pulsing telemetry caps and infinite cyber grid.',
      stats: '25 Nodes • Live Pulse'
    }
  ];

  readonly modalWorld = signal<QuantumWorldSpec | null>(null);
  readonly autoRotate = signal<boolean>(true);
  readonly swarmDeployed = signal<boolean>(true);
  readonly energyState = signal<'IDLE' | 'EXECUTING' | 'LISTENING' | 'VERIFIED'>('EXECUTING');
  readonly showStarfield = signal<boolean>(true);
  readonly showTethers = signal<boolean>(true);

  readonly dpPrediction = {
    algorithm: 'Bellman-Ford / Viterbi Wavefront CPM',
    optimalPathLatencyMs: 14.2,
    subproblemsCached: 184,
    tokenKnapsackEfficiencyPct: 98.6,
    activeWavefrontStage: 'SUPERPOSITION_SYNCHRONIZED'
  };

  readonly dlPrediction = {
    architecture: 'Transformer Decoder Latent Multi-Head (8.2B Q4_K_M)',
    taskDurationForecastMs: 240,
    confidenceScore: 0.994,
    successProbabilityPct: 99.8,
    vramConsumptionMb: 3450
  };

  readonly agentRoster = [
    { name: 'COMMANDER', codename: 'MARK-85', role: 'Lead Arbitrator', rate: '48.0 TB/s', color: '#00f0ff' },
    { name: 'SYNTHEX-WEB', codename: 'MARK-L', role: 'Browser CDP', rate: '24.5 TB/s', color: '#10b981' },
    { name: 'MEMORY-RAG', codename: 'MARK-XLII', role: 'Vector Memory', rate: '36.2 TB/s', color: '#a855f7' },
    { name: 'AEGIS-SEC', codename: 'MARK-VII', role: 'Security Guard', rate: '19.8 TB/s', color: '#f59e0b' },
    { name: 'QUANTUM-QA', codename: 'MARK-XIX', role: 'Physical Verifier', rate: '28.4 TB/s', color: '#f24e90' },
    { name: 'OS-WORKER', codename: 'MARK-III', role: 'Win32 Automation', rate: '31.0 TB/s', color: '#38bdf8' }
  ];

  @HostListener('window:keydown.escape')
  onEscape(): void {
    if (this.modalWorld()) {
      this.closeWorldModal();
    }
  }

  openWorldModal(world: QuantumWorldSpec): void {
    this.audio.playClick();
    this.modalWorld.set(world);
  }

  closeWorldModal(): void {
    this.audio.playClick();
    this.modalWorld.set(null);
  }

  toggleRotate(): void {
    this.audio.playToggle();
    this.autoRotate.update((v) => !v);
  }

  toggleSwarm(): void {
    this.audio.playToggle();
    this.swarmDeployed.update((v) => !v);
  }

  cycleEnergy(): void {
    this.audio.playClick();
    const order: ('IDLE' | 'EXECUTING' | 'LISTENING' | 'VERIFIED')[] = ['EXECUTING', 'LISTENING', 'VERIFIED', 'IDLE'];
    const next = order[(order.indexOf(this.energyState()) + 1) % order.length];
    this.energyState.set(next);
  }

  zoomIn(): void {
    this.audio.playClick();
    this.modalStageRef?.zoomIn();
  }

  zoomOut(): void {
    this.audio.playClick();
    this.modalStageRef?.zoomOut();
  }

  setCameraPreset(preset: 'overview' | 'top' | 'front' | 'closeup'): void {
    this.audio.playClick();
    this.modalStageRef?.setCameraPreset(preset);
  }

  toggleStarfield(): void {
    this.audio.playToggle();
    this.showStarfield.update((v) => !v);
  }

  toggleTethers(): void {
    this.audio.playToggle();
    this.showTethers.update((v) => !v);
  }
}
