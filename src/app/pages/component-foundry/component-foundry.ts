import { Component, HostListener, OnDestroy, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import confetti from 'canvas-confetti';
import { AudioService } from '../../core/services/audio';
import { AuthService } from '../../core/services/auth';
import { ThemeService } from '../../core/services/theme';
import { COMPONENT_CATALOG, ComponentSpec } from '../../core/config/components.catalog';
import { TablePaginationComponent } from '../../core/common-component/table-pagination/table-pagination.component';
import { TableSkeletonComponent } from '../../core/common-component/table-skeleton/table-skeleton.component';
import { EmptyStateComponent } from '../../core/common-component/empty-state/empty-state.component';
import { CustomInputComponent } from '../../core/common-component/custom-elements/custom-input.component';
import { CustomSelectComponent } from '../../core/common-component/custom-elements/custom-select.component';
import {
  DEMO_CLOUD_NODES,
  DEMO_KANBAN_TASKS,
  DEMO_ORDERS_LEDGER,
  DEMO_TREE_NODES,
  DEMO_USERS_TABLE,
  DemoTreeNode,
  DemoUser
} from '../../core/data/demo-data';

interface ToastItem {
  id: number;
  type: 'success' | 'info' | 'warning';
  title: string;
  msg: string;
}

export interface ShowcaseCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
  count: number;
  keywords: string[];
}

export interface ShowcaseModalItem {
  variantKey: string;
  title: string;
  specId: string;
}

export type LiveOrderStatus = 'Pending' | 'Preparing' | 'Shipped' | 'Delivered';

export interface LiveOrderItem {
  id: string;
  customer: string;
  item: string;
  status: LiveOrderStatus;
  eta: string;
  amount: number;
}

export interface ExpandableOrder {
  id: string;
  client: string;
  region: string;
  carrier: string;
  total: number;
  items: Array<{ sku: string; name: string; qty: number; price: number }>;
}

export interface EditableMember {
  id: string;
  name: string;
  role: string;
  status: 'Active' | 'In Meeting' | 'Away';
}

@Component({
  selector: 'app-component-foundry',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TablePaginationComponent,
    TableSkeletonComponent,
    EmptyStateComponent,
    CustomInputComponent,
    CustomSelectComponent
  ],
  templateUrl: './component-foundry.html',
  styleUrl: './component-foundry.scss'
})
export class ComponentFoundry implements OnDestroy {
  audio = inject(AudioService);
  auth = inject(AuthService);
  theme = inject(ThemeService);
  router = inject(Router);

