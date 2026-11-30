import { Injectable, signal, computed } from '@angular/core';

export interface SplinePoint {
  x: number;
  y: number;
  label: string;
}

export interface MetricItem {
  id: string;
  label: string;
  value: number;
  max: number;
  formatted: string;
  percentage: number;
  color?: string;
}

export interface HeatmapCell {
  day: string;
  hour: number;
  intensity: number; // 0 to 1
  value: number;
}

export interface DonutSlice {
  label: string;
  value: number;
  percentage: number;
  color: string;
}

export interface FunnelTier {
  stage: string;
  label: string;
  count: string;
  percentage: number;
  color: string;
}

export interface ScatterPoint {
  id: string;
  x: number; // e.g. Call Volume
  y: number; // e.g. Automation feasibility %
  size: number;
  label: string;
  category: string;
  color: string;
}

export interface SankeyNode {
  name: string;
  category: string;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
  color: string;
}

export interface TreemapNode {
  name: string;
  value: number;
  share: string;
  color: string;
  children?: { name: string; value: number }[];
}

export interface ClusterPoint {
  x: number;
  y: number;
  cluster: string;
  label: string;
  color: string;
}

export interface DevOpsMetricPoint {
  time: string;
  cpu: number;
  memory: number;
  network: number;
}

export interface LatencyBucket {
  id: string;
  bucket: string;
  count: number;
  pct: number;
  color: string;
}

export interface RegionHeatmapCell {
  region: string;
  slot: string;
  intensity: number;
  rps: number;
}

export interface SankeyFlowLink {
  id: string;
  sourceLabel: string;
  targetLabel: string;
  sourceY: number;
  targetY: number;
  thickness: number;
  volume: string;
  color: string;
  stage: 'q2c' | 'c2i';
}

export type DashboardArchetype = 'voice-ai' | 'intelligence' | 'intent-matrix' | 'devops-cloud';

@Injectable({
  providedIn: 'root'
})
export class AnalyticsService {
  // Active Dashboard
  readonly activeArchetype = signal<DashboardArchetype>('voice-ai');
  readonly timeRange = signal<'today' | '7d' | '30d' | 'quarter'>('30d');

  // Currently Selected Graph for Live Editing
  readonly selectedGraphId = signal<string | null>(null);

  // Graph Customization Knobs (Mutated in Real Time by Editor)
  readonly editorColor = signal<string>('#d4af37');
  readonly editorFillOpacity = signal<number>(0.25);
  readonly editorStrokeWidth = signal<number>(2.5);
  readonly editorCurvature = signal<'smooth' | 'linear'>('smooth');
  readonly editorShowPoints = signal<boolean>(true);
  readonly editorShowGrid = signal<boolean>(true);
  readonly editorTitle = signal<string>('');
  readonly customTitles = signal<Record<string, string>>({});

  readonly colorPalettes: { name: string; hex: string }[] = [
    { name: 'Cyber Pink', hex: '#f72585' },
    { name: 'Imperial Gold', hex: '#d4af37' },
    { name: 'Neon Cyan', hex: '#00f5d4' },
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Sky Blue', hex: '#38bdf8' },
    { name: 'Electric Violet', hex: '#7928ca' }
  ];

  // 1. Call Volume Trend Data (Spline Chart)
  readonly callVolumePoints = signal<{ date: string; recorded: number; resolved: number }[]>([
    { date: '29 Oct', recorded: 880, resolved: 720 },
    { date: '01 Nov', recorded: 520, resolved: 460 },
    { date: '04 Nov', recorded: 690, resolved: 620 },
    { date: '07 Nov', recorded: 820, resolved: 760 },
    { date: '10 Nov', recorded: 480, resolved: 410 },
    { date: '13 Nov', recorded: 920, resolved: 850 },
    { date: '16 Nov', recorded: 860, resolved: 780 },
    { date: '19 Nov', recorded: 940, resolved: 890 },
    { date: '22 Nov', recorded: 560, resolved: 510 },
    { date: '25 Nov', recorded: 910, resolved: 840 },
    { date: '27 Nov', recorded: 780, resolved: 730 }
  ]);

