import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioService } from '../../core/services/audio';

export type DiagramNodeType =
  | 'Input Trigger'
  | 'Angular Signal'
  | 'API Gateway'
  | 'AI Agent'
  | 'Condition Branch'
  | 'Database Store'
  | 'Output Sink';

export type NodeStatus = 'ACTIVE' | 'IDLE' | 'STREAMING' | 'WARN' | 'ERROR';

export interface DiagramNode {
  id: string;
  type: DiagramNodeType;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  accentColor: string;
  status: NodeStatus;
}

export interface DiagramEdge {
  id: string;
  sourceId: string;
  targetId: string;
  label?: string;
}

export interface ComputedEdgePath {
  id: string;
  sourceId: string;
  targetId: string;
  path: string;
  midX: number;
  midY: number;
  label?: string;
}

export interface NodePaletteItem {
  type: DiagramNodeType;
  icon: string;
  defaultTitle: string;
  defaultSubtitle: string;
  accentColor: string;
}

export interface AccentOption {
  label: string;
  value: string;
}

export type PresetKey =
  | 'AI VoiceBot Pipeline'
  | 'Angular 22 Signal Graph'
  | 'Microfrontend Enterprise Mesh'
  | 'CI/CD Cloud Deployment Pipeline'
  | 'E-Commerce Order State Machine'
  | 'RAG Vector Knowledge Graph';

interface PresetDefinition {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  selectedNodeId: string;
}

const NODE_WIDTH = 204;
const NODE_HEIGHT = 86;

@Component({
  selector: 'app-diagram-studio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './diagram-studio.html',
  styleUrl: './diagram-studio.scss'
})
export class DiagramStudio implements AfterViewInit, OnDestroy {
  private readonly audio = inject(AudioService);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly canvasRef = viewChild<ElementRef<HTMLElement>>('canvasRef');
  private resizeObserver?: ResizeObserver;

  readonly canvasWidth = signal<number>(860);
  readonly canvasHeight = signal<number>(520);

  readonly nodeWidth = NODE_WIDTH;
  readonly nodeHeight = NODE_HEIGHT;

  readonly paletteItems: NodePaletteItem[] = [
    {
      type: 'Input Trigger',
      icon: '⚡',
      defaultTitle: 'HTTP / Event Trigger',
      defaultSubtitle: 'Inbound payload listener',
      accentColor: 'var(--accent)'
    },
    {
      type: 'Angular Signal',
      icon: '◈',
      defaultTitle: 'Signal State Node',
      defaultSubtitle: 'computed() reactive store',
      accentColor: 'var(--node-cyan)'
    },
    {
      type: 'API Gateway',
      icon: '⇄',
      defaultTitle: 'Edge API Gateway',
      defaultSubtitle: 'Auth + rate-limit router',
      accentColor: 'var(--node-indigo)'
    },
    {
      type: 'AI Agent',
      icon: '✦',
      defaultTitle: 'LLM Reasoning Agent',
      defaultSubtitle: 'Tool-calling orchestrator',
      accentColor: 'var(--node-magenta)'
    },
    {
      type: 'Condition Branch',
      icon: '⑂',
      defaultTitle: 'Policy Router',
      defaultSubtitle: 'Predicate branch guard',
      accentColor: 'var(--node-amber)'
    },
    {
      type: 'Database Store',
      icon: '⛁',
      defaultTitle: 'Vector / SQL Store',
      defaultSubtitle: 'Indexed state persistence',
      accentColor: 'var(--node-emerald)'
    },
    {
      type: 'Output Sink',
      icon: '◎',
      defaultTitle: 'UI / Stream Sink',
      defaultSubtitle: 'Final subscriber render',
      accentColor: 'var(--accent-secondary)'
    }
  ];

  readonly presetNames: PresetKey[] = [
    'AI VoiceBot Pipeline',
    'Angular 22 Signal Graph',
    'Microfrontend Enterprise Mesh',
    'CI/CD Cloud Deployment Pipeline',
    'E-Commerce Order State Machine',
    'RAG Vector Knowledge Graph'
  ];

  readonly statusOptions: NodeStatus[] = ['ACTIVE', 'STREAMING', 'IDLE', 'WARN', 'ERROR'];

  readonly accentOptions: AccentOption[] = [
    { label: 'Theme Accent', value: 'var(--accent)' },
    { label: 'Theme Secondary', value: 'var(--accent-secondary)' },
    { label: 'Cyan', value: 'var(--node-cyan)' },
    { label: 'Emerald', value: 'var(--node-emerald)' },
    { label: 'Indigo', value: 'var(--node-indigo)' },
    { label: 'Amber', value: 'var(--node-amber)' },
    { label: 'Magenta', value: 'var(--node-magenta)' }
  ];

  readonly nodes = signal<DiagramNode[]>([]);
  readonly edges = signal<DiagramEdge[]>([]);
  readonly selectedNodeId = signal<string | null>(null);
  readonly selectedEdgeId = signal<string | null>(null);
  readonly activePreset = signal<PresetKey>('AI VoiceBot Pipeline');
  readonly isFullscreen = signal<boolean>(false);

  readonly zoom = signal<number>(1);
  readonly panX = signal<number>(0);
  readonly panY = signal<number>(0);

  readonly pendingSourceId = signal<string | null>(null);
  readonly connectTargetId = signal<string>('');

  private draggingNodeId: string | null = null;
  private dragStartPointerX = 0;
  private dragStartPointerY = 0;
  private dragStartNodeX = 0;
  private dragStartNodeY = 0;

  private isPanning = false;
  private panStartPointerX = 0;
  private panStartPointerY = 0;
  private panStartOffsetX = 0;
  private panStartOffsetY = 0;

  private nodeCounter = 100;

