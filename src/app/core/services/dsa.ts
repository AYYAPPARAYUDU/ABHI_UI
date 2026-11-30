import { Injectable } from '@angular/core';

// ==========================================
// 1. TRIE DATA STRUCTURE (Prefix Search Engine)
// Time Complexity: Insert O(K), Search O(P + M)
// Space Complexity: O(ALPHABET_SIZE * K * N)
// ==========================================
export interface SearchItem {
  id: string;
  title: string;
  category: 'Page' | 'Component' | 'Project' | 'Theme' | 'Action';
  route?: string;
  description: string;
  tags: string[];
}

export class TrieNode {
  children: Map<string, TrieNode> = new Map();
  isEnd: boolean = false;
  items: SearchItem[] = [];
}

export class TrieSearchEngine {
  root: TrieNode = new TrieNode();
  private allItems: SearchItem[] = [];

  insert(word: string, item: SearchItem): void {
    let curr = this.root;
    const cleanWord = word.toLowerCase().trim();
    
    for (const ch of cleanWord) {
      if (!curr.children.has(ch)) {
        curr.children.set(ch, new TrieNode());
      }
      curr = curr.children.get(ch)!;
    }
    curr.isEnd = true;
    if (!curr.items.some(i => i.id === item.id)) {
      curr.items.push(item);
    }
  }

  addItem(item: SearchItem): void {
    if (!this.allItems.some(i => i.id === item.id)) {
      this.allItems.push(item);
    }
    // Index title words
    const tokens = item.title.split(/\s+/).concat(item.tags).concat([item.category]);
    for (const token of tokens) {
      if (token.length > 0) {
        this.insert(token, item);
      }
    }
  }

  searchPrefix(prefix: string): SearchItem[] {
    const cleanPrefix = prefix.toLowerCase().trim();
    if (!cleanPrefix) return this.allItems.slice(0, 8);

    let curr = this.root;
    for (const ch of cleanPrefix) {
      if (!curr.children.has(ch)) {
        // Fallback to fuzzy substring search
        return this.allItems.filter(i => 
          i.title.toLowerCase().includes(cleanPrefix) || 
          i.tags.some(t => t.toLowerCase().includes(cleanPrefix)) ||
          i.description.toLowerCase().includes(cleanPrefix)
        );
      }
      curr = curr.children.get(ch)!;
    }

    // Collect all descendants (DFS)
    const results: SearchItem[] = [];
    const seen = new Set<string>();
    const stack: TrieNode[] = [curr];

    while (stack.length > 0) {
      const node = stack.pop()!;
      for (const it of node.items) {
        if (!seen.has(it.id)) {
          seen.add(it.id);
          results.push(it);
        }
      }
      for (const child of node.children.values()) {
        stack.push(child);
      }
    }

    return results;
  }
}

// ==========================================
// 2. SPATIAL QUADTREE (Collision Detection)
// Reduces collision checks from O(N^2) to O(N log N)
// ==========================================
export interface Point2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
}

export interface BoundingBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class Quadtree {
  readonly capacity: number = 4;
  points: Point2D[] = [];
  divided: boolean = false;
  nw?: Quadtree;
  ne?: Quadtree;
  sw?: Quadtree;
  se?: Quadtree;

  constructor(public boundary: BoundingBox) {}

  subdivide(): void {
    const { x, y, w, h } = this.boundary;
    const hw = w / 2;
    const hh = h / 2;

    this.nw = new Quadtree({ x, y, w: hw, h: hh });
    this.ne = new Quadtree({ x: x + hw, y, w: hw, h: hh });
    this.sw = new Quadtree({ x, y: y + hh, w: hw, h: hh });
    this.se = new Quadtree({ x: x + hw, y: y + hh, w: hw, h: hh });
    this.divided = true;
  }

  insert(point: Point2D): boolean {
    if (!this.contains(point)) return false;

    if (this.points.length < this.capacity && !this.divided) {
      this.points.push(point);
      return true;
    }

    if (!this.divided) {
      this.subdivide();
      // Re-distribute existing points
      for (const p of this.points) {
        this.nw!.insert(p) || this.ne!.insert(p) || this.sw!.insert(p) || this.se!.insert(p);
      }
      this.points = [];
    }

    return (
      this.nw!.insert(point) ||
      this.ne!.insert(point) ||
      this.sw!.insert(point) ||
      this.se!.insert(point)
    );
  }