  // 11-Category Sovereign Showcase Taxonomy
  readonly categories: ShowcaseCategory[] = [
    {
      id: 'buttons',
      name: 'Buttons',
      icon: '🔘',
      description: '35 interactive button primitives — semantic, real-time order flows, live ticker, biometric, voice AI, and 3D stack.',
      count: 35,
      keywords: ['primary', 'secondary', 'outline', 'ghost', 'link', 'icon', 'split', 'toggle', 'fab', 'gradient', 'glass', 'magnetic', 'neomorphic', '3d push', 'liquid', 'cyberpunk', 'particle', 'loading', 'destructive', 'confetti', 'spotlight', 'border beam', 'shiny', 'flip', 'jelly', 'ripple', 'morph', 'scanline', 'order', 'checkout', 'ticker', 'hold', 'biometric', 'voice', 'sparkle', 'layered', 'download']
    },
    {
      id: 'inputs',
      name: 'Form Controls',
      icon: '🎛️',
      description: 'Accessible inputs, CustomInput, CustomSelect, password reveal, chips, switches, sliders, OTP, and dropzones.',
      count: 12,
      keywords: ['text', 'input', 'custom input', 'custom select', 'password', 'select', 'chips', 'tags', 'checkbox', 'radio', 'switch', 'toggle', 'slider', 'range', 'otp', 'dropzone', 'file']
    },
    {
      id: 'navigation',
      name: 'Navigation',
      icon: '🧭',
      description: 'Segmented tab bars, parabolic floating docks, glass breadcrumbs, and radial spring menus.',
      count: 4,
      keywords: ['segmented', 'tab', 'dock', 'breadcrumb', 'radial', 'menu']
    },
    {
      id: 'cards',
      name: 'Cards & Surfaces',
      icon: '🃏',
      description: 'Profile cards, pricing tiers, 3D holographic tilt, spotlight cursor, gradient border, CLI terminals, and KPI stats.',
      count: 7,
      keywords: ['profile', 'pricing', '3d tilt', 'parallax', 'terminal', 'cli', 'kpi', 'telemetry', 'stat', 'spotlight', 'gradient border']
    },
    {
      id: 'data',
      name: 'Data & Tables',
      icon: '📊',
      description: 'Live order streams, master-detail expandable rows, inline editable grids, financial ledgers, pagination, and Kanban.',
      count: 12,
      keywords: ['table', 'basic', 'striped', 'users', 'grid', 'pagination', 'skeleton', 'empty', 'cloud', 'ledger', 'tree', 'kanban', 'board', 'live', 'orders', 'expandable', 'editable', 'financial', 'revenue']
    },
    {
      id: 'feedback',
      name: 'Feedback & Overlays',
      icon: '💬',
      description: 'Semantic alert banners, spatial glass modals, slide-over drawers, toast stacks, and specular tooltips.',
      count: 5,
      keywords: ['alert', 'banner', 'modal', 'dialog', 'drawer', 'toast', 'notification', 'tooltip']
    },
    {
      id: 'loaders',
      name: 'Sci-Fi Loaders',
      icon: '⏳',
      description: 'Spinners, shimmer skeletons, determinate progress bars, radar sweeps, tri-orbital rings, and matrix streams.',
      count: 6,
      keywords: ['spinner', 'skeleton', 'shimmer', 'progress', 'radar', 'orbit', 'matrix', 'pulse']
    },
    {
      id: 'charts-dashboards',
      name: 'Charts & Dashboards',
      icon: '📈',
      description: 'Live SVG spline charts, donut gauges, density heatmaps, bubble matrices, and enterprise telemetry layouts.',
      count: 7,
      keywords: ['chart', 'spline', 'donut', 'heatmap', 'scatter', 'bubble', 'dashboard', 'voice', 'sentiment', 'intent']
    },
    {
      id: 'typography',
      name: 'Typography & Content',
      icon: '✍️',
      description: 'Display scale, kinetic gradient text, live number counter, monospace code blocks, 6 badge styles, avatar stacks, and dividers.',
      count: 8,
      keywords: ['typography', 'heading', 'display', 'gradient', 'kinetic', 'counter', 'animated', 'code', 'copy', 'badge', 'avatar', 'divider', 'content']
    },
    {
      id: 'layouts',
      name: 'Layout & Bento Grids',
      icon: '📐',
      description: '12-column responsive grids, split pane previews, Bento feature grids, and staggered masonry card layouts.',
      count: 4,
      keywords: ['layout', 'grid', '12-column', 'split', 'pane', 'bento', 'masonry', 'responsive']
    },
    {
      id: 'media',
      name: 'Media & Interactive',
      icon: '🎬',
      description: 'Web Audio waveform visualizers, image carousels with controls, and live QR / sovereign token cards.',
      count: 3,
      keywords: ['media', 'audio', 'waveform', 'visualizer', 'carousel', 'slider', 'qr', 'token', 'interactive']
    }
  ];

  // Sidebar & Viewport State
  selectedCatId = signal<string>('buttons');
  searchQuery = signal<string>('');
  mobileSidebarOpen = signal<boolean>(false);
  viewportMode = signal<'desktop' | 'tablet' | 'mobile'>('desktop');
  showcaseMode = signal<'advanced' | 'normal'>('advanced');

  // Big-Screen Preview & Code Modal State
  modalItem = signal<ShowcaseModalItem | null>(null);
  modalTab = signal<'preview' | 'code'>('preview');
  codeLang = signal<'ts' | 'html' | 'scss'>('ts');

  // Interactive Button States
  magX = signal<number>(0);
  magY = signal<number>(0);
  isPushed = signal<boolean>(false);
  btnToggleActive = signal<boolean>(true);
  btnLoadingDemo = signal<boolean>(false);
  btnSpotPos = signal<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  ripples = signal<Array<{ id: number; x: number; y: number }>>([]);
  private rippleCounter = 0;

  // 8 New Advanced & Real-Time Button States
  orderFlowStage = signal<'idle' | 'processing' | 'packing' | 'dispatched'>('idle');
  orderFlowProgress = signal<number>(0);
  tickerPrice = signal<number>(142.85);
  tickerDelta = signal<number>(0.42);
  tickerUp = signal<boolean>(true);
  holdProgress = signal<number>(0);
  holdConfirmed = signal<boolean>(false);
  biometricState = signal<'idle' | 'scanning' | 'verified'>('idle');
  voiceWaveActive = signal<boolean>(true);
  layered3dPressed = signal<boolean>(false);
  liquidDlProgress = signal<number>(0);
  liquidDlState = signal<'idle' | 'downloading' | 'done'>('idle');