  readonly selectedNode = computed<DiagramNode | null>(() => {
    const id = this.selectedNodeId();
    if (!id) return null;
    return this.nodes().find((n) => n.id === id) ?? null;
  });

  readonly availableTargets = computed<DiagramNode[]>(() => {
    const srcId = this.selectedNodeId();
    if (!srcId) return [];
    const existingTargets = new Set(
      this.edges()
        .filter((e) => e.sourceId === srcId)
        .map((e) => e.targetId)
    );
    return this.nodes().filter((n) => n.id !== srcId && !existingTargets.has(n.id));
  });

  readonly selectedNodeConnections = computed(() => {
    const id = this.selectedNodeId();
    if (!id) return [];
    const nodeMap = new Map(this.nodes().map((n) => [n.id, n]));
    return this.edges()
      .filter((e) => e.sourceId === id || e.targetId === id)
      .map((e) => ({
        id: e.id,
        direction: e.sourceId === id ? 'out' : 'in',
        peerTitle:
          e.sourceId === id
            ? nodeMap.get(e.targetId)?.title ?? e.targetId
            : nodeMap.get(e.sourceId)?.title ?? e.sourceId
      }));
  });

  readonly computedEdges = computed<ComputedEdgePath[]>(() => {
    const nodeMap = new Map(this.nodes().map((n) => [n.id, n]));
    const result: ComputedEdgePath[] = [];

    for (const edge of this.edges()) {
      const src = nodeMap.get(edge.sourceId);
      const tgt = nodeMap.get(edge.targetId);
      if (!src || !tgt) continue;

      const x1 = src.x + NODE_WIDTH;
      const y1 = src.y + NODE_HEIGHT / 2;
      const x2 = tgt.x;
      const y2 = tgt.y + NODE_HEIGHT / 2;

      const dx = Math.abs(x2 - x1);
      const controlOffset = Math.max(52, dx * 0.48);
      const cx1 = x1 + controlOffset;
      const cx2 = x2 - controlOffset;

      const path = `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`;
      result.push({
        id: edge.id,
        sourceId: edge.sourceId,
        targetId: edge.targetId,
        path,
        midX: (x1 + x2) / 2,
        midY: (y1 + y2) / 2,
        label: edge.label
      });
    }

    return result;
  });

  readonly selectedEdge = computed<DiagramEdge | null>(() => {
    const id = this.selectedEdgeId();
    if (!id) return null;
    return this.edges().find((e) => e.id === id) ?? null;
  });

  readonly minimapData = computed(() => {
    const nodeList = this.nodes();
    const edgeList = this.edges();
    const nodeMap = new Map(nodeList.map((n) => [n.id, n]));

    let minX = 0;
    let minY = 0;
    let maxX = 1100;
    let maxY = 560;

    if (nodeList.length > 0) {
      minX = Math.min(...nodeList.map((n) => n.x)) - 60;
      minY = Math.min(...nodeList.map((n) => n.y)) - 60;
      maxX = Math.max(...nodeList.map((n) => n.x + NODE_WIDTH)) + 60;
      maxY = Math.max(...nodeList.map((n) => n.y + NODE_HEIGHT)) + 60;
    }

    const width = Math.max(600, maxX - minX);
    const height = Math.max(360, maxY - minY);

    const viewW = this.canvasWidth();
    const viewH = this.canvasHeight();
    const scale = this.zoom();

    const vpX = -this.panX() / scale;
    const vpY = -this.panY() / scale;
    const vpW = viewW / scale;
    const vpH = viewH / scale;

    const lines = edgeList
      .map((e) => {
        const s = nodeMap.get(e.sourceId);
        const t = nodeMap.get(e.targetId);
        if (!s || !t) return null;
        return {
          id: e.id,
          x1: s.x + NODE_WIDTH,
          y1: s.y + NODE_HEIGHT / 2,
          x2: t.x,
          y2: t.y + NODE_HEIGHT / 2
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);

    return {
      viewBox: `${minX} ${minY} ${width} ${height}`,
      minX,
      minY,
      width,
      height,
      nodes: nodeList,
      lines,
      viewport: { x: vpX, y: vpY, w: vpW, h: vpH }
    };
  });

  readonly zoomPercent = computed(() => Math.round(this.zoom() * 100));

  readonly canvasTransform = computed(
    () => `translate(${this.panX()}px, ${this.panY()}px) scale(${this.zoom()})`
  );

  constructor() {
    this.loadPreset('AI VoiceBot Pipeline', false);
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser) return;
    const el = this.canvasRef()?.nativeElement;
    if (el) {
      this.syncCanvasMetrics(el);
      this.resizeObserver = new ResizeObserver(() => {
        this.syncCanvasMetrics(el);
      });
      this.resizeObserver.observe(el);
    }
    requestAnimationFrame(() => this.fitToView(false));
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private syncCanvasMetrics(el: HTMLElement): void {
    if (el.clientWidth > 0 && el.clientHeight > 0) {
      this.canvasWidth.set(el.clientWidth);
      this.canvasHeight.set(el.clientHeight);
    }
  }

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.isFullscreen()) {
      this.isFullscreen.set(false);
      requestAnimationFrame(() => this.fitToView(false));
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (this.selectedEdgeId()) {
        this.removeEdge(this.selectedEdgeId()!);
      } else if (this.selectedNodeId()) {
        this.deleteSelectedNode();
      }
    }
  }

  getNodeIcon(type: DiagramNodeType): string {
    return this.paletteItems.find((p) => p.type === type)?.icon ?? '◆';
  }

  loadPreset(preset: PresetKey, playAudio = true): void {
    if (playAudio) this.audio.playToggle();
    this.activePreset.set(preset);
    this.selectedEdgeId.set(null);
    this.pendingSourceId.set(null);

    const def = this.getPresetDefinition(preset);
    this.nodes.set(def.nodes);
    this.edges.set(def.edges);
    this.selectedNodeId.set(def.selectedNodeId);
    if (this.isBrowser) {
      requestAnimationFrame(() => this.fitToView(false));
    }
  }