  query(range: BoundingBox, found: Point2D[] = []): Point2D[] {
    if (!this.intersects(range)) return found;

    for (const p of this.points) {
      if (
        p.x >= range.x &&
        p.x <= range.x + range.w &&
        p.y >= range.y &&
        p.y <= range.y + range.h
      ) {
        found.push(p);
      }
    }

    if (this.divided) {
      this.nw!.query(range, found);
      this.ne!.query(range, found);
      this.sw!.query(range, found);
      this.se!.query(range, found);
    }

    return found;
  }

  private contains(point: Point2D): boolean {
    const { x, y, w, h } = this.boundary;
    return point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h;
  }

  private intersects(range: BoundingBox): boolean {
    const { x, y, w, h } = this.boundary;
    return !(
      range.x > x + w ||
      range.x + range.w < x ||
      range.y > y + h ||
      range.y + range.h < y
    );
  }
}

// ==========================================
// 3. LRU CACHE (Constant O(1) Geometry/Asset Cache)
// Hash Map + Doubly Linked List
// ==========================================
class DNode<K, V> {
  prev: DNode<K, V> | null = null;
  next: DNode<K, V> | null = null;
  constructor(public key: K, public value: V) {}
}

export class LruCache<K, V> {
  private map: Map<K, DNode<K, V>> = new Map();
  private head: DNode<K, V>;
  private tail: DNode<K, V>;
  public hits: number = 0;
  public misses: number = 0;
  public evictions: number = 0;

  constructor(public capacity: number = 5) {
    this.head = new DNode<K, V>(null as unknown as K, null as unknown as V);
    this.tail = new DNode<K, V>(null as unknown as K, null as unknown as V);
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key: K): V | null {
    if (!this.map.has(key)) {
      this.misses++;
      return null;
    }
    this.hits++;
    const node = this.map.get(key)!;
    this.moveToHead(node);
    return node.value;
  }

  put(key: K, value: V): void {
    if (this.map.has(key)) {
      const node = this.map.get(key)!;
      node.value = value;
      this.moveToHead(node);
    } else {
      const newNode = new DNode(key, value);
      this.map.set(key, newNode);
      this.addToHead(newNode);

      if (this.map.size > this.capacity) {
        const removed = this.removeTail();
        if (removed) {
          this.map.delete(removed.key);
          this.evictions++;
        }
      }
    }
  }

  getKeysInOrder(): K[] {
    const keys: K[] = [];
    let curr = this.head.next;
    while (curr && curr !== this.tail) {
      keys.push(curr.key);
      curr = curr.next;
    }
    return keys;
  }

  private addToHead(node: DNode<K, V>): void {
    node.prev = this.head;
    node.next = this.head.next;
    this.head.next!.prev = node;
    this.head.next = node;
  }

  private removeNode(node: DNode<K, V>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
  }

  private moveToHead(node: DNode<K, V>): void {
    this.removeNode(node);
    this.addToHead(node);
  }

  private removeTail(): DNode<K, V> | null {
    const node = this.tail.prev;
    if (node && node !== this.head) {
      this.removeNode(node);
      return node;
    }
    return null;
  }
}

// ==========================================
// 4. VIRTUAL SCROLL MATH ENGINE
// Constant O(1) Sliding Window Calculation
// ==========================================
export interface VirtualWindowResult {
  startIndex: number;
  endIndex: number;
  offsetY: number;
  totalHeight: number;
  visibleCount: number;
}

export function computeVirtualWindow(
  totalItems: number,
  itemHeight: number,
  containerHeight: number,
  scrollTop: number,
  buffer: number = 3
): VirtualWindowResult {
  const totalHeight = totalItems * itemHeight;
  const rawStart = Math.floor(scrollTop / itemHeight);
  const startIndex = Math.max(0, rawStart - buffer);
  const visibleCount = Math.ceil(containerHeight / itemHeight) + buffer * 2;
  const endIndex = Math.min(totalItems, startIndex + visibleCount);
  const offsetY = startIndex * itemHeight;

  return {
    startIndex,
    endIndex,
    offsetY,
    totalHeight,
    visibleCount
  };
}