  // 2. Ingestion Pipeline
  readonly pipelineStages = signal<MetricItem[]>([
    { id: 'p1', label: 'Fetched from CPaaS', value: 23900, max: 23900, formatted: '23.9k', percentage: 100, color: '#f72585' },
    { id: 'p2', label: 'Stored & indexed', value: 23400, max: 23900, formatted: '23.4k', percentage: 97.9, color: '#d4af37' },
    { id: 'p3', label: 'Audio validated', value: 20600, max: 23900, formatted: '20.6k', percentage: 86.2, color: '#00ffff' },
    { id: 'p4', label: 'Sent to ASR Engine', value: 19400, max: 23900, formatted: '19.4k', percentage: 81.1, color: '#00f5d4' },
    { id: 'p5', label: 'Transcribed & Mapped', value: 17500, max: 23900, formatted: '17.5k', percentage: 73.2, color: '#10b981' }
  ]);

  // 3. Queue Distribution (Donut Chart)
  readonly queueDonutSlices = signal<DonutSlice[]>([
    { label: 'Billing & Invoicing', value: 11200, percentage: 46.8, color: '#f72585' },
    { label: 'Payments', value: 4800, percentage: 20.1, color: '#7928ca' },
    { label: 'Plans & Bundles', value: 3400, percentage: 14.2, color: '#00f5d4' },
    { label: 'Account Management', value: 2600, percentage: 10.9, color: '#00ffff' },
    { label: 'Technical Support', value: 1200, percentage: 5.0, color: '#d4af37' },
    { label: 'SIM & Device', value: 700, percentage: 3.0, color: '#f59e0b' }
  ]);

  // 4. Languages Spoken (Bar Chart)
  readonly languageBars = signal<MetricItem[]>([
    { id: 'l1', label: 'English', value: 9700, max: 10000, formatted: '9.7k', percentage: 97, color: '#f72585' },
    { id: 'l2', label: 'Hindi', value: 6000, max: 10000, formatted: '6.0k', percentage: 60, color: '#f43f5e' },
    { id: 'l3', label: 'Telugu', value: 3900, max: 10000, formatted: '3.9k', percentage: 39, color: '#d4af37' },
    { id: 'l4', label: 'Tamil', value: 2700, max: 10000, formatted: '2.7k', percentage: 27, color: '#00f5d4' },
    { id: 'l5', label: 'Kannada', value: 1100, max: 10000, formatted: '1.1k', percentage: 11, color: '#00ffff' }
  ]);

  // 5. Intelligence Funnel (Funnel Chart)
  readonly intelligenceFunnel = signal<FunnelTier[]>([
    { stage: '1', label: 'Raw Audio Ingestion', count: '100k', percentage: 100, color: '#f72585' },
    { stage: '2', label: 'Transcribed (ASR Engine)', count: '71k', percentage: 71, color: '#f43f5e' },
    { stage: '3', label: 'Analyzed (Deep NLP)', count: '68k', percentage: 68, color: '#fb7185' },
    { stage: '4', label: 'Q&A Extracted (LLM)', count: '60k', percentage: 60, color: '#fda4af' },
    { stage: '5', label: 'Resolution Mapped & Closed', count: '51k', percentage: 51, color: '#fecdd3' }
  ]);

  // 6. Sentiment Wave Streams (Time Series)
  readonly sentimentStream = signal<{ date: string; positive: number; neutral: number; negative: number }[]>([
    { date: '29 Oct', positive: 42, neutral: 44, negative: 14 },
    { date: '03 Nov', positive: 48, neutral: 42, negative: 10 },
    { date: '08 Nov', positive: 44, neutral: 46, negative: 10 },
    { date: '13 Nov', positive: 50, neutral: 41, negative: 9 },
    { date: '18 Nov', positive: 46, neutral: 43, negative: 11 },
    { date: '23 Nov', positive: 52, neutral: 40, negative: 8 },
    { date: '27 Nov', positive: 47, neutral: 43, negative: 10 }
  ]);