  private getPresetDefinition(preset: PresetKey): PresetDefinition {
    switch (preset) {
      case 'AI VoiceBot Pipeline':
        return {
          selectedNodeId: 'vb4',
          nodes: [
            {
              id: 'vb1',
              type: 'Input Trigger',
              title: 'CPaaS Audio',
              subtitle: 'SIP / WebRTC 16kHz PCM',
              x: 40,
              y: 175,
              accentColor: 'var(--accent)',
              status: 'STREAMING'
            },
            {
              id: 'vb2',
              type: 'Condition Branch',
              title: 'VAD Filter',
              subtitle: 'Silero voice activity gate',
              x: 310,
              y: 175,
              accentColor: 'var(--node-amber)',
              status: 'ACTIVE'
            },
            {
              id: 'vb3',
              type: 'API Gateway',
              title: 'Whisper ASR',
              subtitle: 'Streaming transcript socket',
              x: 580,
              y: 175,
              accentColor: 'var(--node-cyan)',
              status: 'STREAMING'
            },
            {
              id: 'vb4',
              type: 'AI Agent',
              title: 'LLM Agent',
              subtitle: 'Intent + tool orchestrator',
              x: 850,
              y: 175,
              accentColor: 'var(--node-magenta)',
              status: 'STREAMING'
            },
            {
              id: 'vb5',
              type: 'Output Sink',
              title: 'TTS Voice',
              subtitle: '24kHz low-latency synth',
              x: 1120,
              y: 95,
              accentColor: 'var(--node-emerald)',
              status: 'ACTIVE'
            },
            {
              id: 'vb6',
              type: 'Database Store',
              title: 'Call Log DB',
              subtitle: 'Transcript + telemetry store',
              x: 1120,
              y: 255,
              accentColor: 'var(--node-indigo)',
              status: 'ACTIVE'
            }
          ],
          edges: [
            { id: 'vbe1', sourceId: 'vb1', targetId: 'vb2', label: 'PCM' },
            { id: 'vbe2', sourceId: 'vb2', targetId: 'vb3', label: 'Speech' },
            { id: 'vbe3', sourceId: 'vb3', targetId: 'vb4', label: 'Text' },
            { id: 'vbe4', sourceId: 'vb4', targetId: 'vb5', label: 'Reply' },
            { id: 'vbe5', sourceId: 'vb4', targetId: 'vb6', label: 'Audit' },
            { id: 'vbe6', sourceId: 'vb5', targetId: 'vb6', label: 'Latency' }
          ]
        };

      case 'Angular 22 Signal Graph':
        return {
          selectedNodeId: 'sg3',
          nodes: [
            {
              id: 'sg1',
              type: 'Input Trigger',
              title: 'Route Params Stream',
              subtitle: 'toSignal(activatedRoute)',
              x: 40,
              y: 105,
              accentColor: 'var(--accent)',
              status: 'ACTIVE'
            },
            {
              id: 'sg2',
              type: 'Angular Signal',
              title: 'Filter Query Signal',
              subtitle: 'signal<string>("")',
              x: 40,
              y: 245,
              accentColor: 'var(--node-cyan)',
              status: 'ACTIVE'
            },
            {
              id: 'sg3',
              type: 'Angular Signal',
              title: 'Computed ViewModel',
              subtitle: 'computed(() => derive())',
              x: 320,
              y: 175,
              accentColor: 'var(--node-indigo)',
              status: 'STREAMING'
            },
            {
              id: 'sg4',
              type: 'API Gateway',
              title: 'httpResource() Loader',
              subtitle: 'Reactive AbortSignal fetch',
              x: 600,
              y: 175,
              accentColor: 'var(--node-magenta)',
              status: 'STREAMING'
            },
            {
              id: 'sg5',
              type: 'Database Store',
              title: 'Signal Cache LRU',
              subtitle: 'O(1) memoized lookup',
              x: 880,
              y: 95,
              accentColor: 'var(--node-emerald)',
              status: 'ACTIVE'
            },
            {
              id: 'sg6',
              type: 'Output Sink',
              title: 'Zoneless DOM Render',
              subtitle: '@if / @for fine-grained',
              x: 880,
              y: 255,
              accentColor: 'var(--accent-secondary)',
              status: 'ACTIVE'
            }
          ],
          edges: [
            { id: 'sge1', sourceId: 'sg1', targetId: 'sg3' },
            { id: 'sge2', sourceId: 'sg2', targetId: 'sg3' },
            { id: 'sge3', sourceId: 'sg3', targetId: 'sg4', label: 'params' },
            { id: 'sge4', sourceId: 'sg4', targetId: 'sg5', label: 'hydrate' },
            { id: 'sge5', sourceId: 'sg4', targetId: 'sg6', label: 'emit' }
          ]
        };

      case 'Microfrontend Enterprise Mesh':
        return {
          selectedNodeId: 'mf1',
          nodes: [
            {
              id: 'mf1',
              type: 'API Gateway',
              title: 'Edge Shell Router',
              subtitle: 'Native Federation host',
              x: 40,
              y: 175,
              accentColor: 'var(--accent)',
              status: 'ACTIVE'
            },
            {
              id: 'mf2',
              type: 'Angular Signal',
              title: 'Shared Auth Bus',
              subtitle: 'Cross-MFE token signal',
              x: 320,
              y: 65,
              accentColor: 'var(--node-cyan)',
              status: 'ACTIVE'
            },
            {
              id: 'mf3',
              type: 'AI Agent',
              title: 'Copilot Remote MFE',
              subtitle: 'Lazy @defer remoteEntry',
              x: 320,
              y: 195,
              accentColor: 'var(--node-magenta)',
              status: 'STREAMING'
            },
            {
              id: 'mf4',
              type: 'Angular Signal',
              title: 'Telemetry Remote',
              subtitle: 'OTel browser span bus',
              x: 320,
              y: 325,
              accentColor: 'var(--node-amber)',
              status: 'ACTIVE'
            },
            {
              id: 'mf5',
              type: 'Database Store',
              title: 'IndexedDB Sync',
              subtitle: 'Offline-first state cache',
              x: 610,
              y: 130,
              accentColor: 'var(--node-emerald)',
              status: 'ACTIVE'
            },
            {
              id: 'mf6',
              type: 'Output Sink',
              title: 'Unified Shell View',
              subtitle: 'CSS Token isolated DOM',
              x: 890,
              y: 195,
              accentColor: 'var(--accent-secondary)',
              status: 'ACTIVE'
            }
          ],
          edges: [
            { id: 'mfe1', sourceId: 'mf1', targetId: 'mf2', label: 'JWT' },
            { id: 'mfe2', sourceId: 'mf1', targetId: 'mf3', label: 'mount' },
            { id: 'mfe3', sourceId: 'mf1', targetId: 'mf4', label: 'trace' },
            { id: 'mfe4', sourceId: 'mf2', targetId: 'mf5' },
            { id: 'mfe5', sourceId: 'mf3', targetId: 'mf5' },
            { id: 'mfe6', sourceId: 'mf5', targetId: 'mf6' },
            { id: 'mfe7', sourceId: 'mf4', targetId: 'mf6' }
          ]
        };

      case 'CI/CD Cloud Deployment Pipeline':
        return {
          selectedNodeId: 'ci5',
          nodes: [
            {
              id: 'ci1',
              type: 'Input Trigger',
              title: 'Git Push Webhook',
              subtitle: 'main / release/* branch',
              x: 40,
              y: 175,
              accentColor: 'var(--accent)',
              status: 'ACTIVE'
            },
            {
              id: 'ci2',
              type: 'Condition Branch',
              title: 'Lint & Vitest Gate',
              subtitle: 'Coverage >= 85% check',
              x: 310,
              y: 175,
              accentColor: 'var(--node-amber)',
              status: 'ACTIVE'
            },
            {
              id: 'ci3',
              type: 'Angular Signal',
              title: 'esbuild Prod Bundle',
              subtitle: 'Tree-shaken AOT chunks',
              x: 580,
              y: 100,
              accentColor: 'var(--node-cyan)',
              status: 'STREAMING'
            },
            {
              id: 'ci4',
              type: 'API Gateway',
              title: 'Docker Multi-Stage',
              subtitle: 'linux/amd64 OCI image',
              x: 580,
              y: 250,
              accentColor: 'var(--node-indigo)',
              status: 'ACTIVE'
            },
            {
              id: 'ci5',
              type: 'Condition Branch',
              title: 'Canary Rollout 10%',
              subtitle: 'Error budget < 0.1%',
              x: 860,
              y: 100,
              accentColor: 'var(--node-amber)',
              status: 'WARN'
            },
            {
              id: 'ci6',
              type: 'Database Store',
              title: 'Artifact Registry',
              subtitle: 'Immutable SHA256 digest',
              x: 860,
              y: 250,
              accentColor: 'var(--node-emerald)',
              status: 'ACTIVE'
            },
            {
              id: 'ci7',
              type: 'Output Sink',
              title: 'Prod K8s Cluster',
              subtitle: 'Zero-downtime blue/green',
              x: 1135,
              y: 175,
              accentColor: 'var(--accent-secondary)',
              status: 'ACTIVE'
            }
          ],
          edges: [
            { id: 'cie1', sourceId: 'ci1', targetId: 'ci2', label: 'SHA' },
            { id: 'cie2', sourceId: 'ci2', targetId: 'ci3', label: 'pass' },
            { id: 'cie3', sourceId: 'ci2', targetId: 'ci4', label: 'pass' },
            { id: 'cie4', sourceId: 'ci3', targetId: 'ci5' },
            { id: 'cie5', sourceId: 'ci4', targetId: 'ci6', label: 'push' },
            { id: 'cie6', sourceId: 'ci5', targetId: 'ci7', label: 'promote' },
            { id: 'cie7', sourceId: 'ci6', targetId: 'ci7', label: 'pull' }
          ]
        };

      case 'E-Commerce Order State Machine':
        return {
          selectedNodeId: 'ec3',
          nodes: [
            {
              id: 'ec1',
              type: 'Input Trigger',
              title: 'Checkout Submit',
              subtitle: 'Cart + idempotency key',
              x: 40,
              y: 175,
              accentColor: 'var(--accent)',
              status: 'ACTIVE'
            },
            {
              id: 'ec2',
              type: 'Condition Branch',
              title: 'Inventory Lock',
              subtitle: 'Redis distributed lease',
              x: 310,
              y: 175,
              accentColor: 'var(--node-amber)',
              status: 'ACTIVE'
            },
            {
              id: 'ec3',
              type: 'API Gateway',
              title: 'Stripe Payment Auth',
              subtitle: '3DS2 + webhook confirm',
              x: 580,
              y: 175,
              accentColor: 'var(--node-indigo)',
              status: 'STREAMING'
            },
            {
              id: 'ec4',
              type: 'Database Store',
              title: 'Order Ledger DB',
              subtitle: 'ACID state = PAID',
              x: 850,
              y: 100,
              accentColor: 'var(--node-emerald)',
              status: 'ACTIVE'
            },
            {
              id: 'ec5',
              type: 'AI Agent',
              title: 'Fulfillment Router',
              subtitle: 'Optimal warehouse pick',
              x: 850,
              y: 255,
              accentColor: 'var(--node-magenta)',
              status: 'ACTIVE'
            },
            {
              id: 'ec6',
              type: 'Output Sink',
              title: 'Carrier Dispatch',
              subtitle: 'Label + SMS notification',
              x: 1125,
              y: 175,
              accentColor: 'var(--accent-secondary)',
              status: 'ACTIVE'
            }
          ],
          edges: [
            { id: 'ece1', sourceId: 'ec1', targetId: 'ec2', label: 'RESERVE' },
            { id: 'ece2', sourceId: 'ec2', targetId: 'ec3', label: 'LOCKED' },
            { id: 'ece3', sourceId: 'ec3', targetId: 'ec4', label: 'CAPTURED' },
            { id: 'ece4', sourceId: 'ec4', targetId: 'ec5', label: 'ALLOCATE' },
            { id: 'ece5', sourceId: 'ec5', targetId: 'ec6', label: 'SHIPPED' }
          ]
        };

      case 'RAG Vector Knowledge Graph':
        return {
          selectedNodeId: 'rg6',
          nodes: [
            {
              id: 'rg1',
              type: 'Input Trigger',
              title: 'Document Ingest',
              subtitle: 'PDF / Markdown / HTML',
              x: 40,
              y: 100,
              accentColor: 'var(--accent)',
              status: 'ACTIVE'
            },
            {
              id: 'rg2',
              type: 'Angular Signal',
              title: 'Semantic Chunker',
              subtitle: '512-tok overlap=64',
              x: 40,
              y: 250,
              accentColor: 'var(--node-cyan)',
              status: 'ACTIVE'
            },
            {
              id: 'rg3',
              type: 'AI Agent',
              title: 'Embedding Encoder',
              subtitle: '1536-dim dense vectors',
              x: 315,
              y: 175,
              accentColor: 'var(--node-magenta)',
              status: 'STREAMING'
            },
            {
              id: 'rg4',
              type: 'Database Store',
              title: 'Qdrant Vector DB',
              subtitle: 'HNSW cosine index',
              x: 590,
              y: 175,
              accentColor: 'var(--node-emerald)',
              status: 'ACTIVE'
            },
            {
              id: 'rg5',
              type: 'Condition Branch',
              title: 'Hybrid Reranker',
              subtitle: 'BM25 + Cross-Encoder',
              x: 865,
              y: 100,
              accentColor: 'var(--node-amber)',
              status: 'ACTIVE'
            },
            {
              id: 'rg6',
              type: 'AI Agent',
              title: 'Grounded Synthesizer',
              subtitle: 'Citation-enforced LLM',
              x: 865,
              y: 255,
              accentColor: 'var(--node-indigo)',
              status: 'STREAMING'
            },
            {
              id: 'rg7',
              type: 'Output Sink',
              title: 'SSE Answer Stream',
              subtitle: 'Token-by-token UI sink',
              x: 1140,
              y: 175,
              accentColor: 'var(--accent-secondary)',
              status: 'ACTIVE'
            }
          ],
          edges: [
            { id: 'rge1', sourceId: 'rg1', targetId: 'rg3', label: 'parse' },
            { id: 'rge2', sourceId: 'rg2', targetId: 'rg3', label: 'chunks' },
            { id: 'rge3', sourceId: 'rg3', targetId: 'rg4', label: 'upsert' },
            { id: 'rge4', sourceId: 'rg4', targetId: 'rg5', label: 'top-20' },
            { id: 'rge5', sourceId: 'rg5', targetId: 'rg6', label: 'top-5' },
            { id: 'rge6', sourceId: 'rg6', targetId: 'rg7', label: 'stream' }
          ]
        };
    }
  }