@Injectable({
  providedIn: 'root'
})
export class DsaService {
  readonly searchTrie = new TrieSearchEngine();
  readonly lruGeometryCache = new LruCache<string, string>(6);

  constructor() {
    this.seedSearchIndex();
  }

  private seedSearchIndex(): void {
    const items: SearchItem[] = [
      { id: 'p1', title: '3D Portfolio Master', category: 'Page', route: '/portfolio', description: 'Hero 3D Canvas, Bio, Projects and Skills Constellation', tags: ['home', 'hero', 'threejs', 'bio'] },
      { id: 'p2', title: '3D Holo-Lab', category: 'Page', route: '/holo-lab', description: 'Interactive 3D geometry showcase, cards, HUD & shaders', tags: ['3d', 'threejs', 'shaders', 'webgl'] },
      { id: 'p3', title: 'Component Foundry', category: 'Page', route: '/components', description: 'Micro-components, buttons, inputs, modals and live playground', tags: ['components', 'buttons', 'inputs', 'modals'] },
      { id: 'p4', title: 'Algorithmic DSA Engine', category: 'Page', route: '/dsa-engine', description: 'Interactive Trie, Quadtree, LRU Cache & Virtual Scroll visualizers', tags: ['dsa', 'algorithms', 'trie', 'quadtree', 'lru'] },
      { id: 'p5', title: 'The Engine Room (Tech Matrix)', category: 'Page', route: '/tech-matrix', description: 'Comprehensive catalog of libraries, frameworks, tools and benchmarks', tags: ['tech', 'stack', 'libraries', 'specs', 'matrix'] },
      { id: 'p6', title: 'Design Token Studio', category: 'Page', route: '/theme-studio', description: 'Live visual theme customizer and CSS token exporter', tags: ['themes', 'tokens', 'colors', 'glass'] },
      { id: 'p7', title: 'Analytics & Graph Studio', category: 'Page', route: '/dashboards', description: 'Interactive spline curves, heatmaps, Sankey flows, treemaps and intent clusters', tags: ['graphs', 'charts', 'analytics', 'dashboards', 'spline', 'heatmap'] },
      { id: 'p8', title: 'Node Diagram Studio (ng-diagrams)', category: 'Page', route: '/diagrams', description: 'Interactive node-graph flow editor with draggable nodes and bezier edges', tags: ['diagrams', 'nodes', 'flow', 'ng-diagrams', 'workflow'] },
      { id: 'p9', title: 'Spatial 3D & 4D Worlds', category: 'Page', route: '/spatial-4d', description: '4D Tesseract, Hypersphere, Order-to-Truck 3D logistics, Smart Warehouse & 3D Workspace', tags: ['4d', '3d', 'tesseract', 'truck', 'order', 'logistics', 'spatial', 'workspace'] },
      { id: 'p10', title: '3D Animated Characters Studio', category: 'Page', route: '/characters-3d', description: 'Rigged GLB/GLTF animated characters with Three.js GLTFLoader, AnimationMixer & ecosystem guide', tags: ['3d', 'character', 'glb', 'gltf', 'animation', 'mixamo', 'threejs'] },
      { id: 'c1', title: 'Magnetic Button', category: 'Component', route: '/components', description: 'Micro-interaction button that magnetically pulls toward cursor', tags: ['button', 'magnetic', 'physics'] },
      { id: 'c2', title: 'Confetti Burst Button', category: 'Component', route: '/components', description: 'Explosive particle burst button with physics momentum', tags: ['button', 'particles', 'confetti'] },
      { id: 'c3', title: '3D Floating Glass Card', category: 'Component', route: '/holo-lab', description: 'Perspective depth tilt card with real-time specular reflection', tags: ['card', 'tilt', '3d', 'glass'] },
      { id: 'c4', title: '3D Interactive Cube', category: 'Component', route: '/holo-lab', description: 'Rotatable 6-face holographic prism with widgets', tags: ['cube', '3d', 'threejs'] },
      { id: 'c5', title: 'macOS Interactive Dock', category: 'Component', route: '/components', description: 'Smooth magnification dock with spring easing physics', tags: ['dock', 'nav', 'mac'] }
    ];

    for (const item of items) {
      this.searchTrie.addItem(item);
    }
  }
}