  // 7. Intent Priority Matrix (Quadrant Bubble Chart)
  readonly intentBubbles = signal<ScatterPoint[]>([
    { id: 'ib1', x: 78, y: 92, size: 28, label: 'Outstanding Bill Enquiry', category: 'Billing', color: '#f72585' },
    { id: 'ib2', x: 65, y: 88, size: 24, label: 'Payment Status Check', category: 'Payments', color: '#d4af37' },
    { id: 'ib3', x: 55, y: 84, size: 20, label: 'Auto-Pay Setup Guide', category: 'Payments', color: '#00f5d4' },
    { id: 'ib4', x: 42, y: 72, size: 18, label: 'Data Balance Query', category: 'Plans', color: '#00ffff' },
    { id: 'ib5', x: 30, y: 64, size: 16, label: 'Address / Profile Update', category: 'Account', color: '#38bdf8' },
    { id: 'ib6', x: 22, y: 52, size: 14, label: 'SIM Replacement Request', category: 'Technical', color: '#818cf8' },
    { id: 'ib7', x: 82, y: 94, size: 30, label: 'Invoice PDF Download', category: 'Billing', color: '#f43f5e' }
  ]);

  // 8. Treemap Mosaic Categories
  readonly treemapNodes = signal<TreemapNode[]>([
    { name: 'Billing', value: 48, share: '48%', color: '#f72585' },
    { name: 'Payments', value: 24, share: '24%', color: '#fb7185' },
    { name: 'Plans & Bundles', value: 14, share: '14%', color: '#00f5d4' },
    { name: 'Account Mgmt', value: 8, share: '8%', color: '#38bdf8' },
    { name: 'Tech Support', value: 6, share: '6%', color: '#a855f7' }
  ]);

  // 9. Semantic Embedding Clusters (2D Projection)
  readonly semanticClusters = signal<ClusterPoint[]>([
    // Cluster 1: Invoicing (Top-Left Pink)
    { x: 25, y: 28, cluster: 'Billing', label: 'Overcharge query', color: '#f72585' },
    { x: 28, y: 32, cluster: 'Billing', label: 'Invoice breakdown', color: '#f72585' },
    { x: 31, y: 26, cluster: 'Billing', label: 'Due date inquiry', color: '#f72585' },
    { x: 24, y: 35, cluster: 'Billing', label: 'Tax calculation', color: '#f72585' },

    // Cluster 2: Payments (Top-Right Cyan)
    { x: 72, y: 24, cluster: 'Payments', label: 'UPI failed', color: '#00ffff' },
    { x: 75, y: 28, cluster: 'Payments', label: 'Card charged twice', color: '#00ffff' },
    { x: 70, y: 32, cluster: 'Payments', label: 'Refund timeframe', color: '#00ffff' },
    { x: 78, y: 26, cluster: 'Payments', label: 'NetBanking drop', color: '#00ffff' },

    // Cluster 3: Technical (Bottom-Left Gold)
    { x: 28, y: 74, cluster: 'Technical', label: '5G signal loss', color: '#d4af37' },
    { x: 32, y: 78, cluster: 'Technical', label: 'eSIM QR code issue', color: '#d4af37' },
    { x: 26, y: 82, cluster: 'Technical', label: 'APN configuration', color: '#d4af37' },
    { x: 34, y: 72, cluster: 'Technical', label: 'Roaming activation', color: '#d4af37' },

    // Cluster 4: Plans & Porting (Bottom-Right Emerald)
    { x: 74, y: 75, cluster: 'Plans', label: 'Unlimited 5G pack', color: '#10b981' },
    { x: 78, y: 80, cluster: 'Plans', label: 'Family plan add-on', color: '#10b981' },
    { x: 72, y: 83, cluster: 'Plans', label: 'Postpaid migration', color: '#10b981' },
    { x: 80, y: 76, cluster: 'Plans', label: 'Validity extension', color: '#10b981' }
  ]);

