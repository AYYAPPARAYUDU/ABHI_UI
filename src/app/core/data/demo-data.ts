/**
 * ABHI UI — Enterprise Demo Datasets for Component Foundry & Data Grids
 */

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: 'Principal Architect' | 'Staff Engineer' | 'Product Lead' | 'Security Ops' | 'ML Engineer' | 'Design Systems';
  department: 'Platform' | 'AI Core' | 'Cloud Infra' | 'Security' | 'Product';
  status: 'Active' | 'In Meeting' | 'Away' | 'Offline';
  lastActive: string;
  avatar: string;
}

export interface DemoCloudNode {
  id: string;
  name: string;
  region: string;
  cpu: number;
  memory: number;
  latency: number;
  uptime: string;
  status: 'Healthy' | 'Degraded' | 'Scaling';
}

export interface DemoOrderLedger {
  orderId: string;
  customer: string;
  amount: number;
  date: string;
  paymentMethod: 'Stripe Corporate' | 'Wire ACH' | 'Apple Pay' | 'Amex Centurion';
  status: 'Settled' | 'Pending' | 'Flagged' | 'Refunded';
}

export interface DemoTreeNode {
  id: string;
  label: string;
  type: 'folder' | 'file';
  icon: string;
  badge?: string;
  expanded?: boolean;
  children?: DemoTreeNode[];
}

export interface DemoKanbanTask {
  id: string;
  title: string;
  tag: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  assignee: string;
  avatar: string;
}

export interface DemoKanbanColumn {
  id: 'todo' | 'in-progress' | 'review' | 'done';
  title: string;
  accent: string;
  tasks: DemoKanbanTask[];
}

export const DEMO_USERS_TABLE: DemoUser[] = [
  { id: 'USR-101', name: 'Ayyappa Rayudu', email: 'ayyappa@abhi-ui.dev', role: 'Principal Architect', department: 'Platform', status: 'Active', lastActive: 'Just now', avatar: 'AR' },
  { id: 'USR-102', name: 'Elena Rostova', email: 'elena.r@abhi-ui.dev', role: 'Staff Engineer', department: 'AI Core', status: 'Active', lastActive: '2m ago', avatar: 'ER' },
  { id: 'USR-103', name: 'Marcus Vance', email: 'm.vance@abhi-ui.dev', role: 'Security Ops', department: 'Security', status: 'In Meeting', lastActive: '8m ago', avatar: 'MV' },
  { id: 'USR-104', name: 'Priya Nair', email: 'priya.n@abhi-ui.dev', role: 'Design Systems', department: 'Product', status: 'Active', lastActive: '14m ago', avatar: 'PN' },
  { id: 'USR-105', name: 'Liam O’Connor', email: 'liam.o@abhi-ui.dev', role: 'ML Engineer', department: 'AI Core', status: 'Away', lastActive: '42m ago', avatar: 'LO' },
  { id: 'USR-106', name: 'Sora Takahashi', email: 'sora.t@abhi-ui.dev', role: 'Staff Engineer', department: 'Cloud Infra', status: 'Active', lastActive: '1m ago', avatar: 'ST' },
  { id: 'USR-107', name: 'Nadia Al-Mansoor', email: 'nadia.m@abhi-ui.dev', role: 'Product Lead', department: 'Product', status: 'In Meeting', lastActive: '19m ago', avatar: 'NA' },
  { id: 'USR-108', name: 'Devon Brooks', email: 'devon.b@abhi-ui.dev', role: 'Security Ops', department: 'Security', status: 'Active', lastActive: '5m ago', avatar: 'DB' },
  { id: 'USR-109', name: 'Clara Lindqvist', email: 'clara.l@abhi-ui.dev', role: 'Design Systems', department: 'Platform', status: 'Offline', lastActive: '3h ago', avatar: 'CL' },
  { id: 'USR-110', name: 'Vikramjit Singh', email: 'vikram.s@abhi-ui.dev', role: 'Staff Engineer', department: 'Cloud Infra', status: 'Active', lastActive: '4m ago', avatar: 'VS' },
  { id: 'USR-111', name: 'Hannah Kim', email: 'hannah.k@abhi-ui.dev', role: 'ML Engineer', department: 'AI Core', status: 'Away', lastActive: '1h ago', avatar: 'HK' },
  { id: 'USR-112', name: 'Mateo Silva', email: 'mateo.s@abhi-ui.dev', role: 'Product Lead', department: 'Platform', status: 'Active', lastActive: '11m ago', avatar: 'MS' }
];

