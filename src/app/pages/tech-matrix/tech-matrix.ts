import {
  Component,
  ElementRef,
  OnDestroy,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AudioService } from '../../core/services/audio';
import { TablePaginationComponent } from '../../core/common-component/table-pagination/table-pagination.component';

export type TechCategory =
  | 'Frameworks'
  | 'Styling'
  | 'Component Libraries'
  | '3D/Graphics'
  | 'Animation'
  | 'Visualization'
  | 'State'
  | 'Testing'
  | 'Build';

export type IntegrationStatus = 'Integrated' | 'Demonstrated' | 'Ecosystem';

export type ViewFormat = 'cards' | 'table' | 'graphs' | '4d-matrix';

export type SortColumn = 'name' | 'category' | 'version' | 'integrationStatus';

export type SortDirection = 'asc' | 'desc';

export interface TechItem {
  name: string;
  category: TechCategory;
  version: string;
  purpose: string;
  implementationDetail: string;
  integrationStatus: IntegrationStatus;
}

export interface CategoryBarDatum {
  category: TechCategory;
  icon: string;
  count: number;
  pct: number;
}

export interface TierDonutSegment {
  tier: IntegrationStatus;
  count: number;
  pct: number;
  dashArray: string;
  dashOffset: number;
  colorVar: string;
}

export interface RadarAxisDatum {
  label: string;
  score: number;
  x: number;
  y: number;
  labelX: number;
  labelY: number;
}

export interface Tech4DPoint {
  tech: TechItem;
  x: number;
  y: number;
  z: number;
  w: number;
}

export interface Hovered4DNode {
  tech: TechItem;
  screenX: number;
  screenY: number;
  coords: { x: number; y: number; z: number; w: number };
}

interface Projected4DNode {
  tech: TechItem;
  sx: number;
  sy: number;
  depth: number;
  radius: number;
  alpha: number;
  coords: { x: number; y: number; z: number; w: number };
}

const DONUT_RADIUS = 54;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;
const RADAR_CENTER = 120;
const RADAR_MAX_RADIUS = 78;

const TESSERACT_VERTICES: readonly [number, number, number, number][] = (() => {
  const verts: [number, number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    verts.push([
      i & 1 ? 1 : -1,
      i & 2 ? 1 : -1,
      i & 4 ? 1 : -1,
      i & 8 ? 1 : -1
    ]);
  }
  return verts;
})();

const TESSERACT_EDGES: readonly [number, number][] = (() => {
  const edges: [number, number][] = [];
  for (let i = 0; i < 16; i++) {
    for (let j = i + 1; j < 16; j++) {
      const diff = i ^ j;
      if (diff !== 0 && (diff & (diff - 1)) === 0) {
        edges.push([i, j]);
      }
    }
  }
  return edges;
})();

@Component({
  selector: 'app-tech-matrix',
  standalone: true,
  imports: [CommonModule, FormsModule, TablePaginationComponent],
  templateUrl: './tech-matrix.html',
  styleUrl: './tech-matrix.scss'
})
export class TechMatrix implements OnDestroy {
  private readonly audio = inject(AudioService);
  private readonly hostEl = inject(ElementRef<HTMLElement>);

  readonly matrixCanvas = viewChild<ElementRef<HTMLCanvasElement>>('matrixCanvas');

  readonly categories: TechCategory[] = [
    'Frameworks',
    'Styling',
    'Component Libraries',
    '3D/Graphics',
    'Animation',
    'Visualization',
    'State',
    'Testing',
    'Build'
  ];

  readonly integrationTiers: IntegrationStatus[] = [
    'Integrated',
    'Demonstrated',
    'Ecosystem'
  ];

  readonly viewFormats: readonly { id: ViewFormat; icon: string; label: string }[] = [
    { id: 'cards', icon: '🃏', label: 'Cards' },
    { id: 'table', icon: '📋', label: 'Table' },
    { id: 'graphs', icon: '📊', label: 'Graphs' },
    { id: '4d-matrix', icon: '🧊', label: '4D Matrix' }
  ];

  readonly categoryIcons: Record<TechCategory, string> = {
    Frameworks: '⚡',
    Styling: '🎨',
    'Component Libraries': '🧩',
    '3D/Graphics': '🧊',
    Animation: '✨',
    Visualization: '📊',
    State: '🔄',
    Testing: '🧪',
    Build: '🛠️'
  };