  autoLayout(): void {
    const currentNodes = this.nodes();
    if (currentNodes.length === 0) return;

    this.audio.playToggle();

    const nodeMap = new Map(currentNodes.map((n) => [n.id, n]));
    const outgoing = new Map<string, string[]>();
    const incoming = new Map<string, string[]>();
    const inDeg = new Map<string, number>();

    for (const n of currentNodes) {
      outgoing.set(n.id, []);
      incoming.set(n.id, []);
      inDeg.set(n.id, 0);
    }

    for (const e of this.edges()) {
      if (nodeMap.has(e.sourceId) && nodeMap.has(e.targetId) && e.sourceId !== e.targetId) {
        outgoing.get(e.sourceId)!.push(e.targetId);
        incoming.get(e.targetId)!.push(e.sourceId);
        inDeg.set(e.targetId, (inDeg.get(e.targetId) ?? 0) + 1);
      }
    }

    // Assign horizontal tiers via Kahn's topological layering with cycle fallback
    const remaining = new Set(currentNodes.map((n) => n.id));
    const tiers: string[][] = [];
    const nodeTier = new Map<string, number>();

    while (remaining.size > 0) {
      let layer = [...remaining].filter((id) => (inDeg.get(id) ?? 0) === 0);

      if (layer.length === 0) {
        // Cycle breaker: pick node with lowest remaining in-degree, tie-break by x then y
        const sorted = [...remaining].sort((a, b) => {
          const degDiff = (inDeg.get(a) ?? 0) - (inDeg.get(b) ?? 0);
          if (degDiff !== 0) return degDiff;
          const na = nodeMap.get(a)!;
          const nb = nodeMap.get(b)!;
          return na.x - nb.x || na.y - nb.y;
        });
        layer = [sorted[0]];
      }

      const tierIndex = tiers.length;
      for (const id of layer) {
        remaining.delete(id);
        nodeTier.set(id, tierIndex);
      }
      for (const id of layer) {
        for (const nextId of outgoing.get(id) ?? []) {
          if (remaining.has(nextId)) {
            inDeg.set(nextId, Math.max(0, (inDeg.get(nextId) ?? 0) - 1));
          }
        }
      }
      tiers.push(layer);
    }

    // Order nodes inside each tier by average parent Y (barycenter) to minimize edge crossings
    const maxTierSize = Math.max(...tiers.map((t) => t.length), 1);
    const tierGapX = NODE_WIDTH + 86;
    const rowGapY = NODE_HEIGHT + 46;
    const startX = 44;
    const baseCenterY = 60 + ((maxTierSize - 1) * rowGapY) / 2;

    const positioned = new Map<string, { x: number; y: number }>();

    tiers.forEach((layer, tierIdx) => {
      const sortedLayer = [...layer].sort((a, b) => {
        const parentsA = (incoming.get(a) ?? []).filter((pid) => positioned.has(pid));
        const parentsB = (incoming.get(b) ?? []).filter((pid) => positioned.has(pid));
        const avgA =
          parentsA.length > 0
            ? parentsA.reduce((sum, pid) => sum + positioned.get(pid)!.y, 0) / parentsA.length
            : nodeMap.get(a)!.y;
        const avgB =
          parentsB.length > 0
            ? parentsB.reduce((sum, pid) => sum + positioned.get(pid)!.y, 0) / parentsB.length
            : nodeMap.get(b)!.y;
        return avgA - avgB;
      });

      const layerHeight = (sortedLayer.length - 1) * rowGapY;
      const layerStartY = Math.max(48, Math.round(baseCenterY - layerHeight / 2));
      const x = startX + tierIdx * tierGapX;

      sortedLayer.forEach((id, rowIdx) => {
        positioned.set(id, {
          x,
          y: layerStartY + rowIdx * rowGapY
        });
      });
    });

    this.nodes.update((list) =>
      list.map((n) => {
        const coords = positioned.get(n.id);
        return coords ? { ...n, x: coords.x, y: coords.y } : n;
      })
    );
    this.fitToView(false);
  }