  // 10. Sankey Flow Links (Queues -> Categories -> Intents)
  readonly sankeyFlowLinks = signal<SankeyFlowLink[]>([
    // Queues (x=110) -> Categories (x=320)
    { id: 'q2c-1', sourceLabel: 'Billing Queue', targetLabel: 'Billing & Invoices', sourceY: 38, targetY: 42, thickness: 18, volume: '11.2k calls', color: '#f72585', stage: 'q2c' },
    { id: 'q2c-2', sourceLabel: 'Payments Queue', targetLabel: 'Payment Ops', sourceY: 96, targetY: 102, thickness: 13, volume: '4.8k calls', color: '#fb7185', stage: 'q2c' },
    { id: 'q2c-3', sourceLabel: 'Plans Queue', targetLabel: 'Plans & Data', sourceY: 148, targetY: 156, thickness: 10, volume: '3.4k calls', color: '#00f5d4', stage: 'q2c' },
    { id: 'q2c-4', sourceLabel: 'Tech Support', targetLabel: 'Account & Tech', sourceY: 196, targetY: 204, thickness: 8, volume: '1.9k calls', color: '#38bdf8', stage: 'q2c' },
    { id: 'q2c-5', sourceLabel: 'Billing Queue', targetLabel: 'Payment Ops', sourceY: 50, targetY: 94, thickness: 6, volume: '1.4k cross-routed', color: '#d4af37', stage: 'q2c' },

    // Categories (x=336) -> Intents (x=530)
    { id: 'c2i-1', sourceLabel: 'Billing & Invoices', targetLabel: 'Outstanding bill', sourceY: 36, targetY: 28, thickness: 14, volume: '3.6k (94% auto)', color: '#f72585', stage: 'c2i' },
    { id: 'c2i-2', sourceLabel: 'Billing & Invoices', targetLabel: 'Invoice PDF', sourceY: 48, targetY: 66, thickness: 9, volume: '2.3k (96% auto)', color: '#f43f5e', stage: 'c2i' },
    { id: 'c2i-3', sourceLabel: 'Payment Ops', targetLabel: 'Payment status', sourceY: 98, targetY: 104, thickness: 11, volume: '2.9k (91% auto)', color: '#fb7185', stage: 'c2i' },
    { id: 'c2i-4', sourceLabel: 'Payment Ops', targetLabel: 'Auto-pay setup', sourceY: 108, targetY: 140, thickness: 7, volume: '1.9k (84% auto)', color: '#d4af37', stage: 'c2i' },
    { id: 'c2i-5', sourceLabel: 'Plans & Data', targetLabel: '5G Data pack', sourceY: 156, targetY: 176, thickness: 9, volume: '3.4k (78% auto)', color: '#00f5d4', stage: 'c2i' },
    { id: 'c2i-6', sourceLabel: 'Account & Tech', targetLabel: 'eSIM / Network', sourceY: 204, targetY: 212, thickness: 7, volume: '1.9k (64% auto)', color: '#38bdf8', stage: 'c2i' }
  ]);

  // 11. Cloud & DevOps Telemetry (Archetype 4)
  readonly devopsTelemetryPoints = signal<DevOpsMetricPoint[]>([
    { time: '00:00', cpu: 34, memory: 52, network: 28 },
    { time: '02:00', cpu: 29, memory: 50, network: 22 },
    { time: '04:00', cpu: 26, memory: 49, network: 19 },
    { time: '06:00', cpu: 38, memory: 54, network: 35 },
    { time: '08:00', cpu: 58, memory: 63, network: 54 },
    { time: '10:00', cpu: 74, memory: 71, network: 68 },
    { time: '12:00', cpu: 82, memory: 76, network: 79 },
    { time: '14:00', cpu: 78, memory: 74, network: 72 },
    { time: '16:00', cpu: 69, memory: 70, network: 65 },
    { time: '18:00', cpu: 61, memory: 66, network: 58 },
    { time: '20:00', cpu: 49, memory: 60, network: 44 },
    { time: '22:00', cpu: 41, memory: 56, network: 33 }
  ]);