  // 4 New Advanced Real-Time Table States
  liveOrders = signal<LiveOrderItem[]>([
    { id: 'ORD-7710', customer: 'Stripe Ops', item: 'GPU Node Cluster x4', status: 'Pending', eta: '18m', amount: 4800 },
    { id: 'ORD-7711', customer: 'Linear Labs', item: 'Edge Mesh License', status: 'Preparing', eta: '11m', amount: 1290 },
    { id: 'ORD-7712', customer: 'Vercel Cloud', item: 'Zero-Trust HSM Key', status: 'Shipped', eta: '4m', amount: 3450 },
    { id: 'ORD-7713', customer: 'Raycast Inc.', item: 'Telemetry Pack Pro', status: 'Delivered', eta: 'Arrived', amount: 890 }
  ]);
  autoStreamEnabled = signal<boolean>(true);

  readonly expandableOrders: ExpandableOrder[] = [
    {
      id: 'EXP-401',
      client: 'Anthropic Research',
      region: 'us-west-2 (Oregon)',
      carrier: 'FedEx Priority Air',
      total: 18400,
      items: [
        { sku: 'NV-H200-01', name: 'Tensor Compute Blade', qty: 2, price: 8200 },
        { sku: 'QSFP-400G', name: 'Optical Interconnect 400G', qty: 4, price: 500 }
      ]
    },
    {
      id: 'EXP-402',
      client: 'Supabase Studio',
      region: 'eu-central-1 (Frankfurt)',
      carrier: 'DHL Sovereign Express',
      total: 5400,
      items: [
        { sku: 'NVME-8TB', name: 'Enterprise NVMe Array', qty: 3, price: 1400 },
        { sku: 'ECC-256G', name: 'DDR5 ECC Memory Kit', qty: 2, price: 600 }
      ]
    },
    {
      id: 'EXP-403',
      client: 'Datadog Telemetry',
      region: 'us-east-1 (Virginia)',
      carrier: 'UPS Critical Freight',
      total: 9250,
      items: [
        { sku: 'EDGE-GW-X', name: 'Edge Telemetry Gateway', qty: 5, price: 1850 }
      ]
    }
  ];
  expandedOrderIds = signal<Set<string>>(new Set(['EXP-401']));

  editableRows = signal<EditableMember[]>([
    { id: 'ED-01', name: 'Ayyappa Rayudu', role: 'Principal Architect', status: 'Active' },
    { id: 'ED-02', name: 'Elena Rostova', role: 'Staff Engineer', status: 'Active' },
    { id: 'ED-03', name: 'Marcus Vance', role: 'Security Ops', status: 'In Meeting' },
    { id: 'ED-04', name: 'Priya Nair', role: 'Design Systems', status: 'Away' }
  ]);
  editingRowId = signal<string | null>(null);
  editDraft = signal<{ name: string; role: string; status: 'Active' | 'In Meeting' | 'Away' }>({
    name: '',
    role: '',
    status: 'Active'
  });

  private tickerIntervalId: ReturnType<typeof setInterval> | null = null;
  private liveOrdersIntervalId: ReturnType<typeof setInterval> | null = null;
  private holdIntervalId: ReturnType<typeof setInterval> | null = null;
  private liquidDlIntervalId: ReturnType<typeof setInterval> | null = null;
  private activeTimeouts: ReturnType<typeof setTimeout>[] = [];

  // Form Control States
  otpValues = signal<string[]>(['4', '8', '2', '9']);
  sliderVal = signal<number>(68);
  toggleState = signal<boolean>(true);
  tagItems = signal<string[]>(['Angular 22', 'Signals', 'TypeScript', 'CSS Vars']);
  formText = signal<string>('ABHI Enterprise Workspace');
  formPassword = signal<string>('sovereign-key-2026');
  showPassword = signal<boolean>(false);
  formSelect = signal<string>('us-east-1');
  formCheckbox = signal<boolean>(true);
  formRadio = signal<'pro' | 'enterprise'>('enterprise');
  droppedFiles = signal<string[]>(['design-tokens.json', 'nexus-theme.scss']);

  // Navigation & Card States
  isRadialOpen = signal<boolean>(false);
  activeSegTab = signal<'Daily' | 'Weekly' | 'Monthly'>('Daily');
  tiltX = signal<number>(0);
  tiltY = signal<number>(0);
  cardSpotPos = signal<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  // Overlays & Feedback States
  toasts = signal<ToastItem[]>([]);
  private toastCounter = 0;
  demoModalOpen = signal<boolean>(false);
  demoDrawerOpen = signal<boolean>(false);

  // Demo Datasets
  cloudNodes = DEMO_CLOUD_NODES;
  ordersLedger = DEMO_ORDERS_LEDGER;
  kanbanColumns = DEMO_KANBAN_TASKS;