  readonly architecturePrinciples = [
    {
      badge: '01 // THEME ENGINE',
      title: 'Zero-Runtime Design Tokens',
      description:
        'All surfaces, glass blurs, and accent glows are driven by semantic CSS custom properties for instant, zero-flicker palette switching.'
    },
    {
      badge: '02 // REACTIVITY',
      title: 'Signal-First Architecture',
      description:
        'Fine-grained Angular Signals and @if/@for control flow keep state updates synchronous, predictable, and free of redundant change detection.'
    },
    {
      badge: '03 // MODULARITY',
      title: 'Standalone Craft & Strictness',
      description:
        'Lazy-loaded standalone components, strict TypeScript 6 narrowing, and disciplined WebGL/DOM lifecycle disposal across every route.'
    }
  ];

  readonly activeCategory = signal<string>('all');
  readonly activeTier = signal<string>('all');
  readonly searchQuery = signal<string>('');
  readonly viewFormat = signal<ViewFormat>('cards');

  // Table state
  readonly sortColumn = signal<SortColumn>('name');
  readonly sortDirection = signal<SortDirection>('asc');
  readonly tablePage = signal<number>(1);
  readonly tablePageSize = signal<number>(10);

  // 4D Matrix state
  readonly wAngle = signal<number>(0.45);
  readonly autoRotate4D = signal<boolean>(true);
  readonly hoveredNode = signal<Hovered4DNode | null>(null);

  private rafId: number | null = null;
  private rotX = 0.32;
  private rotY = 0.55;
  private isDragging = false;
  private dragLastX = 0;
  private dragLastY = 0;
  private pointerX = -9999;
  private pointerY = -9999;
  private lastProjectedNodes: Projected4DNode[] = [];

