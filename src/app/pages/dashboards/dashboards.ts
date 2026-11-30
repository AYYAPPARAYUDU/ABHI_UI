import { Component, HostListener, OnDestroy, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AnalyticsService, DashboardArchetype, SankeyFlowLink } from '../../core/services/analytics';
import { AudioService } from '../../core/services/audio';
import { ThemeService } from '../../core/services/theme';

export interface LiveStreamEvent {
  id: string;
  timestamp: string;
  type: 'VOICE' | 'ORDER' | 'INTENT';
  channel: string;
  summary: string;
  metric: string;
  status: 'resolved' | 'active' | 'queued';
}

export interface ClusterScalerPool {
  id: string;
  name: string;
  activePods: number;
  maxPods: number;
  cpuPct: number;
  memPct: number;
  state: 'SCALING UP' | 'STEADY' | 'COOLING';
}

export interface CardMetaInfo {
  title: string;
  subtitle: string;
  badge: string;
}

const CARD_META_MAP: Record<string, CardMetaInfo> = {
  'call-volume': {
    title: 'Call volume trend',
    subtitle: 'Recorded human-agent calls per day vs. AI-resolved volume',
    badge: 'VOICE AI // TIME SERIES'
  },
  pipeline: {
    title: 'Ingestion pipeline',
    subtitle: 'From CPaaS storage to speech-to-text transcription',
    badge: 'VOICE AI // PIPELINE'
  },
  heatmap: {
    title: 'When customers call',
    subtitle: 'Call density by weekday and hour (Peak: Monday 11:00–12:00)',
    badge: 'VOICE AI // 2D HEATMAP'
  },
  queues: {
    title: 'Calls by queue',
    subtitle: 'Queue distribution across 23.9k total routed calls',
    badge: 'VOICE AI // DONUT'
  },
  languages: {
    title: 'Languages spoken',
    subtitle: 'Detected caller primary language across regions',
    badge: 'VOICE AI // DISTRIBUTION'
  },
  'top-agents': {
    title: 'Top human agents',
    subtitle: 'Calls handled & first-contact resolution (FCR) rates',
    badge: 'VOICE AI // LEADERBOARD'
  },
  funnel: {
    title: 'Intelligence funnel',
    subtitle: 'How much of the call corpus becomes usable knowledge',
    badge: 'INTELLIGENCE // FUNNEL'
  },
  sentiment: {
    title: 'Customer sentiment',
    subtitle: 'Share of calls by end-of-call sentiment trajectory',
    badge: 'INTELLIGENCE // STREAMGRAPH'
  },
  'talk-time': {
    title: 'Talk-time balance',
    subtitle: 'Speaker ratio during a typical customer call',
    badge: 'INTELLIGENCE // GAUGE'
  },
  entities: {
    title: 'Entities extracted',
    subtitle: 'Billing & account facts detected by NLP pipeline',
    badge: 'INTELLIGENCE // NLP'
  },
  intents: {
    title: 'Intent priority matrix',
    subtitle: 'Bubble size = call volume. Top-right quadrant is where VoiceBot starts.',
    badge: 'INTENT // QUADRANT'
  },
  'example-intents': {
    title: 'Example intents',
    subtitle: 'High volume • High automation fit candidates',
    badge: 'INTENT // RANKED'
  },
  treemap: {
    title: 'Intent categories (Treemap Voronoi Mosaic)',
    subtitle: 'Share of call volume by semantic category',
    badge: 'INTENT // TREEMAP'
  },
  'semantic-clusters': {
    title: 'Semantic clusters',
    subtitle: 'Similar queries grouped by meaning (2D embedding projection)',
    badge: 'INTENT // EMBEDDINGS'
  },
  sankey: {
    title: 'From queue to intent',
    subtitle: 'Curved flow ribbons connecting Queues → Categories → Intents',
    badge: 'INTENT // SANKEY FLOW'
  },
  'devops-cpu': {
    title: 'CPU & Memory Telemetry',
    subtitle: 'Kubernetes cluster compute & heap utilization (%)',
    badge: 'DEVOPS // COMPUTE'
  },
  'devops-uptime': {
    title: 'Service Mesh Uptime',
    subtitle: 'Envoy / Istio SLA status (99.98% availability)',
    badge: 'DEVOPS // SLA'
  },
  'devops-latency': {
    title: 'API Latency Distribution',
    subtitle: 'p50: 34ms • p95: 112ms • p99: 182ms',
    badge: 'DEVOPS // HISTOGRAM'
  },
  'devops-regions': {
    title: 'Region Traffic Heatmap',
    subtitle: 'Edge RPS density across global availability zones',
    badge: 'DEVOPS // EDGE RPS'
  },
  'live-stream-feed': {
    title: 'Live Order & Call Stream Feed',
    subtitle: 'Real-time incoming Voice AI sessions, intents & order events',
    badge: 'VOICE AI // LIVE STREAM'
  },
  'devops-autoscaler': {
    title: 'Real-Time Cluster Auto-Scaler',
    subtitle: 'Live Kubernetes HPA pod allocation & CPU/Memory pressure',
    badge: 'DEVOPS // HPA AUTOSCALER'
  },
  'agent-swarm-radar': {
    title: 'ABHI Multi-Agent Capability Radar',
    subtitle: '6-axis benchmark comparing ABHI Quantum Core vs. standard swarm baseline',
    badge: 'ABHI // RADAR SPIDER'
  },
  'quantum-throughput': {
    title: 'Neural & Swarm Throughput Graph',
    subtitle: 'Hourly execution throughput across Qwen-2.5, DeepSeek-R1 & MCP Workers',
    badge: 'ABHI // THROUGHPUT'
  }
};