  exportJson(): void {
    this.audio.playClick();
    const payload = {
      name: this.activePreset(),
      exportedAt: new Date().toISOString(),
      nodes: this.nodes(),
      edges: this.edges()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json'
    });
    this.triggerDownload(blob, 'diagram-workflow.json');
  }

  exportSvg(): void {
    this.audio.playClick();
    const nodeList = this.nodes();
    const edgeList = this.computedEdges();
    const pad = 48;

    const minX =
      nodeList.length > 0 ? Math.min(...nodeList.map((n) => n.x)) - pad : 0;
    const minY =
      nodeList.length > 0 ? Math.min(...nodeList.map((n) => n.y)) - pad : 0;
    const maxX =
      nodeList.length > 0
        ? Math.max(...nodeList.map((n) => n.x + NODE_WIDTH)) + pad
        : 800;
    const maxY =
      nodeList.length > 0
        ? Math.max(...nodeList.map((n) => n.y + NODE_HEIGHT)) + pad
        : 450;

    const width = Math.max(400, maxX - minX);
    const height = Math.max(300, maxY - minY);

    const bgPrimary = this.resolveCssVar('var(--bg-primary)', '#0a0104');
    const bgSecondary = this.resolveCssVar('var(--bg-secondary)', '#1a050c');
    const textPrimary = this.resolveCssVar('var(--text-primary)', '#ffffff');
    const textSecondary = this.resolveCssVar('var(--text-secondary)', '#d4b8c4');
    const textMuted = this.resolveCssVar('var(--text-muted)', '#9a7585');
    const accent = this.resolveCssVar('var(--accent)', '#F24E90');
    const borderColor = this.resolveCssVar('var(--glass-border)', 'rgba(255,255,255,0.12)');

    const edgesMarkup = edgeList
      .map((e) => {
        const labelMarkup = e.label
          ? `<rect x="${e.midX - 24}" y="${e.midY - 9}" width="48" height="18" rx="9" fill="${bgSecondary}" stroke="${borderColor}" stroke-width="1"/>` +
            `<text x="${e.midX}" y="${e.midY + 3.5}" text-anchor="middle" fill="${textSecondary}" font-family="monospace" font-size="9">${this.escapeXml(e.label)}</text>`
          : '';
        return `<path d="${e.path}" fill="none" stroke="${textMuted}" stroke-width="2" marker-end="url(#export-arrow)"/>${labelMarkup}`;
      })
      .join('\n    ');

    const nodesMarkup = nodeList
      .map((n) => {
        const nodeAccent = this.resolveCssVar(n.accentColor, accent);
        return `
    <g transform="translate(${n.x}, ${n.y})">
      <rect width="${NODE_WIDTH}" height="${NODE_HEIGHT}" rx="10" fill="${bgSecondary}" stroke="${borderColor}" stroke-width="1.2"/>
      <rect x="10" y="0" width="${NODE_WIDTH - 20}" height="3" rx="1.5" fill="${nodeAccent}"/>
      <text x="12" y="21" fill="${nodeAccent}" font-family="sans-serif" font-size="9.5" font-weight="700">${this.escapeXml(n.type.toUpperCase())}</text>
      <text x="${NODE_WIDTH - 12}" y="21" text-anchor="end" fill="${textSecondary}" font-family="monospace" font-size="8.5" font-weight="700">${this.escapeXml(n.status)}</text>
      <text x="12" y="45" fill="${textPrimary}" font-family="sans-serif" font-size="13" font-weight="700">${this.escapeXml(n.title)}</text>
      <text x="12" y="65" fill="${textSecondary}" font-family="monospace" font-size="10">${this.escapeXml(n.subtitle)}</text>
    </g>`;
      })
      .join('\n');

    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${minX} ${minY} ${width} ${height}">
  <defs>
    <marker id="export-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="${accent}"/>
    </marker>
  </defs>
  <rect x="${minX}" y="${minY}" width="${width}" height="${height}" fill="${bgPrimary}"/>
  <g>
    ${edgesMarkup}
  </g>
  <g>${nodesMarkup}
  </g>
</svg>`;

    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    this.triggerDownload(blob, 'diagram-workflow.svg');
  }

  toggleFullscreen(): void {
    this.audio.playToggle();
    this.isFullscreen.update((v) => !v);
    if (this.isBrowser) {
      requestAnimationFrame(() => {
        const el = this.canvasRef()?.nativeElement;
        if (el) this.syncCanvasMetrics(el);
        this.fitToView(false);
      });
    }
  }

  fitToView(playAudio = true): void {
    if (playAudio) this.audio.playToggle();
    const list = this.nodes();
    const el = this.canvasRef()?.nativeElement;
    if (el) this.syncCanvasMetrics(el);

    if (list.length === 0) {
      this.zoom.set(1);
      this.panX.set(0);
      this.panY.set(0);
      return;
    }

    const viewW = el?.clientWidth || this.canvasWidth();
    const viewH = el?.clientHeight || this.canvasHeight();
    const minX = Math.min(...list.map((n) => n.x));
    const minY = Math.min(...list.map((n) => n.y));
    const maxX = Math.max(...list.map((n) => n.x + NODE_WIDTH));
    const maxY = Math.max(...list.map((n) => n.y + NODE_HEIGHT));

    const contentW = Math.max(240, maxX - minX);
    const contentH = Math.max(140, maxY - minY);
    const pad = 44;

    const scale = Math.max(
      0.42,
      Math.min(1.02, Math.min((viewW - pad * 2) / contentW, (viewH - pad * 2) / contentH))
    );
    const nextZoom = Number(scale.toFixed(2));
    const cx = minX + contentW / 2;
    const cy = minY + contentH / 2;

    this.zoom.set(nextZoom);
    this.panX.set(Math.round(viewW / 2 - cx * nextZoom));
    this.panY.set(Math.round(viewH / 2 - cy * nextZoom));
  }

  onCanvasWheel(event: WheelEvent): void {
    event.preventDefault();
    const el = this.canvasRef()?.nativeElement;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;

    const oldZoom = this.zoom();
    const factor = event.deltaY < 0 ? 1.1 : 0.9;
    const nextZoom = Math.max(0.35, Math.min(2.0, Number((oldZoom * factor).toFixed(2))));
    if (nextZoom === oldZoom) return;

    const worldX = (pointerX - this.panX()) / oldZoom;
    const worldY = (pointerY - this.panY()) / oldZoom;

    this.zoom.set(nextZoom);
    this.panX.set(Math.round(pointerX - worldX * nextZoom));
    this.panY.set(Math.round(pointerY - worldY * nextZoom));
  }

  updateSelectedEdgeLabel(label: string): void {
    const id = this.selectedEdgeId();
    if (!id) return;
    this.edges.update((list) =>
      list.map((e) => (e.id === id ? { ...e, label: label.trim() || undefined } : e))
    );
  }

  duplicateSelectedNode(): void {
    const src = this.selectedNode();
    if (!src) return;
    this.audio.playClick();
    this.nodeCounter += 1;
    const clone: DiagramNode = {
      ...src,
      id: `node-${this.nodeCounter}`,
      title: `${src.title} Copy`,
      x: src.x + 36,
      y: src.y + 36
    };
    this.nodes.update((list) => [...list, clone]);
    this.selectedNodeId.set(clone.id);
    this.selectedEdgeId.set(null);
  }

  onMinimapClick(event: MouseEvent): void {
    event.stopPropagation();
    const svgEl = event.currentTarget as SVGSVGElement;
    const rect = svgEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const mm = this.minimapData();
    const relX = (event.clientX - rect.left) / rect.width;
    const relY = (event.clientY - rect.top) / rect.height;

    const worldX = mm.minX + relX * mm.width;
    const worldY = mm.minY + relY * mm.height;

    const canvasEl = this.canvasRef()?.nativeElement;
    const viewW = canvasEl?.clientWidth || 820;
    const viewH = canvasEl?.clientHeight || 500;
    const scale = this.zoom();

    this.panX.set(Math.round(viewW / 2 - worldX * scale));
    this.panY.set(Math.round(viewH / 2 - worldY * scale));
  }

  private resolveCssVar(value: string, fallback: string): string {
    if (!value.startsWith('var(')) return value;
    const match = value.match(/^var\((--[^,)]+)/);
    if (!match) return fallback;
    const varName = match[1];
    const bodyStyle = getComputedStyle(document.body).getPropertyValue(varName).trim();
    if (bodyStyle) return bodyStyle;
    const hostFallback: Record<string, string> = {
      '--node-cyan': '#00f0ff',
      '--node-emerald': '#10b981',
      '--node-indigo': '#6366f1',
      '--node-amber': '#f59e0b',
      '--node-magenta': '#ec4899'
    };
    return hostFallback[varName] ?? fallback;
  }

  private escapeXml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  private triggerDownload(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  addNodeFromPalette(item: NodePaletteItem): void {
    this.audio.playClick();
    this.nodeCounter += 1;
    const count = this.nodes().length;
    const offset = (count % 5) * 28;
    const newNode: DiagramNode = {
      id: `node-${this.nodeCounter}`,
      type: item.type,
      title: item.defaultTitle,
      subtitle: item.defaultSubtitle,
      x: Math.round((140 + offset - this.panX()) / this.zoom()),
      y: Math.round((110 + offset - this.panY()) / this.zoom()),
      accentColor: item.accentColor,
      status: 'ACTIVE'
    };

    this.nodes.update((list) => [...list, newNode]);
    this.selectedNodeId.set(newNode.id);
    this.selectedEdgeId.set(null);
    this.connectTargetId.set('');
  }

  selectNode(nodeId: string, event?: Event): void {
    event?.stopPropagation();
    this.selectedNodeId.set(nodeId);
    this.selectedEdgeId.set(null);
    this.connectTargetId.set('');
  }

  selectEdge(edgeId: string, event: Event): void {
    event.stopPropagation();
    this.audio.playClick();
    this.selectedEdgeId.set(edgeId);
    this.selectedNodeId.set(null);
  }

  onCanvasPointerDown(event: PointerEvent): void {
    const target = event.target as HTMLElement | null;
    if (
      target?.closest('.diagram-node') ||
      target?.closest('.edge-hit') ||
      target?.closest('.canvas-minimap') ||
      target?.closest('.canvas-controls')
    ) {
      return;
    }

    this.selectedNodeId.set(null);
    this.selectedEdgeId.set(null);
    this.pendingSourceId.set(null);

    this.isPanning = true;
    this.panStartPointerX = event.clientX;
    this.panStartPointerY = event.clientY;
    this.panStartOffsetX = this.panX();
    this.panStartOffsetY = this.panY();
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  onNodePointerDown(node: DiagramNode, event: PointerEvent): void {
    const target = event.target as HTMLElement | null;
    if (target?.closest('.port')) {
      return;
    }
    event.stopPropagation();
    this.selectNode(node.id);

    this.draggingNodeId = node.id;
    this.dragStartPointerX = event.clientX;
    this.dragStartPointerY = event.clientY;
    this.dragStartNodeX = node.x;
    this.dragStartNodeY = node.y;
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
  }

  onCanvasPointerMove(event: PointerEvent): void {
    if (this.draggingNodeId) {
      const scale = this.zoom();
      const dx = (event.clientX - this.dragStartPointerX) / scale;
      const dy = (event.clientY - this.dragStartPointerY) / scale;
      const targetId = this.draggingNodeId;
      const nextX = Math.round(this.dragStartNodeX + dx);
      const nextY = Math.round(this.dragStartNodeY + dy);

      this.nodes.update((list) =>
        list.map((n) => (n.id === targetId ? { ...n, x: nextX, y: nextY } : n))
      );
      return;
    }

    if (this.isPanning) {
      const dx = event.clientX - this.panStartPointerX;
      const dy = event.clientY - this.panStartPointerY;
      this.panX.set(this.panStartOffsetX + dx);
      this.panY.set(this.panStartOffsetY + dy);
    }
  }

  onCanvasPointerUp(event: PointerEvent): void {
    if (this.draggingNodeId) {
      this.draggingNodeId = null;
    }
    if (this.isPanning) {
      this.isPanning = false;
    }
    const el = event.currentTarget as HTMLElement | null;
    if (el && el.hasPointerCapture(event.pointerId)) {
      el.releasePointerCapture(event.pointerId);
    }
  }

  onOutputPortClick(nodeId: string, event: Event): void {
    event.stopPropagation();
    this.audio.playClick();
    if (this.pendingSourceId() === nodeId) {
      this.pendingSourceId.set(null);
      return;
    }
    this.pendingSourceId.set(nodeId);
  }

  onInputPortClick(targetId: string, event: Event): void {
    event.stopPropagation();
    const sourceId = this.pendingSourceId();
    if (!sourceId || sourceId === targetId) {
      this.pendingSourceId.set(null);
      return;
    }
    this.createEdge(sourceId, targetId);
    this.pendingSourceId.set(null);
  }

  createEdge(sourceId: string, targetId: string): void {
    if (!sourceId || !targetId || sourceId === targetId) return;
    const exists = this.edges().some(
      (e) => e.sourceId === sourceId && e.targetId === targetId
    );
    if (exists) return;

    this.audio.playToggle();
    const edgeId = `edge-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    this.edges.update((list) => [...list, { id: edgeId, sourceId, targetId }]);
  }

  addConnectionFromInspector(): void {
    const srcId = this.selectedNodeId();
    const tgtId = this.connectTargetId();
    if (!srcId || !tgtId) return;
    this.createEdge(srcId, tgtId);
    this.connectTargetId.set('');
  }

  removeEdge(edgeId: string): void {
    this.audio.playClick();
    this.edges.update((list) => list.filter((e) => e.id !== edgeId));
    if (this.selectedEdgeId() === edgeId) {
      this.selectedEdgeId.set(null);
    }
  }

  updateSelectedNode<K extends keyof DiagramNode>(field: K, value: DiagramNode[K]): void {
    const id = this.selectedNodeId();
    if (!id) return;
    this.nodes.update((list) =>
      list.map((n) => (n.id === id ? { ...n, [field]: value } : n))
    );
  }

  deleteSelectedNode(): void {
    const id = this.selectedNodeId();
    if (!id) return;
    this.audio.playClick();
    this.nodes.update((list) => list.filter((n) => n.id !== id));
    this.edges.update((list) => list.filter((e) => e.sourceId !== id && e.targetId !== id));
    this.selectedNodeId.set(null);
    if (this.pendingSourceId() === id) {
      this.pendingSourceId.set(null);
    }
  }

  zoomIn(): void {
    this.audio.playClick();
    this.zoom.update((z) => Math.min(1.8, Number((z + 0.15).toFixed(2))));
  }

  zoomOut(): void {
    this.audio.playClick();
    this.zoom.update((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))));
  }

  resetViewport(playAudio = true): void {
    this.fitToView(playAudio);
  }

  clearCanvas(): void {
    this.audio.playClick();
    this.nodes.set([]);
    this.edges.set([]);
    this.selectedNodeId.set(null);
    this.selectedEdgeId.set(null);
    this.pendingSourceId.set(null);
  }
}