  readonly techCatalog: TechItem[] = [
    // Frameworks
    {
      name: 'Angular 22',
      category: 'Frameworks',
      version: 'v22.0.0',
      purpose: 'Standalone-first reactive SPA runtime with zoneless change detection & @defer.',
      implementationDetail: 'Standalone components, Signals, @if/@for control flow, lazy route chunks.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'React',
      category: 'Frameworks',
      version: 'v19.x',
      purpose: 'Component-driven UI library with concurrent rendering and Server Components.',
      implementationDetail: 'Cross-framework pattern parity mapped in UI Lab & architecture specs.',
      integrationStatus: 'Ecosystem'
    },
    {
      name: 'Vue',
      category: 'Frameworks',
      version: 'v3.5+',
      purpose: 'Progressive reactive framework with Composition API and fine-grained proxies.',
      implementationDetail: 'Evaluated for microfrontend interoperability and signal-like ref ergonomics.',
      integrationStatus: 'Ecosystem'
    },
    {
      name: 'Svelte',
      category: 'Frameworks',
      version: 'v5.x',
      purpose: 'Compile-time reactive UI framework with Runes ($state, $derived).',
      implementationDetail: 'Benchmarked against Angular Signals for zero-virtual-DOM overhead.',
      integrationStatus: 'Ecosystem'
    },
    {
      name: 'Next.js',
      category: 'Frameworks',
      version: 'v15.x',
      purpose: 'Full-stack React meta-framework with App Router, SSR, and Edge middleware.',
      implementationDetail: 'Reference architecture for hybrid SSR/static deployment topologies.',
      integrationStatus: 'Ecosystem'
    },

    // Styling
    {
      name: 'Tailwind CSS',
      category: 'Styling',
      version: 'v4.x',
      purpose: 'Utility-first atomic styling system for rapid, consistent layout composition.',
      implementationDetail: 'Combined with semantic CSS custom properties across all feature views.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'SCSS',
      category: 'Styling',
      version: 'Dart Sass',
      purpose: 'Modular preprocessor with nesting, mixins, and structured component stylesheets.',
      implementationDetail: 'Scoped component .scss files paired with global design system rules.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'Bootstrap',
      category: 'Styling',
      version: 'v5.3',
      purpose: 'Compact grid, table, badge, and utility conventions for dense enterprise UIs.',
      implementationDetail: 'Bootstrap-style compact table, pill groups, and form controls in Explorer.',
      integrationStatus: 'Demonstrated'
    },
    {
      name: 'CSS Tokens',
      category: 'Styling',
      version: 'CSS Custom Props',
      purpose: 'Zero-runtime theme engine driving 5 luxury dark & light palettes instantaneously.',
      implementationDetail: 'Dynamic :root & body[data-theme] variables (--bg-primary, --accent-primary).',
      integrationStatus: 'Integrated'
    },

    // Component Libraries
    {
      name: 'Angular Material',
      category: 'Component Libraries',
      version: 'v22.x / M3',
      purpose: 'Official Material Design 3 accessible CDK primitives and UI components.',
      implementationDetail: 'A11y focus-trap, overlay, and density token patterns demonstrated in UI Lab.',
      integrationStatus: 'Demonstrated'
    },
    {
      name: 'PrimeNG',
      category: 'Component Libraries',
      version: 'v19.x',
      purpose: 'Enterprise Angular UI suite with data tables, trees, and virtual scrollers.',
      implementationDetail: 'Evaluated for heavy enterprise CRUD grids and theme-token compatibility.',
      integrationStatus: 'Ecosystem'
    },
    {
      name: 'NG-ZORRO',
      category: 'Component Libraries',
      version: 'v19.x',
      purpose: 'Ant Design enterprise component library tailored for Angular applications.',
      implementationDetail: 'Reference library for dense back-office forms and drawer workflows.',
      integrationStatus: 'Ecosystem'
    },
    {
      name: 'shadcn/ui',
      category: 'Component Libraries',
      version: 'Copy-Paste Primitives',
      purpose: 'Composable, unstyled-first accessible component primitives owned in source.',
      implementationDetail: 'Inspires ABHI UI headless, token-styled local component architecture.',
      integrationStatus: 'Ecosystem'
    },

    // 3D/Graphics
    {
      name: 'Three.js',
      category: '3D/Graphics',
      version: 'v0.187.0',
      purpose: 'GPU-accelerated 3D scene graph, GLTFLoader rigged characters, AnimationMixer & 4D projections.',
      implementationDetail: 'PerspectiveCamera, GLTFLoader, AnimationMixer, OrbitControls, ShaderMaterial & 4D Tesseract.',
      integrationStatus: 'Integrated'
    },
    {
      name: '@google/model-viewer',
      category: '3D/Graphics',
      version: 'v4.4.0',
      purpose: 'Official Web Component for interactive .glb/.gltf 3D characters, PBR shadows & WebXR AR.',
      implementationDetail: 'Live <model-viewer camera-controls autoplay ar> stage in 3D Characters workspace.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'WebGL 2.0',
      category: '3D/Graphics',
      version: 'GLSL ES 3.0',
      purpose: 'Low-level hardware rasterization pipeline with alpha compositing and antialiasing.',
      implementationDetail: 'WebGLRenderer context with graceful fallback and zero-leak cleanup.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'React Three Fiber + drei',
      category: '3D/Graphics',
      version: 'R3F v9 / Drei',
      purpose: 'Declarative React renderer for Three.js with useGLTF and useAnimations hooks.',
      implementationDetail: 'Cross-framework R3F pattern & live comparison documented in /characters-3d.',
      integrationStatus: 'Demonstrated'
    },
    {
      name: 'Babylon.js',
      category: '3D/Graphics',
      version: 'v7.x',
      purpose: 'Full-featured WebGL/WebGPU 3D engine with PBR materials, IK & crowd physics.',
      implementationDetail: 'Ecosystem benchmark for WebGPU-first industrial digital twin scenes.',
      integrationStatus: 'Ecosystem'
    },

    // Animation
    {
      name: 'GSAP',
      category: 'Animation',
      version: 'v3.12+',
      purpose: 'High-precision timeline choreography, easing curves, and ScrollTrigger motion.',
      implementationDetail: 'Timeline sequencing and spring-physics motion patterns demonstrated.',
      integrationStatus: 'Demonstrated'
    },
    {
      name: 'Canvas Confetti',
      category: 'Animation',
      version: 'v1.9.4',
      purpose: 'Physics-based particle burst celebrations on interactive triggers.',
      implementationDetail: 'Velocity vectors, gravity decay, and theme-matched hex palettes.',
      integrationStatus: 'Integrated'
    },

    // Visualization
    {
      name: 'SVG Engines',
      category: 'Visualization',
      version: 'SVG 2 / Bezier',
      purpose: 'Crisp vector node-graph edges, markers, and interactive diagram topologies.',
      implementationDetail: 'Live cubic-bezier path engine in ng-diagrams Flow Studio.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'D3.js',
      category: 'Visualization',
      version: 'v7.x',
      purpose: 'Data-driven scales, force-directed layouts, and custom mathematical projections.',
      implementationDetail: 'Scale/path math patterns demonstrated in graph & telemetry visualizers.',
      integrationStatus: 'Demonstrated'
    },
    {
      name: 'Apache ECharts',
      category: 'Visualization',
      version: 'v5.x',
      purpose: 'Canvas/SVG charting suite for large-scale time-series, heatmaps, and gauges.',
      implementationDetail: 'Ecosystem standard for 100k+ point streaming observability dashboards.',
      integrationStatus: 'Ecosystem'
    },

    // State
    {
      name: 'Angular Signals',
      category: 'State',
      version: 'Angular Core',
      purpose: 'Fine-grained synchronous reactivity via signal(), computed(), and effect().',
      implementationDetail: 'Primary state primitive across DiagramStudio, TechMatrix, and services.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'RxJS',
      category: 'State',
      version: 'v7.8.2',
      purpose: 'Declarative asynchronous event streams, debouncing, and operator pipelines.',
      implementationDetail: 'Event-stream orchestration and interop with toSignal() adapters.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'NgRx',
      category: 'State',
      version: 'v19.x / SignalStore',
      purpose: 'Predictable Redux/SignalStore state container for large multi-team apps.',
      implementationDetail: 'Evaluated for entity adapters and Redux DevTools time-travel debugging.',
      integrationStatus: 'Ecosystem'
    },

    // Testing
    {
      name: 'Vitest',
      category: 'Testing',
      version: 'v3.x',
      purpose: 'Blazing-fast Vite-native unit & component test runner with TypeScript support.',
      implementationDetail: 'Configured in workspace test runner for signal and service unit specs.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'Playwright',
      category: 'Testing',
      version: 'v1.50+',
      purpose: 'Cross-browser end-to-end verification, visual snapshots, and trace replay.',
      implementationDetail: 'E2E route & theme-matrix verification patterns demonstrated in QA.',
      integrationStatus: 'Demonstrated'
    },

    // Build
    {
      name: 'Angular CLI',
      category: 'Build',
      version: 'v22.0.0',
      purpose: 'Unified workspace scaffolding, application builder, and production optimization.',
      implementationDetail: 'Drives dev server, strict AOT compilation, and budget enforcement.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'esbuild',
      category: 'Build',
      version: 'v0.25.0',
      purpose: 'Go-based ultra-fast bundler and tree-shaker powering Angular application builds.',
      implementationDetail: 'Produces sub-second incremental rebuilds and ~93 kB gzipped chunks.',
      integrationStatus: 'Integrated'
    },
    {
      name: 'TypeScript 6',
      category: 'Build',
      version: 'v6.0.2',
      purpose: 'Strict static type system with union narrowing, generics, and template checks.',
      implementationDetail: 'Strict mode, noImplicitAny, and strictTemplates enforced project-wide.',
      integrationStatus: 'Integrated'
    }
  ];