  // Enterprise Users Data Grid (Filter + Sort + Pagination)
  usersSearch = signal<string>('');
  usersDeptFilter = signal<string>('ALL');
  usersSortCol = signal<'name' | 'role' | 'department' | 'status'>('name');
  usersSortAsc = signal<boolean>(true);
  usersPage = signal<number>(1);
  usersPageSize = signal<number>(4);

  // CustomSelect Demo Options
  readonly customSelectOptions = [
    { label: 'Production (Sovereign Cloud)', value: 'prod' },
    { label: 'Staging (Canary Mesh)', value: 'staging' },
    { label: 'Development (Local Sandbox)', value: 'dev' }
  ];

  // Typography & Content State
  readonly codeSnippetDemo = `import { signal, computed } from '@angular/core';\nexport const nexusState = signal({ status: 'ACTIVE', latencyMs: 12 });`;
  codeCopied = signal<boolean>(false);
  counterValue = signal<number>(12840);
  counterAnimating = signal<boolean>(false);
  private counterRafId: number | null = null;
  private readonly counterTarget = 12840;
  readonly avatarStack = [
    { initials: 'AR', name: 'Ayyappa R.', status: 'online' },
    { initials: 'SK', name: 'Sonia K.', status: 'busy' },
    { initials: 'MJ', name: 'Marcus J.', status: 'away' },
    { initials: 'EL', name: 'Elena L.', status: 'online' }
  ];

  // Layout & Bento Grids State
  splitRatio = signal<number>(42);

  // Media & Interactive State
  waveformActive = signal<boolean>(true);
  readonly waveformBars = [28, 64, 42, 88, 56, 95, 72, 38, 82, 50, 90, 62, 44, 76, 34, 68];
  carouselIndex = signal<number>(0);
  readonly carouselSlides = [
    { title: 'Neural Edge Cluster', tag: 'US-EAST-1', metric: '99.99% Uptime', glyph: '🛰️' },
    { title: 'Quantum Mesh Router', tag: 'EU-CENTRAL', metric: '4.2ms Latency', glyph: '⚡' },
    { title: 'Zero-Trust Vault', tag: 'AP-SOUTH-1', metric: 'AES-256-GCM', glyph: '🛡️' }
  ];
  qrTokenCode = signal<string>('ABHI-9482-XZ71');

  // Tree Explorer State
  treeNodes = signal<DemoTreeNode[]>(structuredClone(DEMO_TREE_NODES));
  selectedTreeNode = signal<string>('file-theme');

  // Flattened ComponentSpec lookup map
  private readonly specMap = new Map<string, ComponentSpec>(
    COMPONENT_CATALOG.flatMap(cat => cat.components.map(comp => [comp.id, comp] as const))
  );

  // Computed: Financial Ledger Aggregations
  ledgerTotalRevenue = computed(() =>
    this.ordersLedger.reduce((sum, o) => sum + o.amount, 0)
  );

  ledgerSettledRevenue = computed(() =>
    this.ordersLedger.filter(o => o.status === 'Settled').reduce((sum, o) => sum + o.amount, 0)
  );

  constructor() {
    if (typeof window !== 'undefined') {
      this.tickerIntervalId = setInterval(() => {
        const delta = Number(((Math.random() - 0.46) * 1.4).toFixed(2));
        const next = Math.max(118.4, Number((this.tickerPrice() + delta).toFixed(2)));
        this.tickerUp.set(delta >= 0);
        this.tickerDelta.set(Math.abs(delta));
        this.tickerPrice.set(next);
      }, 1500);

      this.liveOrdersIntervalId = setInterval(() => {
        if (!this.autoStreamEnabled()) return;
        this.cycleOneLiveOrder();
      }, 2500);
    }
  }

  // Computed: Total variants across all categories
  totalVariants = computed(() =>
    this.categories.reduce((sum, cat) => sum + cat.count, 0)
  );

  // Computed: Active Category Metadata
  activeCategory = computed(() =>
    this.categories.find(c => c.id === this.selectedCatId()) ?? this.categories[0]
  );

  // Computed: Filtered Sidebar Categories
  filteredCategories = computed(() => {
    const q = this.searchQuery().toLowerCase().trim();
    if (!q) return this.categories;
    return this.categories.filter(
      cat =>
        cat.name.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.keywords.some(k => k.includes(q))
    );
  });

  // Computed: Active ComponentSpec for the Big-Screen Modal
  modalSpec = computed<ComponentSpec>(() => {
    const item = this.modalItem();
    if (item) {
      const found = this.specMap.get(item.specId);
      if (found) return found;
    }
    return COMPONENT_CATALOG[0].components[0];
  });