const INITIAL_STREAM_EVENTS: LiveStreamEvent[] = [
  { id: 'evt-1', timestamp: '15:16:34', type: 'VOICE', channel: 'Billing-IN', summary: 'Invoice #88412 resolved by VoiceBot', metric: '112ms', status: 'resolved' },
  { id: 'evt-2', timestamp: '15:16:32', type: 'ORDER', channel: 'Checkout-API', summary: 'Order #ORD-99210 confirmed', metric: '48ms', status: 'resolved' },
  { id: 'evt-3', timestamp: '15:16:30', type: 'INTENT', channel: 'Support-EN', summary: 'Auto-pay mandate update', metric: '96% conf', status: 'active' },
  { id: 'evt-4', timestamp: '15:16:28', type: 'VOICE', channel: 'Plans-HI', summary: 'Roaming pack inquiry routed', metric: '134ms', status: 'active' },
  { id: 'evt-5', timestamp: '15:16:26', type: 'ORDER', channel: 'Renewal-GW', summary: 'Annual plan upgrade queued', metric: '62ms', status: 'queued' }
];

const STREAM_SAMPLE_POOL: Omit<LiveStreamEvent, 'id' | 'timestamp'>[] = [
  { type: 'VOICE', channel: 'Billing-IN', summary: 'Outstanding balance cleared via UPI', metric: '108ms', status: 'resolved' },
  { type: 'ORDER', channel: 'Checkout-API', summary: 'Enterprise seat add-on provisioned', metric: '54ms', status: 'resolved' },
  { type: 'INTENT', channel: 'Tech-EN', summary: 'SIM eKYC verification intent matched', metric: '94% conf', status: 'active' },
  { type: 'VOICE', channel: 'Support-TE', summary: 'Call transferred with full transcript', metric: '142ms', status: 'active' },
  { type: 'ORDER', channel: 'Upgrade-GW', summary: 'Fiber 1Gbps order dispatched', metric: '46ms', status: 'resolved' },
  { type: 'INTENT', channel: 'Retention-IN', summary: 'Loyalty credit eligibility checked', metric: '91% conf', status: 'queued' }
];

const INITIAL_SCALER_POOLS: ClusterScalerPool[] = [
  { id: 'asr', name: 'asr-inference-pool', activePods: 18, maxPods: 24, cpuPct: 74, memPct: 68, state: 'SCALING UP' },
  { id: 'llm', name: 'llm-router-pods', activePods: 14, maxPods: 20, cpuPct: 62, memPct: 71, state: 'STEADY' },
  { id: 'ord', name: 'order-ingest-workers', activePods: 10, maxPods: 16, cpuPct: 58, memPct: 52, state: 'STEADY' },
  { id: 'mesh', name: 'envoy-edge-mesh', activePods: 8, maxPods: 12, cpuPct: 41, memPct: 45, state: 'COOLING' }
];