  readonly devopsLatencyBuckets = signal<LatencyBucket[]>([
    { id: 'lat1', bucket: '<20ms', count: 48200, pct: 46, color: '#10b981' },
    { id: 'lat2', bucket: '20-50ms', count: 31400, pct: 30, color: '#00f5d4' },
    { id: 'lat3', bucket: '50-100ms', count: 14600, pct: 14, color: '#38bdf8' },
    { id: 'lat4', bucket: '100-250ms', count: 6800, pct: 6.5, color: '#d4af37' },
    { id: 'lat5', bucket: '250-500ms', count: 2600, pct: 2.5, color: '#f59e0b' },
    { id: 'lat6', bucket: '>500ms', count: 1050, pct: 1.0, color: '#f43f5e' }
  ]);

  readonly devopsUptimeSlices = signal<DonutSlice[]>([
    { label: 'Healthy (2xx)', value: 94200, percentage: 94.2, color: '#10b981' },
    { label: 'Cached Edge', value: 4600, percentage: 4.6, color: '#00f5d4' },
    { label: 'Rate Limited (429)', value: 1180, percentage: 1.18, color: '#f59e0b' },
    { label: '5xx Faults', value: 20, percentage: 0.02, color: '#f43f5e' }
  ]);

  generateRegionHeatmap(): RegionHeatmapCell[] {
    const regions = ['us-east-1', 'eu-west-1', 'ap-south-1', 'ap-ne-1', 'us-west-2'];
    const slots = ['00h', '03h', '06h', '09h', '12h', '15h', '18h', '21h'];
    const cells: RegionHeatmapCell[] = [];
    regions.forEach((region, rIdx) => {
      slots.forEach((slot, sIdx) => {
        const wave = Math.abs(Math.sin((rIdx + 1) * 0.9 + sIdx * 0.65));
        const intensity = Math.min(0.98, Math.max(0.12, 0.2 + wave * 0.78));
        cells.push({
          region,
          slot,
          intensity,
          rps: Math.round(intensity * 18400)
        });
      });
    });
    return cells;
  }

  // Heatmap generation
  generateHeatmap(): HeatmapCell[] {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const cells: HeatmapCell[] = [];
    for (const day of days) {
      for (let h = 0; h < 24; h += 2) {
        // Peak hours between 10am and 18pm
        let intensity = 0.05;
        if (h >= 10 && h <= 18) {
          intensity = 0.45 + (Math.sin(h * 0.5) * 0.45);
          if (day === 'Mon' && h === 12) intensity = 0.98;
        } else if (h >= 8 && h <= 20) {
          intensity = 0.25;
        }
        cells.push({
          day,
          hour: h,
          intensity: Math.min(1, Math.max(0.05, intensity)),
          value: Math.round(intensity * 1420)
        });
      }
    }
    return cells;
  }

  getGraphTitle(graphId: string, fallback: string): string {
    return this.customTitles()[graphId] || fallback;
  }

  setCustomTitle(graphId: string, title: string): void {
    this.editorTitle.set(title);
    this.customTitles.update(map => ({ ...map, [graphId]: title }));
  }

  openEditor(graphId: string, defaultColor: string = '#d4af37', defaultTitle: string = ''): void {
    this.selectedGraphId.set(graphId);
    this.editorColor.set(defaultColor);
    const existing = this.customTitles()[graphId] || defaultTitle || graphId.toUpperCase();
    this.editorTitle.set(existing);
  }