  // Computed: Charts & Dashboards specs
  chartsAndDashboardsSpecs = computed<ComponentSpec[]>(() => {
    const charts = COMPONENT_CATALOG.find(c => c.id === 'charts')?.components ?? [];
    const dashboards = COMPONENT_CATALOG.find(c => c.id === 'dashboards')?.components ?? [];
    return [...charts, ...dashboards];
  });

  // Computed: Filtered & Sorted Users Table
  filteredUsers = computed<DemoUser[]>(() => {
    const q = this.usersSearch().toLowerCase().trim();
    const dept = this.usersDeptFilter();
    const col = this.usersSortCol();
    const asc = this.usersSortAsc();

    const list = DEMO_USERS_TABLE.filter(u => {
      const matchesDept = dept === 'ALL' || u.department === dept;
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      return matchesDept && matchesQuery;
    });

    return [...list].sort((a, b) => {
      const valA = a[col];
      const valB = b[col];
      return asc ? valA.localeCompare(valB) : valB.localeCompare(valA);
    });
  });

  totalUserPages = computed(() =>
    Math.max(1, Math.ceil(this.filteredUsers().length / this.usersPageSize()))
  );

  paginatedUsers = computed(() => {
    const size = this.usersPageSize();
    const page = Math.min(this.usersPage(), this.totalUserPages());
    const start = (page - 1) * size;
    return this.filteredUsers().slice(start, start + size);
  });

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.demoModalOpen()) {
      this.demoModalOpen.set(false);
    } else if (this.demoDrawerOpen()) {
      this.demoDrawerOpen.set(false);
    } else if (this.modalItem()) {
      this.closeShowcaseModal();
    } else if (this.mobileSidebarOpen()) {
      this.mobileSidebarOpen.set(false);
    }
  }

  selectCategory(catId: string): void {
    this.audio.playClick();
    this.selectedCatId.set(catId);
    this.mobileSidebarOpen.set(false);
  }

  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    const matches = this.filteredCategories();
    if (matches.length > 0 && !matches.some(c => c.id === this.selectedCatId())) {
      this.selectedCatId.set(matches[0].id);
    }
  }

  setViewport(mode: 'desktop' | 'tablet' | 'mobile'): void {
    this.audio.playToggle();
    this.viewportMode.set(mode);
  }

  // Big-Screen Preview & Code Modal
  openShowcaseModal(variantKey: string, title: string, specId: string, tab: 'preview' | 'code'): void {
    this.audio.playClick();
    this.modalItem.set({ variantKey, title, specId });
    this.modalTab.set(tab);
    this.codeLang.set('ts');
  }

  closeShowcaseModal(): void {
    this.audio.playToggle();
    this.modalItem.set(null);
  }

  copyModalCode(): void {
    this.audio.playClick();
    const spec = this.modalSpec();
    const lang = this.codeLang();
    const text = lang === 'html' ? spec.codeHtml : lang === 'scss' ? spec.codeScss : spec.codeTs;
    navigator.clipboard.writeText(text);
    this.triggerToast('success', 'Code Copied', `${spec.name} (${lang.toUpperCase()}) copied to clipboard.`);
  }

  // Admin-gated .ts Download
  downloadVariant(specId: string, title?: string): void {
    this.audio.playClick();
    const spec = this.specMap.get(specId) ?? COMPONENT_CATALOG[0].components[0];
    const fileName = `${spec.id}.component.ts`;
    const content = `/**
 * ABHI UI — Sovereign Enterprise Design System
 * Component: ${title || spec.name}
 * Category: ${spec.category}
 * WCAG Compliance: ${spec.accessibility.wcag}
 */

// ==========================================
// 1. TypeScript Component
// ==========================================
${spec.codeTs}

// ==========================================
// 2. HTML Template
// ==========================================
${spec.codeHtml}

// ==========================================
// 3. SCSS Stylesheet
// ==========================================
${spec.codeScss}
`;

    if (this.auth.isAdmin()) {
      this.auth.downloadFile(fileName, content);
      this.triggerToast('success', 'File Downloaded', `Exported ${fileName}`);
    } else {
      this.auth.openAuthModal({ fileName, content });
    }
  }

  // Magnetic hover mechanics
  onMagneticMove(e: MouseEvent): void {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.magX.set((e.clientX - (rect.left + rect.width / 2)) * 0.35);
    this.magY.set((e.clientY - (rect.top + rect.height / 2)) * 0.35);
  }

  onMagneticLeave(): void {
    this.magX.set(0);
    this.magY.set(0);
  }

  // Particle Confetti Burst
  onBurstClick(e: MouseEvent): void {
    this.audio.playClick();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    confetti({
      origin: {
        x: (rect.left + rect.width / 2) / window.innerWidth,
        y: (rect.top + rect.height / 2) / window.innerHeight
      },
      particleCount: 75,
      spread: 70,
      colors: ['#d4af37', '#00f5d4', '#00ffff', '#f72585']
    });
  }

  triggerLoadingDemo(): void {
    this.audio.playClick();
    this.btnLoadingDemo.set(true);
    setTimeout(() => this.btnLoadingDemo.set(false), 1800);
  }

  // 3D Parallax Tilt
  onCardMouseMove(e: MouseEvent): void {
    const card = e.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    this.tiltX.set(((y - centerY) / centerY) * -12);
    this.tiltY.set(((x - centerX) / centerX) * 12);
  }

  onCardMouseLeave(): void {
    this.tiltX.set(0);
    this.tiltY.set(0);
  }

  // OTP Keystroke Chaining
  onOtpInput(e: Event, idx: number): void {
    const input = e.target as HTMLInputElement;
    const val = input.value;
    const next = [...this.otpValues()];
    next[idx] = val;
    this.otpValues.set(next);
    if (val && idx < 3) {
      const nextInput = input.nextElementSibling as HTMLInputElement;
      if (nextInput) nextInput.focus();
    }
  }

  // File Dropzone Handler
  onFileDrop(e: DragEvent): void {
    e.preventDefault();
    this.audio.playClick();
    const files = Array.from(e.dataTransfer?.files || []).map(f => f.name);
    if (files.length > 0) {
      this.droppedFiles.set(files);
    }
  }

  onFileSelect(e: Event): void {
    const input = e.target as HTMLInputElement;
    const files = Array.from(input.files || []).map(f => f.name);
    if (files.length > 0) {
      this.audio.playClick();
      this.droppedFiles.set(files);
    }
  }

  // Tag Chip Removal
  removeTag(tag: string): void {
    this.audio.playToggle();
    this.tagItems.update(list => list.filter(t => t !== tag));
  }

  // Users Table Sorting & Pagination
  sortUsers(col: 'name' | 'role' | 'department' | 'status'): void {
    this.audio.playToggle();
    if (this.usersSortCol() === col) {
      this.usersSortAsc.update(a => !a);
    } else {
      this.usersSortCol.set(col);
      this.usersSortAsc.set(true);
    }
    this.usersPage.set(1);
  }

  setUsersPage(page: number): void {
    if (page < 1 || page > this.totalUserPages()) return;
    this.audio.playToggle();
    this.usersPage.set(page);
  }

  onUsersPageSizeChange(size: number): void {
    this.audio.playToggle();
    this.usersPageSize.set(size);
    this.usersPage.set(1);
  }

  onUsersSearchChange(val: string): void {
    this.usersSearch.set(val);
    this.usersPage.set(1);
  }

  onUsersDeptChange(val: string): void {
    this.usersDeptFilter.set(val);
    this.usersPage.set(1);
  }

  // Tree Node Toggle
  toggleTreeNode(nodeId: string): void {
    this.audio.playToggle();
    const toggleRec = (nodes: DemoTreeNode[]): DemoTreeNode[] =>
      nodes.map(n => ({
        ...n,
        expanded: n.id === nodeId ? !n.expanded : n.expanded,
        children: n.children ? toggleRec(n.children) : undefined
      }));
    this.treeNodes.update(nodes => toggleRec(nodes));
  }

  // Trigger Toast Notification
  triggerToast(type: 'success' | 'info' | 'warning', title: string, msg: string): void {
    this.audio.playClick();
    const id = ++this.toastCounter;
    this.toasts.update(list => [{ id, type, title, msg }, ...list.slice(0, 3)]);
    setTimeout(() => {
      this.toasts.update(list => list.filter(t => t.id !== id));
    }, 4500);
  }

  // Typography Code Copy
  copyDemoCode(): void {
    this.audio.playClick();
    navigator.clipboard?.writeText(this.codeSnippetDemo);
    this.codeCopied.set(true);
    this.triggerToast('success', 'Snippet Copied', 'TypeScript signal snippet copied to clipboard.');
    setTimeout(() => this.codeCopied.set(false), 1800);
  }

  // Media Waveform & Carousel & Token
  toggleWaveform(): void {
    this.audio.playToggle();
    this.waveformActive.update(v => !v);
  }

  prevSlide(): void {
    this.audio.playToggle();
    this.carouselIndex.update(i => (i - 1 + this.carouselSlides.length) % this.carouselSlides.length);
  }

  nextSlide(): void {
    this.audio.playToggle();
    this.carouselIndex.update(i => (i + 1) % this.carouselSlides.length);
  }

  rotateToken(): void {
    this.audio.playClick();
    const hex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const num = Math.floor(1000 + Math.random() * 9000);
    this.qrTokenCode.set(`ABHI-${num}-${hex}`);
    this.triggerToast('info', 'Token Rotated', `New sovereign token: ${this.qrTokenCode()}`);
  }

  // Spotlight Cursor Glow Button
  onBtnSpotlightMove(e: MouseEvent): void {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.btnSpotPos.set({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true
    });
  }

  onBtnSpotlightLeave(): void {
    this.btnSpotPos.update(p => ({ ...p, active: false }));
  }

  // Material Ripple Wave Button
  onRippleClick(e: MouseEvent): void {
    this.audio.playClick();
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const id = ++this.rippleCounter;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    this.ripples.update(list => [...list, { id, x, y }]);
    setTimeout(() => {
      this.ripples.update(list => list.filter(r => r.id !== id));
    }, 650);
  }

  // Spotlight Cursor Card
  onCardSpotlightMove(e: MouseEvent): void {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.cardSpotPos.set({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true
    });
  }

  onCardSpotlightLeave(): void {
    this.cardSpotPos.update(p => ({ ...p, active: false }));
  }

  // Live Animated Number Counter
  replayCounter(): void {
    this.audio.playClick();
    if (this.counterRafId !== null) {
      cancelAnimationFrame(this.counterRafId);
      this.counterRafId = null;
    }
    this.counterAnimating.set(true);
    this.counterValue.set(0);
    const duration = 1100;
    const start = performance.now();

    const step = (now: number): void => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      this.counterValue.set(Math.round(this.counterTarget * eased));
      if (t < 1) {
        this.counterRafId = requestAnimationFrame(step);
      } else {
        this.counterValue.set(this.counterTarget);
        this.counterAnimating.set(false);
        this.counterRafId = null;
      }
    };

    this.counterRafId = requestAnimationFrame(step);
  }

  setShowcaseMode(mode: 'advanced' | 'normal'): void {
    this.audio.playToggle();
    this.showcaseMode.set(mode);
  }

  // 1. Real-Time Order Checkout Button
  triggerOrderFlow(): void {
    if (this.orderFlowStage() !== 'idle') return;
    this.audio.playClick();
    this.orderFlowStage.set('processing');
    this.orderFlowProgress.set(34);

    const t1 = setTimeout(() => {
      this.orderFlowStage.set('packing');
      this.orderFlowProgress.set(72);
    }, 1050);

    const t2 = setTimeout(() => {
      this.orderFlowStage.set('dispatched');
      this.orderFlowProgress.set(100);
      this.triggerToast('success', 'Order Dispatched', 'Package #ORD-9942 is en route via Priority Air.');
    }, 2150);

    const t3 = setTimeout(() => {
      this.orderFlowStage.set('idle');
      this.orderFlowProgress.set(0);
    }, 4500);

    this.activeTimeouts.push(t1, t2, t3);
  }

  // 2. Real-Time Live Ticker Buy Button
  onTickerBuyClick(): void {
    this.audio.playClick();
    this.triggerToast('success', 'Market Order Filled', `Bought 10 units @ $${this.tickerPrice().toFixed(2)}`);
  }

  // 3. Hold-to-Confirm Destructive Button
  startHoldConfirm(): void {
    if (this.holdConfirmed()) return;
    this.clearHoldInterval();
    this.holdProgress.set(8);
    this.holdIntervalId = setInterval(() => {
      const next = this.holdProgress() + 12;
      if (next >= 100) {
        this.holdProgress.set(100);
        this.holdConfirmed.set(true);
        this.clearHoldInterval();
        this.audio.playClick();
        this.triggerToast('warning', 'Action Confirmed', 'Cluster purge sequence authorized.');
        const t = setTimeout(() => {
          this.holdConfirmed.set(false);
          this.holdProgress.set(0);
        }, 2200);
        this.activeTimeouts.push(t);
      } else {
        this.holdProgress.set(next);
      }
    }, 85);
  }

  cancelHoldConfirm(): void {
    this.clearHoldInterval();
    if (!this.holdConfirmed()) {
      this.holdProgress.set(0);
    }
  }

  private clearHoldInterval(): void {
    if (this.holdIntervalId !== null) {
      clearInterval(this.holdIntervalId);
      this.holdIntervalId = null;
    }
  }

  // 4. Biometric Scan Button
  triggerBiometricScan(): void {
    if (this.biometricState() !== 'idle') return;
    this.audio.playClick();
    this.biometricState.set('scanning');
    const t1 = setTimeout(() => {
      this.biometricState.set('verified');
      this.triggerToast('success', 'Biometric Verified', 'Hardware enclave signature matched.');
    }, 1100);
    const t2 = setTimeout(() => {
      this.biometricState.set('idle');
    }, 2800);
    this.activeTimeouts.push(t1, t2);
  }

  // 5. Voice AI Waveform Button
  toggleVoiceWaveBtn(): void {
    this.audio.playToggle();
    this.voiceWaveActive.update(v => !v);
  }

  // 8. Liquid Download Progress Button
  triggerLiquidDownload(): void {
    if (this.liquidDlState() !== 'idle') return;
    this.audio.playClick();
    this.liquidDlState.set('downloading');
    this.liquidDlProgress.set(10);
    if (this.liquidDlIntervalId !== null) {
      clearInterval(this.liquidDlIntervalId);
    }
    this.liquidDlIntervalId = setInterval(() => {
      const next = this.liquidDlProgress() + 15;
      if (next >= 100) {
        this.liquidDlProgress.set(100);
        this.liquidDlState.set('done');
        if (this.liquidDlIntervalId !== null) {
          clearInterval(this.liquidDlIntervalId);
          this.liquidDlIntervalId = null;
        }
        this.triggerToast('success', 'Download Complete', 'abhi-ui-tokens.zip (4.2 MB) saved.');
        const t = setTimeout(() => {
          this.liquidDlState.set('idle');
          this.liquidDlProgress.set(0);
        }, 2300);
        this.activeTimeouts.push(t);
      } else {
        this.liquidDlProgress.set(next);
      }
    }, 180);
  }

  // Table 1: Real-Time Live Order Stream
  advanceOrderStatus(orderId: string): void {
    this.audio.playClick();
    const nextMap: Record<LiveOrderStatus, { status: LiveOrderStatus; eta: string }> = {
      Pending: { status: 'Preparing', eta: '12m' },
      Preparing: { status: 'Shipped', eta: '5m' },
      Shipped: { status: 'Delivered', eta: 'Arrived' },
      Delivered: { status: 'Pending', eta: '19m' }
    };
    this.liveOrders.update(list =>
      list.map(o => (o.id === orderId ? { ...o, ...nextMap[o.status] } : o))
    );
  }

  toggleAutoStream(): void {
    this.audio.playToggle();
    this.autoStreamEnabled.update(v => !v);
  }

  private cycleOneLiveOrder(): void {
    const orders = this.liveOrders();
    const candidates = orders.filter(o => o.status !== 'Delivered');
    const target = candidates.length > 0 ? candidates[0] : orders[0];
    if (!target) return;
    const nextMap: Record<LiveOrderStatus, { status: LiveOrderStatus; eta: string }> = {
      Pending: { status: 'Preparing', eta: '11m' },
      Preparing: { status: 'Shipped', eta: '4m' },
      Shipped: { status: 'Delivered', eta: 'Arrived' },
      Delivered: { status: 'Pending', eta: '18m' }
    };
    this.liveOrders.update(list =>
      list.map(o => (o.id === target.id ? { ...o, ...nextMap[o.status] } : o))
    );
  }

  // Table 2: Expandable Master-Detail Table
  toggleExpandRow(id: string): void {
    this.audio.playToggle();
    this.expandedOrderIds.update(set => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  isRowExpanded(id: string): boolean {
    return this.expandedOrderIds().has(id);
  }

  // Table 3: Inline Editable Data Table
  startEditRow(row: EditableMember): void {
    this.audio.playToggle();
    this.editingRowId.set(row.id);
    this.editDraft.set({ name: row.name, role: row.role, status: row.status });
  }

  saveEditRow(id: string): void {
    this.audio.playClick();
    const draft = this.editDraft();
    const trimmedName = draft.name.trim();
    const trimmedRole = draft.role.trim();
    if (!trimmedName || !trimmedRole) {
      this.triggerToast('warning', 'Validation', 'Name and Role cannot be empty.');
      return;
    }
    this.editableRows.update(list =>
      list.map(r => (r.id === id ? { ...r, name: trimmedName, role: trimmedRole, status: draft.status } : r))
    );
    this.editingRowId.set(null);
    this.triggerToast('success', 'Row Updated', `${trimmedName} saved inline.`);
  }

  cancelEditRow(): void {
    this.audio.playToggle();
    this.editingRowId.set(null);
  }

  ngOnDestroy(): void {
    if (this.counterRafId !== null) {
      cancelAnimationFrame(this.counterRafId);
    }
    if (this.tickerIntervalId !== null) {
      clearInterval(this.tickerIntervalId);
    }
    if (this.liveOrdersIntervalId !== null) {
      clearInterval(this.liveOrdersIntervalId);
    }
    this.clearHoldInterval();
    if (this.liquidDlIntervalId !== null) {
      clearInterval(this.liquidDlIntervalId);
    }
    for (const t of this.activeTimeouts) {
      clearTimeout(t);
    }
    this.activeTimeouts = [];
  }
}