@Component({
  selector: 'app-dashboards',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboards.html',
  styleUrl: './dashboards.scss'
})
export class Dashboards implements OnInit, OnDestroy {
  analytics = inject(AnalyticsService);
  audio = inject(AudioService);
  theme = inject(ThemeService);
  private platformId = inject(PLATFORM_ID);

  // Advanced / Normal Mode Toggle (Advanced is default)
  viewMode = signal<'advanced' | 'normal'>('advanced');

  // Real-Time Streaming Telemetry State
  isStreaming = signal<boolean>(true);
  activeVoiceCalls = signal<number>(342);
  requestsPerSec = signal<number>(1840);
  p99LatencyMs = signal<number>(148);
  orderThroughput = signal<number>(64);
  liveStreamEvents = signal<LiveStreamEvent[]>(INITIAL_STREAM_EVENTS);
  clusterScalerPools = signal<ClusterScalerPool[]>(INITIAL_SCALER_POOLS);

  private streamTimer: ReturnType<typeof setInterval> | null = null;
  private eventSeq = 10;

  // Viewport Preview Modes
  viewportMode = signal<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Big-Screen Popup State
  expandedCardId = signal<string | null>(null);

  // Heatmap Cells Cache
  readonly heatmapCells = computed(() => this.analytics.generateHeatmap());
  readonly regionHeatmapCells = computed(() => this.analytics.generateRegionHeatmap());