export const DEMO_CLOUD_NODES: DemoCloudNode[] = [
  { id: 'CLD-US-E1', name: 'nexus-edge-alpha', region: 'us-east-1 (N. Virginia)', cpu: 42, memory: 61, latency: 11, uptime: '99.998%', status: 'Healthy' },
  { id: 'CLD-US-W2', name: 'nexus-gpu-inference', region: 'us-west-2 (Oregon)', cpu: 84, memory: 78, latency: 24, uptime: '99.985%', status: 'Scaling' },
  { id: 'CLD-EU-C1', name: 'sovereign-vault-eu', region: 'eu-central-1 (Frankfurt)', cpu: 36, memory: 52, latency: 18, uptime: '99.999%', status: 'Healthy' },
  { id: 'CLD-AP-S1', name: 'hyd-telemetry-core', region: 'ap-south-1 (Hyderabad)', cpu: 58, memory: 64, latency: 9, uptime: '99.994%', status: 'Healthy' },
  { id: 'CLD-AP-NE1', name: 'tokyo-mesh-relay', region: 'ap-northeast-1 (Tokyo)', cpu: 91, memory: 88, latency: 47, uptime: '99.910%', status: 'Degraded' },
  { id: 'CLD-EU-W2', name: 'london-fin-ledger', region: 'eu-west-2 (London)', cpu: 29, memory: 44, latency: 14, uptime: '99.997%', status: 'Healthy' },
  { id: 'CLD-SA-E1', name: 'sp-gateway-edge', region: 'sa-east-1 (São Paulo)', cpu: 63, memory: 59, latency: 38, uptime: '99.972%', status: 'Healthy' },
  { id: 'CLD-CA-C1', name: 'montreal-vector-db', region: 'ca-central-1 (Montreal)', cpu: 72, memory: 81, latency: 21, uptime: '99.990%', status: 'Scaling' }
];

export const DEMO_ORDERS_LEDGER: DemoOrderLedger[] = [
  { orderId: 'ORD-9841', customer: 'Stripe Enterprise', amount: 14800.00, date: '2026-11-27 10:42', paymentMethod: 'Wire ACH', status: 'Settled' },
  { orderId: 'ORD-9840', customer: 'Linear Labs Inc.', amount: 4290.50, date: '2026-11-27 09:18', paymentMethod: 'Stripe Corporate', status: 'Settled' },
  { orderId: 'ORD-9839', customer: 'Vercel Cloud Ops', amount: 8750.00, date: '2026-11-26 22:05', paymentMethod: 'Amex Centurion', status: 'Pending' },
  { orderId: 'ORD-9838', customer: 'Anthropic Research', amount: 32400.00, date: '2026-11-26 18:30', paymentMethod: 'Wire ACH', status: 'Settled' },
  { orderId: 'ORD-9837', customer: 'Raycast Systems', amount: 1240.00, date: '2026-11-26 15:11', paymentMethod: 'Apple Pay', status: 'Settled' },
  { orderId: 'ORD-9836', customer: 'Chronos FinTech', amount: 6120.75, date: '2026-11-26 11:47', paymentMethod: 'Stripe Corporate', status: 'Flagged' },
  { orderId: 'ORD-9835', customer: 'Supabase Studio', amount: 5400.00, date: '2026-11-25 19:22', paymentMethod: 'Wire ACH', status: 'Settled' },
  { orderId: 'ORD-9834', customer: 'Figma Design Org', amount: 980.00, date: '2026-11-25 14:09', paymentMethod: 'Apple Pay', status: 'Refunded' },
  { orderId: 'ORD-9833', customer: 'Datadog Telemetry', amount: 19500.00, date: '2026-11-25 08:55', paymentMethod: 'Amex Centurion', status: 'Settled' },
  { orderId: 'ORD-9832', customer: 'Cloudflare Workers', amount: 7320.00, date: '2026-11-24 21:14', paymentMethod: 'Stripe Corporate', status: 'Pending' }
];