  readonly integratedCount = computed(
    () => this.techCatalog.filter((t) => t.integrationStatus === 'Integrated').length
  );
  readonly demonstratedCount = computed(
    () => this.techCatalog.filter((t) => t.integrationStatus === 'Demonstrated').length
  );
  readonly ecosystemCount = computed(
    () => this.techCatalog.filter((t) => t.integrationStatus === 'Ecosystem').length
  );

  readonly filteredCatalog = computed(() => {
    let list = this.techCatalog;
    const cat = this.activeCategory();
    if (cat !== 'all') {
      list = list.filter((item) => item.category === cat);
    }

    const tier = this.activeTier();
    if (tier !== 'all') {
      list = list.filter((item) => item.integrationStatus === tier);
    }

    const q = this.searchQuery().toLowerCase().trim();
    if (q) {
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.version.toLowerCase().includes(q) ||
          item.purpose.toLowerCase().includes(q) ||
          item.implementationDetail.toLowerCase().includes(q)
      );
    }
    return list;
  });

  // Table View Computeds
  readonly sortedCatalog = computed(() => {
    const col = this.sortColumn();
    const dir = this.sortDirection();
    const factor = dir === 'asc' ? 1 : -1;
    const tierOrder: Record<IntegrationStatus, number> = {
      Integrated: 1,
      Demonstrated: 2,
      Ecosystem: 3
    };

    return [...this.filteredCatalog()].sort((a, b) => {
      if (col === 'integrationStatus') {
        const diff = tierOrder[a.integrationStatus] - tierOrder[b.integrationStatus];
        return diff !== 0 ? diff * factor : a.name.localeCompare(b.name) * factor;
      }
      return a[col].localeCompare(b[col]) * factor;
    });
  });

  readonly effectiveTablePage = computed(() => {
    const totalPages = Math.max(1, Math.ceil(this.sortedCatalog().length / this.tablePageSize()));
    return Math.min(this.tablePage(), totalPages);
  });

  readonly paginatedCatalog = computed(() => {
    const page = this.effectiveTablePage();
    const size = this.tablePageSize();
    const start = (page - 1) * size;
    return this.sortedCatalog().slice(start, start + size);
  });

  // Graphs View Computeds
  readonly categoryDistribution = computed<CategoryBarDatum[]>(() => {
    const items = this.filteredCatalog();
    const counts = new Map<TechCategory, number>();
    for (const cat of this.categories) {
      counts.set(cat, 0);
    }
    for (const item of items) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    const maxCount = Math.max(1, ...counts.values());
    return this.categories.map((category) => {
      const count = counts.get(category) ?? 0;
      return {
        category,
        icon: this.categoryIcons[category],
        count,
        pct: Math.round((count / maxCount) * 100)
      };
    });
  });

  readonly tierDonutSegments = computed<TierDonutSegment[]>(() => {
    const items = this.filteredCatalog();
    const total = items.length;
    const tierColors: Record<IntegrationStatus, string> = {
      Integrated: 'var(--tier-integrated)',
      Demonstrated: 'var(--tier-demonstrated)',
      Ecosystem: 'var(--tier-ecosystem)'
    };

    let cumulativeLength = 0;
    return this.integrationTiers.map((tier) => {
      const count = items.filter((i) => i.integrationStatus === tier).length;
      const fraction = total > 0 ? count / total : 0;
      const segLength = fraction * DONUT_CIRCUMFERENCE;
      const dashOffset = -cumulativeLength;
      cumulativeLength += segLength;

      return {
        tier,
        count,
        pct: total > 0 ? Math.round(fraction * 100) : 0,
        dashArray: `${segLength.toFixed(2)} ${DONUT_CIRCUMFERENCE.toFixed(2)}`,
        dashOffset: Number(dashOffset.toFixed(2)),
        colorVar: tierColors[tier]
      };
    });
  });

  readonly radarAxes = computed<RadarAxisDatum[]>(() => {
    const items = this.filteredCatalog();
    const axisGroups: readonly { label: string; categories: readonly TechCategory[] }[] = [
      { label: 'Frontend', categories: ['Frameworks', 'Component Libraries', 'Animation'] },
      { label: '3D/WebGL', categories: ['3D/Graphics', 'Visualization'] },
      { label: 'State', categories: ['State'] },
      { label: 'Styling', categories: ['Styling'] },
      { label: 'Testing', categories: ['Testing'] },
      { label: 'Build', categories: ['Build'] }
    ];

    const tierWeights: Record<IntegrationStatus, number> = {
      Integrated: 100,
      Demonstrated: 75,
      Ecosystem: 48
    };

    return axisGroups.map((group, idx) => {
      const matching = items.filter((item) => group.categories.includes(item.category));
      const score =
        matching.length > 0
          ? Math.round(
              matching.reduce((acc, item) => acc + tierWeights[item.integrationStatus], 0) /
                matching.length
            )
          : 0;

      const angle = (Math.PI * 2 * idx) / axisGroups.length - Math.PI / 2;
      const r = (score / 100) * RADAR_MAX_RADIUS;
      const labelR = RADAR_MAX_RADIUS + 20;

      return {
        label: group.label,
        score,
        x: Number((RADAR_CENTER + r * Math.cos(angle)).toFixed(1)),
        y: Number((RADAR_CENTER + r * Math.sin(angle)).toFixed(1)),
        labelX: Number((RADAR_CENTER + labelR * Math.cos(angle)).toFixed(1)),
        labelY: Number((RADAR_CENTER + labelR * Math.sin(angle)).toFixed(1))
      };
    });
  });

  readonly radarPolygonPoints = computed(() =>
    this.radarAxes()
      .map((axis) => `${axis.x},${axis.y}`)
      .join(' ')
  );

  readonly radarGridRings = [0.25, 0.5, 0.75, 1].map((scale) => {
    const pts: string[] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
      const r = RADAR_MAX_RADIUS * scale;
      pts.push(
        `${(RADAR_CENTER + r * Math.cos(angle)).toFixed(1)},${(
          RADAR_CENTER +
          r * Math.sin(angle)
        ).toFixed(1)}`
      );
    }
    return pts.join(' ');
  });

  readonly radarSpokes = Array.from({ length: 6 }, (_, i) => {
    const angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    return {
      x2: Number((RADAR_CENTER + RADAR_MAX_RADIUS * Math.cos(angle)).toFixed(1)),
      y2: Number((RADAR_CENTER + RADAR_MAX_RADIUS * Math.sin(angle)).toFixed(1))
    };
  });

  // 4D Points derived deterministically from filteredCatalog()
  readonly points4D = computed<Tech4DPoint[]>(() => {
    const tierW: Record<IntegrationStatus, number> = {
      Integrated: 0.78,
      Demonstrated: 0.12,
      Ecosystem: -0.68
    };

    return this.filteredCatalog().map((tech) => {
      const catIndex = this.categories.indexOf(tech.category);
      const itemIndex = this.techCatalog.indexOf(tech);
      const catAngle = (catIndex / this.categories.length) * Math.PI * 2;
      const subAngle = ((itemIndex % 5) / 5) * Math.PI * 2;
      const radial = 0.58 + (itemIndex % 3) * 0.14;

      return {
        tech,
        x: Number((Math.cos(catAngle) * radial).toFixed(3)),
        y: Number((Math.sin(subAngle) * 0.68).toFixed(3)),
        z: Number((Math.sin(catAngle) * radial).toFixed(3)),
        w: Number((tierW[tech.integrationStatus] + ((itemIndex % 3) - 1) * 0.12).toFixed(3))
      };
    });
  });

  readonly wAngleDegrees = computed(() =>
    Math.round(((this.wAngle() % (Math.PI * 2)) / (Math.PI * 2)) * 360)
  );

  constructor() {
    effect(() => {
      const format = this.viewFormat();
      const canvasEl = this.matrixCanvas()?.nativeElement;
      if (format === '4d-matrix' && canvasEl) {
        this.start4DLoop();
      } else {
        this.stop4DLoop();
      }
    });
  }

  ngOnDestroy(): void {
    this.stop4DLoop();
  }

  setViewFormat(format: ViewFormat): void {
    this.audio.playToggle();
    this.viewFormat.set(format);
    if (format !== '4d-matrix') {
      this.hoveredNode.set(null);
    }
  }

  setCategory(category: string): void {
    this.audio.playToggle();
    this.activeCategory.set(category);
    this.tablePage.set(1);
  }

  setTier(tier: string): void {
    this.audio.playClick();
    this.activeTier.set(tier);
    this.tablePage.set(1);
  }

  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.tablePage.set(1);
  }

  resetFilters(): void {
    this.audio.playClick();
    this.activeCategory.set('all');
    this.activeTier.set('all');
    this.searchQuery.set('');
    this.tablePage.set(1);
  }

  toggleSort(column: SortColumn): void {
    this.audio.playClick();
    if (this.sortColumn() === column) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
    this.tablePage.set(1);
  }

  onTablePageChange(page: number): void {
    this.audio.playClick();
    this.tablePage.set(page);
  }

  onTablePageSizeChange(size: number): void {
    this.audio.playClick();
    this.tablePageSize.set(size);
    this.tablePage.set(1);
  }

  onWAngleChange(value: number): void {
    this.autoRotate4D.set(false);
    this.wAngle.set(Number(value));
  }

  toggleAutoRotate4D(): void {
    this.audio.playToggle();
    this.autoRotate4D.update((v) => !v);
  }

  reset4DView(): void {
    this.audio.playClick();
    this.rotX = 0.32;
    this.rotY = 0.55;
    this.wAngle.set(0.45);
    this.autoRotate4D.set(true);
  }

  onCanvasPointerDown(event: PointerEvent): void {
    this.isDragging = true;
    this.dragLastX = event.clientX;
    this.dragLastY = event.clientY;
  }

  onCanvasPointerMove(event: PointerEvent): void {
    const canvas = this.matrixCanvas()?.nativeElement;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    this.pointerX = event.clientX - rect.left;
    this.pointerY = event.clientY - rect.top;

    if (this.isDragging) {
      const dx = event.clientX - this.dragLastX;
      const dy = event.clientY - this.dragLastY;
      this.rotY += dx * 0.008;
      this.rotX = Math.max(-1.4, Math.min(1.4, this.rotX + dy * 0.008));
      this.dragLastX = event.clientX;
      this.dragLastY = event.clientY;
    }

    this.updateHoveredNode();
  }

  onCanvasPointerUp(): void {
    this.isDragging = false;
  }

  onCanvasPointerLeave(): void {
    this.isDragging = false;
    this.pointerX = -9999;
    this.pointerY = -9999;
    this.hoveredNode.set(null);
  }

  private start4DLoop(): void {
    if (this.rafId !== null) return;
    const tick = () => {
      if (this.viewFormat() !== '4d-matrix') {
        this.rafId = null;
        return;
      }
      if (this.autoRotate4D()) {
        const nextW = (this.wAngle() + 0.0065) % (Math.PI * 2);
        this.wAngle.set(nextW);
        this.rotY += 0.0035;
      }
      this.render4DScene();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private stop4DLoop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private project4DPoint(
    x: number,
    y: number,
    z: number,
    w: number,
    wTheta: number,
    width: number,
    height: number
  ): { sx: number; sy: number; depth: number; scale: number } {
    // 4D XW + ZW rotation
    const cosW = Math.cos(wTheta);
    const sinW = Math.sin(wTheta);
    const x1 = x * cosW - w * sinW;
    const w1 = x * sinW + w * cosW;

    const cosW2 = Math.cos(wTheta * 0.7);
    const sinW2 = Math.sin(wTheta * 0.7);
    const z1 = z * cosW2 - w1 * sinW2;
    const w2 = z * sinW2 + w1 * cosW2;

    // 4D -> 3D stereographic perspective
    const wDist = 2.6;
    const factor4D = wDist / (wDist - w2);
    const x3 = x1 * factor4D;
    const y3 = y * factor4D;
    const z3 = z1 * factor4D;

    // 3D Y & X rotation
    const cosY = Math.cos(this.rotY);
    const sinY = Math.sin(this.rotY);
    const rx = x3 * cosY - z3 * sinY;
    const rz = x3 * sinY + z3 * cosY;

    const cosX = Math.cos(this.rotX);
    const sinX = Math.sin(this.rotX);
    const ry = y3 * cosX - rz * sinX;
    const rz2 = y3 * sinX + rz * cosX;

    // 3D -> 2D projection
    const fov = 3.4;
    const scale = fov / (fov + rz2 + 1.2);
    const baseRadius = Math.min(width, height) * 0.34;

    return {
      sx: width * 0.5 + rx * baseRadius * scale,
      sy: height * 0.5 + ry * baseRadius * scale,
      depth: rz2,
      scale
    };
  }

  private render4DScene(): void {
    const canvas = this.matrixCanvas()?.nativeElement;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(300, Math.floor(rect.width));
    const height = Math.max(360, Math.floor(rect.height));

    if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
      canvas.width = width * dpr;
      canvas.height = height * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const styles = getComputedStyle(this.hostEl.nativeElement);
    const tierColors: Record<IntegrationStatus, string> = {
      Integrated: styles.getPropertyValue('--tier-integrated').trim() || '#10b981',
      Demonstrated: styles.getPropertyValue('--tier-demonstrated').trim() || '#38bdf8',
      Ecosystem: styles.getPropertyValue('--tier-ecosystem').trim() || '#a855f7'
    };
    const accentColor = styles.getPropertyValue('--accent-primary').trim() || '#F24E90';
    const textPrimary = styles.getPropertyValue('--text-primary').trim() || '#ffffff';
    const textMuted = styles.getPropertyValue('--text-muted').trim() || '#9a7585';
    const borderSubtle = styles.getPropertyValue('--border-subtle').trim() || 'rgba(255,255,255,0.12)';

    const wTheta = this.wAngle();

    // 1. Draw 4D Tesseract Wireframe
    const projectedTesseract = TESSERACT_VERTICES.map(([vx, vy, vz, vw]) =>
      this.project4DPoint(vx * 0.92, vy * 0.92, vz * 0.92, vw * 0.92, wTheta, width, height)
    );

    ctx.lineWidth = 1;
    ctx.strokeStyle = borderSubtle;
    ctx.globalAlpha = 0.38;
    ctx.beginPath();
    for (const [a, b] of TESSERACT_EDGES) {
      const pa = projectedTesseract[a];
      const pb = projectedTesseract[b];
      ctx.moveTo(pa.sx, pa.sy);
      ctx.lineTo(pb.sx, pb.sy);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;

    // 2. Project all filtered 4D tech nodes
    const projected: Projected4DNode[] = this.points4D().map((pt) => {
      const p = this.project4DPoint(pt.x, pt.y, pt.z, pt.w, wTheta, width, height);
      return {
        tech: pt.tech,
        sx: p.sx,
        sy: p.sy,
        depth: p.depth,
        radius: Math.max(4.5, Math.min(11, 6.8 * p.scale)),
        alpha: Math.max(0.32, Math.min(1, 0.55 + p.scale * 0.45)),
        coords: { x: pt.x, y: pt.y, z: pt.z, w: pt.w }
      };
    });

    // 3. Draw same-category constellation links
    ctx.lineWidth = 0.9;
    for (let i = 0; i < projected.length; i++) {
      for (let j = i + 1; j < projected.length; j++) {
        if (projected[i].tech.category === projected[j].tech.category) {
          ctx.strokeStyle = tierColors[projected[i].tech.integrationStatus];
          ctx.globalAlpha = 0.18;
          ctx.beginPath();
          ctx.moveTo(projected[i].sx, projected[i].sy);
          ctx.lineTo(projected[j].sx, projected[j].sy);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;

    // 4. Painter's sort back-to-front
    projected.sort((a, b) => b.depth - a.depth);
    this.lastProjectedNodes = projected;

    const currentHovered = this.hoveredNode()?.tech.name ?? null;

    // 5. Render nodes & labels
    for (const node of projected) {
      const color = tierColors[node.tech.integrationStatus];
      const isHovered = node.tech.name === currentHovered;

      ctx.save();
      ctx.globalAlpha = isHovered ? 1 : node.alpha;

      // Outer glow
      ctx.beginPath();
      ctx.arc(node.sx, node.sy, isHovered ? node.radius + 7 : node.radius + 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.globalAlpha = isHovered ? 0.28 : 0.12;
      ctx.fill();

      // Core orb
      ctx.globalAlpha = isHovered ? 1 : node.alpha;
      ctx.beginPath();
      ctx.arc(node.sx, node.sy, isHovered ? node.radius + 2 : node.radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      if (isHovered) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = accentColor;
        ctx.beginPath();
        ctx.arc(node.sx, node.sy, node.radius + 6, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Label for foreground or hovered nodes
      if (isHovered || node.depth < 0.45) {
        ctx.font = isHovered
          ? '600 11px "JetBrains Mono", monospace'
          : '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = isHovered ? textPrimary : textMuted;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillText(node.tech.name, node.sx + node.radius + 6, node.sy);
      }

      ctx.restore();
    }

    ctx.restore();
    this.updateHoveredNode();
  }

  private updateHoveredNode(): void {
    if (this.pointerX < 0 || this.pointerY < 0 || this.lastProjectedNodes.length === 0) {
      if (this.hoveredNode() !== null) {
        this.hoveredNode.set(null);
      }
      return;
    }

    let closest: Projected4DNode | null = null;
    let bestDist = Infinity;

    for (const node of this.lastProjectedNodes) {
      const dx = node.sx - this.pointerX;
      const dy = node.sy - this.pointerY;
      const dist = Math.hypot(dx, dy);
      const hitRadius = Math.max(15, node.radius + 7);
      if (dist <= hitRadius && dist < bestDist) {
        bestDist = dist;
        closest = node;
      }
    }

    if (closest) {
      this.hoveredNode.set({
        tech: closest.tech,
        screenX: closest.sx,
        screenY: closest.sy,
        coords: closest.coords
      });
    } else if (this.hoveredNode() !== null) {
      this.hoveredNode.set(null);
    }
  }
}
