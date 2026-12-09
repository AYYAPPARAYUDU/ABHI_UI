import { Injectable, DOCUMENT, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export interface RouteSeoSpec {
  title: string;
  description: string;
  path: string;
}

const SITE_ORIGIN = 'https://abhi-ui.vercel.app';
const DEFAULT_IMAGE = `${SITE_ORIGIN}/assets/showcase/01-portfolio-hero.jpg`;

const ROUTE_SEO_MAP: Record<string, RouteSeoSpec> = {
  '/portfolio': {
    title: 'ABHI UI (NEXUS3D) | Ayyappa Rayudu — Angular 22, Three.js & 4D Portfolio',
    description:
      'Interactive 3D & 4D engineering showcase by Ayyappa Rayudu: 32,000-particle GLSL 3D Dots portrait, Quantum Worlds, rigged GLB characters, pure SVG analytics & 103+ UI primitives.',
    path: '/portfolio'
  },
  '/quantum-worlds': {
    title: 'Quantum Core, Colony & Hub-Spoke 3D Worlds | ABHI UI',
    description:
      'Explore 6 interactive Three.js AI command worlds: Quantum Core Singularity, 37-tile Hex Colony, THE BRAIN Hub & Spoke, 3D Agent Office, 4D Tesseract Orbital & Cyber Citadel.',
    path: '/quantum-worlds'
  },
  '/spatial-4d': {
    title: '4D Tesseract Hypercube & 3D Digital Twins | ABHI UI',
    description:
      'True 4D stereographic hypercube projections (XW/YW/ZW) and real-world 3D Order-to-Truck logistics and smart warehouse simulations.',
    path: '/spatial-4d'
  },
  '/characters-3d': {
    title: '3D Rigged Characters & @google/model-viewer AR | ABHI UI',
    description:
      'Interactive skeletal .GLB characters powered by Three.js AnimationMixer and @google/model-viewer WebXR AR across 4 lighting environments.',
    path: '/characters-3d'
  },
  '/holo-lab': {
    title: '3D WebGL Shader & Geometry Laboratory | ABHI UI',
    description:
      'Real-time WebGL 2.0 shaders, Three.js procedural geometries, holographic VoiceBot cores, and CSS 3D parallax surfaces.',
    path: '/holo-lab'
  },
  '/dashboards': {
    title: 'Enterprise SVG Analytics & Capability Radar | ABHI UI',
    description:
      'Zero-dependency reactive SVG enterprise telemetry dashboards, 2D activity heatmaps, Sankey flows, and multi-agent radar graphs.',
    path: '/dashboards'
  },
  '/diagrams': {
    title: 'ng-diagrams Flow & Architecture Studio | ABHI UI',
    description:
      'Interactive cubic-bezier node flow and system architecture editor with auto-fit viewport, live minimap, JSON/SVG export, and custom node inspection.',
    path: '/diagrams'
  },
  '/components': {
    title: 'Component Foundry — 103+ UI Primitives | ABHI UI',
    description:
      'Accessible, theme-tokenized Angular standalone UI library spanning buttons, forms, navigation, tables, overlays, and sci-fi loaders.',
    path: '/components'
  },
  '/tech-matrix': {
    title: 'Engine Room — 4D Technology Stack Matrix | ABHI UI',
    description:
      'Inspect the full engineering stack across Cards, Sortable Tables, SVG Radar/Donut graphs, and an interactive 4D Tech Matrix.',
    path: '/tech-matrix'
  },
  '/dsa-engine': {
    title: 'DSA Engine — Live Trie, LRU Cache & Quadtree | ABHI UI',
    description:
      'Interactive Data Structures & Algorithms visualizations: sub-millisecond Prefix Trie, O(1) LRU Cache, and 2D Quadtree spatial indexing.',
    path: '/dsa-engine'
  },
  '/theme-studio': {
    title: 'Design Token & 12-Theme Live Studio | ABHI UI',
    description:
      'Switch dark/light modes, 12 color themes, 6 UI surface styles, and export live CSS & JSON design tokens in zero runtime.',
    path: '/theme-studio'
  }
};

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);

  updateForRoute(urlPath: string): void {
    const cleanPath = urlPath.split('?')[0].split('#')[0] || '/portfolio';
    const spec = ROUTE_SEO_MAP[cleanPath] || ROUTE_SEO_MAP['/portfolio'];
    const canonicalUrl = `${SITE_ORIGIN}${spec.path}`;

    this.title.setTitle(spec.title);
    this.meta.updateTag({ name: 'description', content: spec.description });
    this.meta.updateTag({ property: 'og:title', content: spec.title });
    this.meta.updateTag({ property: 'og:description', content: spec.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: DEFAULT_IMAGE });
    this.meta.updateTag({ name: 'twitter:title', content: spec.title });
    this.meta.updateTag({ name: 'twitter:description', content: spec.description });
    this.meta.updateTag({ name: 'twitter:image', content: DEFAULT_IMAGE });

    let link = this.doc.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.doc.createElement('link');
      link.rel = 'canonical';
      this.doc.head.appendChild(link);
    }
    link.href = canonicalUrl;
  }
}