export const DEMO_TREE_NODES: DemoTreeNode[] = [
  {
    id: 'root-src',
    label: 'nexus-app/src',
    type: 'folder',
    icon: '📁',
    expanded: true,
    children: [
      {
        id: 'dir-core',
        label: 'app/core',
        type: 'folder',
        icon: '📁',
        expanded: true,
        children: [
          { id: 'file-theme', label: 'theme.service.ts', type: 'file', icon: '⚡', badge: 'NG22' },
          { id: 'file-auth', label: 'auth.service.ts', type: 'file', icon: '🔐', badge: 'Guard' },
          { id: 'file-demo', label: 'demo-data.ts', type: 'file', icon: '📊', badge: 'Data' }
        ]
      },
      {
        id: 'dir-ui',
        label: 'app/primitives',
        type: 'folder',
        icon: '📁',
        expanded: true,
        children: [
          { id: 'file-btn', label: 'magnetic-button.ts', type: 'file', icon: '🔘', badge: '1.2kB' },
          { id: 'file-grid', label: 'quantum-table.ts', type: 'file', icon: '📋', badge: '2.4kB' },
          { id: 'file-modal', label: 'spatial-modal.ts', type: 'file', icon: '🪟', badge: '1.6kB' }
        ]
      },
      { id: 'file-styles', label: 'styles.scss', type: 'file', icon: '🎨', badge: 'Tokens' }
    ]
  }
];

export const DEMO_KANBAN_TASKS: DemoKanbanColumn[] = [
  {
    id: 'todo',
    title: 'Backlog / Todo',
    accent: '#94a3b8',
    tasks: [
      { id: 'TSK-201', title: 'Add keyboard arrow nav to Tree Explorer', tag: 'A11y', priority: 'High', assignee: 'Priya Nair', avatar: 'PN' },
      { id: 'TSK-202', title: 'Export Figma design tokens JSON', tag: 'Tokens', priority: 'Medium', assignee: 'Clara Lindqvist', avatar: 'CL' }
    ]
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    accent: '#00f5d4',
    tasks: [
      { id: 'TSK-198', title: 'Virtual scroll for 10k-row Data Grid', tag: 'Perf', priority: 'Critical', assignee: 'Ayyappa Rayudu', avatar: 'AR' },
      { id: 'TSK-199', title: 'WebGL shader fallback for low-GPU', tag: '3D Core', priority: 'High', assignee: 'Elena Rostova', avatar: 'ER' }
    ]
  },
  {
    id: 'review',
    title: 'In Review',
    accent: '#d4af37',
    tasks: [
      { id: 'TSK-195', title: 'WCAG AA contrast audit on Nordic theme', tag: 'Audit', priority: 'High', assignee: 'Marcus Vance', avatar: 'MV' }
    ]
  },
  {
    id: 'done',
    title: 'Shipped',
    accent: '#10b981',
    tasks: [
      { id: 'TSK-190', title: 'Standalone Signal-based Theme Engine', tag: 'Core', priority: 'Critical', assignee: 'Sora Takahashi', avatar: 'ST' },
      { id: 'TSK-191', title: 'Bootstrap-style Gallery Preview Grid', tag: 'Foundry', priority: 'Medium', assignee: 'Ayyappa Rayudu', avatar: 'AR' }
    ]
  }
];