  closeEditor(): void {
    this.selectedGraphId.set(null);
  }

  updateCallVolumeValue(index: number, field: 'recorded' | 'resolved', val: number): void {
    const safeVal = Math.max(0, Math.min(1000, Number(val) || 0));
    this.callVolumePoints.update(pts =>
      pts.map((p, i) => (i === index ? { ...p, [field]: safeVal } : p))
    );
  }

  updateQueueSlicePct(index: number, pct: number): void {
    const safePct = Math.max(1, Math.min(100, Number(pct) || 1));
    this.queueDonutSlices.update(slices =>
      slices.map((s, i) => (i === index ? { ...s, percentage: safePct } : s))
    );
  }

  updateDevopsPoint(index: number, field: 'cpu' | 'memory', val: number): void {
    const safeVal = Math.max(0, Math.min(100, Number(val) || 0));
    this.devopsTelemetryPoints.update(pts =>
      pts.map((p, i) => (i === index ? { ...p, [field]: safeVal } : p))
    );
  }

  updateLatencyCount(index: number, val: number): void {
    const safeVal = Math.max(0, Number(val) || 0);
    this.devopsLatencyBuckets.update(buckets => {
      const next = buckets.map((b, i) => (i === index ? { ...b, count: safeVal } : b));
      const total = next.reduce((acc, b) => acc + b.count, 0) || 1;
      return next.map(b => ({ ...b, pct: Math.round((b.count / total) * 1000) / 10 }));
    });
  }

  updatePipelinePct(index: number, val: number): void {
    const safeVal = Math.max(0, Math.min(100, Number(val) || 0));
    this.pipelineStages.update(items =>
      items.map((item, i) => (i === index ? { ...item, percentage: safeVal } : item))
    );
  }

  updateIntentBubble(index: number, field: 'x' | 'y', val: number): void {
    const safeVal = Math.max(5, Math.min(98, Number(val) || 5));
    this.intentBubbles.update(pts =>
      pts.map((p, i) => (i === index ? { ...p, [field]: safeVal } : p))
    );
  }

  randomizeCurrentData(): void {
    const g = this.selectedGraphId();
    if (g === 'call-volume') {
      this.callVolumePoints.update(pts => pts.map(p => ({
        ...p,
        recorded: Math.floor(450 + Math.random() * 550),
        resolved: Math.floor(400 + Math.random() * 500)
      })));
    } else if (g === 'queues') {
      this.queueDonutSlices.update(slices => {
        const raw = slices.map(s => ({ ...s, value: Math.floor(1000 + Math.random() * 12000) }));
        const total = raw.reduce((sum, s) => sum + s.value, 0) || 1;
        return raw.map(s => ({ ...s, percentage: Math.round((s.value / total) * 1000) / 10 }));
      });
    } else if (g === 'intents') {
      this.intentBubbles.update(pts => pts.map(p => ({
        ...p,
        x: Math.floor(20 + Math.random() * 75),
        y: Math.floor(40 + Math.random() * 55)
      })));
    } else if (g === 'devops-cpu') {
      this.devopsTelemetryPoints.update(pts => pts.map(p => ({
        ...p,
        cpu: Math.floor(25 + Math.random() * 68),
        memory: Math.floor(42 + Math.random() * 48)
      })));
    } else if (g === 'devops-latency') {
      this.devopsLatencyBuckets.update(buckets => {
        const raw = buckets.map(b => ({ ...b, count: Math.floor(800 + Math.random() * 45000) }));
        const total = raw.reduce((sum, b) => sum + b.count, 0) || 1;
        return raw.map(b => ({ ...b, pct: Math.round((b.count / total) * 1000) / 10 }));
      });
    } else if (g === 'pipeline') {
      this.pipelineStages.update(stages => stages.map((s, idx) => ({
        ...s,
        percentage: Math.max(25, Math.min(100, Math.round(100 - idx * 8 - Math.random() * 8)))
      })));
    }
  }
}
