import { ChangeDetectionStrategy, Component, ViewChild, inject, signal } from '@angular/core';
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
  @ViewChild(AbhiThreeStageComponent) stageRef?: AbhiThreeStageComponent;
  readonly audio = inject(AudioService);

  readonly worlds: readonly QuantumWorldSpec[] = [
    {
      id: 'core',
      name: 'Quantum Core Singularity',
      tag: 'ABHI // MAIN_AGENT',
      subtitle: '2,400-dot Fibonacci quantum sphere, 10 hexagonal pedestals, volumetric beams & 10-agent synaptic mesh.',
      stats: '2,400 Dots • 10 Pedestals'
    },
    {
      id: 'workspace',
      name: 'Hex-Grid Agent Colony',
      tag: 'ABHI // COLONY',
      subtitle: '37-tile hexagonal colony with 10 colored specialist workstations, solar arrays, cargo depots & helipads.',
      stats: '37 Hex Tiles • 10 Stations'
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

  readonly activeWorld = signal<QuantumWorldSpec>(this.worlds[0]);
  readonly autoRotate = signal<boolean>(true);
  readonly swarmDeployed = signal<boolean>(true);
  readonly energyState = signal<'IDLE' | 'EXECUTING' | 'LISTENING' | 'VERIFIED'>('EXECUTING');
  readonly showStarfield = signal<boolean>(true);
  readonly showTethers = signal<boolean>(true);

  readonly agentRoster = [
    { name: 'COMMANDER', codename: 'MARK-85', role: 'Lead Arbitrator', color: '#00f0ff' },
    { name: 'SYNTHEX-WEB', codename: 'MARK-L', role: 'Browser CDP', color: '#10b981' },
    { name: 'MEMORY-RAG', codename: 'MARK-XLII', role: 'Vector Memory', color: '#a855f7' },
    { name: 'AEGIS-SEC', codename: 'MARK-VII', role: 'Security Guard', color: '#f59e0b' },
    { name: 'QUANTUM-QA', codename: 'MARK-XIX', role: 'Physical Verifier', color: '#f24e90' },
    { name: 'OS-WORKER', codename: 'MARK-III', role: 'Win32 Automation', color: '#38bdf8' }
  ];

  selectWorld(world: QuantumWorldSpec): void {
    this.audio.playClick();
    this.activeWorld.set(world);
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

  resetCamera(): void {
    this.audio.playClick();
    this.stageRef?.resetCamera();
  }

  zoomIn(): void {
    this.audio.playClick();
    this.stageRef?.zoomIn();
  }

  zoomOut(): void {
    this.audio.playClick();
    this.stageRef?.zoomOut();
  }

  setCameraPreset(preset: 'overview' | 'top' | 'front' | 'closeup'): void {
    this.audio.playClick();
    this.stageRef?.setCameraPreset(preset);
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