  // Active hover tooltip data
  hoverTooltip = signal<{ title: string; val: string; x: number; y: number } | null>(null);

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.expandedCardId()) {
      this.closeBigScreen();
    }
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.streamTimer = setInterval(() => this.tickTelemetry(), 1800);
    }
  }

  ngOnDestroy(): void {
    if (this.streamTimer !== null) {
      clearInterval(this.streamTimer);
      this.streamTimer = null;
    }
  }

  setViewMode(mode: 'advanced' | 'normal'): void {
    this.audio.playToggle();
    this.viewMode.set(mode);
  }

  toggleStreaming(): void {
    this.audio.playToggle();
    this.isStreaming.update(v => !v);
  }

  private tickTelemetry(): void {
    if (!this.isStreaming()) return;

    const deltaCalls = Math.floor(Math.random() * 15) - 7;
    this.activeVoiceCalls.update(v => Math.max(240, Math.min(480, v + deltaCalls)));

    const deltaRps = Math.floor(Math.random() * 120) - 55;
    this.requestsPerSec.update(v => Math.max(1200, Math.min(2650, v + deltaRps)));

    const deltaLat = Math.floor(Math.random() * 19) - 9;
    this.p99LatencyMs.update(v => Math.max(95, Math.min(240, v + deltaLat)));

    const deltaOrd = Math.floor(Math.random() * 9) - 4;
    this.orderThroughput.update(v => Math.max(38, Math.min(98, v + deltaOrd)));

    const sample = STREAM_SAMPLE_POOL[this.eventSeq % STREAM_SAMPLE_POOL.length];
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    const nextEvent: LiveStreamEvent = {
      id: `evt-${++this.eventSeq}`,
      timestamp: `${hh}:${mm}:${ss}`,
      ...sample
    };
    this.liveStreamEvents.update(list => [nextEvent, ...list.slice(0, 4)]);

    this.clusterScalerPools.update(pools =>
      pools.map(pool => {
        const cpuDelta = Math.floor(Math.random() * 11) - 5;
        const cpuPct = Math.max(24, Math.min(94, pool.cpuPct + cpuDelta));
        const memPct = Math.max(28, Math.min(90, pool.memPct + Math.floor(Math.random() * 7) - 3));
        const targetPods = Math.max(2, Math.min(pool.maxPods, Math.round((cpuPct / 100) * pool.maxPods)));
        const state: ClusterScalerPool['state'] =
          cpuPct >= 72 ? 'SCALING UP' : cpuPct <= 44 ? 'COOLING' : 'STEADY';
        return { ...pool, activePods: targetPods, cpuPct, memPct, state };
      })
    );
  }

  setArchetype(arch: DashboardArchetype): void {
    this.audio.playToggle();
    this.analytics.activeArchetype.set(arch);
  }

  setTimeRange(range: 'today' | '7d' | '30d' | 'quarter'): void {
    this.audio.playClick();
    this.analytics.timeRange.set(range);
  }

  setViewport(mode: 'desktop' | 'tablet' | 'mobile'): void {
    this.audio.playToggle();
    this.viewportMode.set(mode);
  }

  openBigScreen(cardId: string): void {
    this.audio.playClick();
    this.hoverTooltip.set(null);
    this.expandedCardId.set(cardId);
  }

  closeBigScreen(): void {
    this.audio.playToggle();
    this.hoverTooltip.set(null);
    this.expandedCardId.set(null);
  }

  getCardMeta(cardId: string): CardMetaInfo {
    return (
      CARD_META_MAP[cardId] ?? {
        title: cardId,
        subtitle: 'Analytics Telemetry View',
        badge: 'ABHI TELEMETRY'
      }
    );
  }

  getSplineCoords(type: 'recorded' | 'resolved'): { x: number; y: number; val: number; date: string }[] {
    const pts = this.analytics.callVolumePoints();
    if (!pts.length) return [];

    const width = 640;
    const height = 180;
    const paddingX = 30;
    const paddingY = 20;
    const maxVal = 1000;
    const stepX = pts.length > 1 ? (width - paddingX * 2) / (pts.length - 1) : 0;

    return pts.map((p, idx) => {
      const val = type === 'recorded' ? p.recorded : p.resolved;
      const x = paddingX + idx * stepX;
      const y = height - paddingY - (val / maxVal) * (height - paddingY * 2);
      return { x, y, val, date: p.date };
    });
  }

  getSplinePath(type: 'recorded' | 'resolved'): string {
    const coords = this.getSplineCoords(type);
    if (!coords.length) return '';

    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const cpx1 = curr.x + (next.x - curr.x) / 2;
      const cpx2 = curr.x + (next.x - curr.x) / 2;
      d += ` C ${cpx1} ${curr.y}, ${cpx2} ${next.y}, ${next.x} ${next.y}`;
    }
    return d;
  }

  getSplineAreaPath(): string {
    const strokeD = this.getSplinePath('recorded');
    if (!strokeD) return '';
    const width = 640;
    const height = 180;
    const paddingX = 30;
    return `${strokeD} L ${width - paddingX} ${height} L ${paddingX} ${height} Z`;
  }

  getDevOpsCoords(field: 'cpu' | 'memory'): { x: number; y: number; val: number; time: string }[] {
    const pts = this.analytics.devopsTelemetryPoints();
    if (!pts.length) return [];

    const width = 640;
    const height = 180;
    const paddingX = 28;
    const paddingY = 18;
    const stepX = pts.length > 1 ? (width - paddingX * 2) / (pts.length - 1) : 0;

    return pts.map((p, idx) => {
      const val = field === 'cpu' ? p.cpu : p.memory;
      const x = paddingX + idx * stepX;
      const y = height - paddingY - (val / 100) * (height - paddingY * 2);
      return { x, y, val, time: p.time };
    });
  }

  getDevOpsSplinePath(field: 'cpu' | 'memory'): string {
    const coords = this.getDevOpsCoords(field);
    if (!coords.length) return '';

    let d = `M ${coords[0].x} ${coords[0].y}`;
    for (let i = 0; i < coords.length - 1; i++) {
      const curr = coords[i];
      const next = coords[i + 1];
      const cpx1 = curr.x + (next.x - curr.x) / 2;
      const cpx2 = curr.x + (next.x - curr.x) / 2;
      d += ` C ${cpx1} ${curr.y}, ${cpx2} ${next.y}, ${next.x} ${next.y}`;
    }
    return d;
  }

  getDevOpsAreaPath(): string {
    const strokeD = this.getDevOpsSplinePath('cpu');
    if (!strokeD) return '';
    return `${strokeD} L 612 180 L 28 180 Z`;
  }

  getSankeyRibbonPath(link: SankeyFlowLink): string {
    const x1 = link.stage === 'q2c' ? 118 : 336;
    const x2 = link.stage === 'q2c' ? 304 : 522;
    const cx1 = x1 + (x2 - x1) * 0.45;
    const cx2 = x1 + (x2 - x1) * 0.55;
    return `M ${x1} ${link.sourceY} C ${cx1} ${link.sourceY}, ${cx2} ${link.targetY}, ${x2} ${link.targetY}`;
  }

  getDonutOffset(sliceIdx: number): { strokeDasharray: string; strokeDashoffset: number } {
    const totalCircumference = 2 * Math.PI * 45;
    const slices = this.analytics.queueDonutSlices();
    const current = slices[sliceIdx];

    const sliceLength = (current.percentage / 100) * totalCircumference;
    const dashArray = `${sliceLength} ${totalCircumference - sliceLength}`;

    let cumulativePct = 0;
    for (let i = 0; i < sliceIdx; i++) {
      cumulativePct += slices[i].percentage;
    }
    const offset = -(cumulativePct / 100) * totalCircumference;

    return {
      strokeDasharray: dashArray,
      strokeDashoffset: offset
    };
  }

  getUptimeDonutOffset(sliceIdx: number): { strokeDasharray: string; strokeDashoffset: number } {
    const totalCircumference = 2 * Math.PI * 45;
    const slices = this.analytics.devopsUptimeSlices();
    const current = slices[sliceIdx];
    const sliceLength = Math.max(1.5, (current.percentage / 100) * totalCircumference);
    const dashArray = `${sliceLength} ${totalCircumference - sliceLength}`;

    let cumulativePct = 0;
    for (let i = 0; i < sliceIdx; i++) {
      cumulativePct += slices[i].percentage;
    }
    const offset = -(cumulativePct / 100) * totalCircumference;

    return { strokeDasharray: dashArray, strokeDashoffset: offset };
  }

  onPointHover(e: MouseEvent, title: string, val: string): void {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.hoverTooltip.set({
      title,
      val,
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
  }

  onPointLeave(): void {
    this.hoverTooltip.set(null);
  }

  exportCardJson(cardId: string): void {
    this.audio.playSuccess();
    const data = this.getCardDataset(cardId);
    const str = JSON.stringify(
      {
        cardId,
        archetype: this.analytics.activeArchetype(),
        timeRange: this.analytics.timeRange(),
        exportedAt: new Date().toISOString(),
        data
      },
      null,
      2
    );
    const blob = new Blob([str], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `abhi-ui-${cardId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  private getCardDataset(cardId: string): unknown {
    switch (cardId) {
      case 'call-volume':
        return this.analytics.callVolumePoints();
      case 'pipeline':
        return this.analytics.pipelineStages();
      case 'heatmap':
        return this.heatmapCells();
      case 'queues':
        return this.analytics.queueDonutSlices();
      case 'languages':
        return this.analytics.languageBars();
      case 'top-agents':
        return [
          { rank: 1, name: 'Priya Sharma', fcr: 92.4, avgHandleTime: '5m 10s', rating: 4.9, volume: 3500 },
          { rank: 2, name: 'Rahul Verma', fcr: 87.5, avgHandleTime: '5m 45s', rating: 4.8, volume: 3300 },
          { rank: 3, name: 'Anitha Reddy', fcr: 90.1, avgHandleTime: '5m 02s', rating: 4.9, volume: 3100 }
        ];
      case 'funnel':
        return this.analytics.intelligenceFunnel();
      case 'sentiment':
        return {
          dates: ['29 Oct', '03 Nov', '08 Nov', '13 Nov', '18 Nov', '23 Nov', '27 Nov'],
          series: ['Positive', 'Neutral', 'Negative']
        };
      case 'talk-time':
        return [
          { speaker: 'Agent', percentage: 46 },
          { speaker: 'Customer', percentage: 32 },
          { speaker: 'Silence', percentage: 22 }
        ];
      case 'entities':
        return [
          { entity: 'Account no', count: 13400, percentage: 95 },
          { entity: 'Amount', count: 11600, percentage: 82 },
          { entity: 'Date', count: 10500, percentage: 74 },
          { entity: 'Invoice ID', count: 5400, percentage: 38 },
          { entity: 'Payment ref', count: 4400, percentage: 31 }
        ];
      case 'intents':
        return this.analytics.intentBubbles();
      case 'example-intents':
        return [
          { rank: 1, intent: 'Outstanding bill enquiry', calls: 3600, sharePct: 15.2, automationFit: 94 },
          { rank: 2, intent: 'Payment status', calls: 2900, sharePct: 12.1, automationFit: 91 },
          { rank: 3, intent: 'Bill amount explanation', calls: 2600, sharePct: 10.8, automationFit: 78 },
          { rank: 4, intent: 'Previous invoice request', calls: 2300, sharePct: 9.4, automationFit: 96 }
        ];
      case 'treemap':
        return [
          { category: 'Billing', percentage: 48, topics: 'Outstanding bills, invoice PDF' },
          { category: 'Payments', percentage: 24, topics: 'Payment status, Auto-pay' },
          { category: 'Plans', percentage: 14, topics: 'Data balance, Packs' },
          { category: 'Account', percentage: 8 },
          { category: 'Tech', percentage: 6 }
        ];
      case 'semantic-clusters':
        return this.analytics.semanticClusters();
      case 'sankey':
        return this.analytics.sankeyFlowLinks();
      case 'devops-cpu':
        return this.analytics.devopsTelemetryPoints();
      case 'devops-uptime':
        return this.analytics.devopsUptimeSlices();
      case 'devops-latency':
        return this.analytics.devopsLatencyBuckets();
      case 'devops-regions':
        return this.regionHeatmapCells();
      case 'live-stream-feed':
        return this.liveStreamEvents();
      case 'devops-autoscaler':
        return this.clusterScalerPools();
      case 'agent-swarm-radar':
        return this.swarmRadarAxes();
      case 'quantum-throughput':
        return this.quantumThroughputBars();
      default:
        return {};
    }
  }

  readonly swarmRadarAxes = signal<
    { label: string; abhiScore: number; baseScore: number; x: number; y: number; bx: number; by: number; lx: number; ly: number }[]
  >(
    [
      { label: 'Reasoning', abhiScore: 96, baseScore: 72 },
      { label: 'Browser CDP', abhiScore: 92, baseScore: 68 },
      { label: 'Vector RAG', abhiScore: 94, baseScore: 76 },
      { label: 'Win32 OS', abhiScore: 90, baseScore: 54 },
      { label: 'Security', abhiScore: 98, baseScore: 79 },
      { label: 'Latency', abhiScore: 93, baseScore: 71 }
    ].map((item, idx, arr) => {
      const angle = (Math.PI * 2 * idx) / arr.length - Math.PI / 2;
      const cx = 130;
      const cy = 115;
      const rMax = 76;
      const ra = (item.abhiScore / 100) * rMax;
      const rb = (item.baseScore / 100) * rMax;
      return {
        ...item,
        x: +(cx + Math.cos(angle) * ra).toFixed(1),
        y: +(cy + Math.sin(angle) * ra).toFixed(1),
        bx: +(cx + Math.cos(angle) * rb).toFixed(1),
        by: +(cy + Math.sin(angle) * rb).toFixed(1),
        lx: +(cx + Math.cos(angle) * (rMax + 20)).toFixed(1),
        ly: +(cy + Math.sin(angle) * (rMax + 16)).toFixed(1)
      };
    })
  );

  readonly swarmRadarAbhiPolygon = computed(() =>
    this.swarmRadarAxes()
      .map((a) => `${a.x},${a.y}`)
      .join(' ')
  );

  readonly swarmRadarBasePolygon = computed(() =>
    this.swarmRadarAxes()
      .map((a) => `${a.bx},${a.by}`)
      .join(' ')
  );

  readonly quantumThroughputBars = signal([
    { slot: '00h', qwen: 42, deepseek: 28, mcp: 35 },
    { slot: '04h', qwen: 38, deepseek: 24, mcp: 30 },
    { slot: '08h', qwen: 68, deepseek: 52, mcp: 61 },
    { slot: '12h', qwen: 88, deepseek: 74, mcp: 82 },
    { slot: '16h', qwen: 94, deepseek: 81, mcp: 89 },
    { slot: '20h', qwen: 76, deepseek: 64, mcp: 71 }
  ]);
}
