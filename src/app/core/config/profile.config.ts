export interface ProjectSpec {
  id: string;
  title: string;
  tagline: string;
  description: string;
  technologies: string[];
  metrics: string;
  category: '3D & Graphics' | 'Fintech & Systems' | 'Design Systems' | 'Cloud & Enterprise';
  githubUrl?: string;
  liveUrl?: string;
  status: 'Production' | 'Live Demo' | 'Active Engine';
}

export interface SkillCategory {
  name: string;
  skills: { name: string; level: number }[];
}

export interface ProfileConfig {
  name: string;
  nickname: string;
  role: string;
  title: string;
  bioSummary: string;
  detailedIntro: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  contactEmail: string;
  experience: {
    role: string;
    organization: string;
    period: string;
    description: string;
    highlights: string[];
  }[];
  education: {
    degree: string;
    institution: string;
    period: string;
    details: string;
  }[];
  engineeringInterests: string[];
  projects: ProjectSpec[];
  skills: SkillCategory[];
}

export const PROFILE_DATA: ProfileConfig = {
  name: 'Ayyappa Rayudu',
  nickname: 'Abhi',
  role: 'Junior Software Engineer',
  title: 'Junior Software Engineer & Frontend Architect',
  bioSummary: 'Engineering luxury digital experiences combining modern Angular standalone architecture, real-time 3D WebGL graphics, tactile micro-interactions, and mathematical DSA optimizations.',
  detailedIntro: 'I am Ayyappa Rayudu, a Junior Software Engineer dedicated to pushing the technical boundaries of modern frontend systems. My focus centers on deep reactive state management using Angular Signals, GPU-accelerated WebGL rendering with Three.js, clean component design systems, and algorithmic efficiency in user interfaces.',
  location: 'India',
  linkedinUrl: 'https://www.linkedin.com/in/ayyapparayudu/',
  githubUrl: 'https://github.com/ayyapparayudu',
  contactEmail: 'ayyappa.rayudu.eng@gmail.com',
  experience: [
    {
      role: 'Junior Software Engineer',
      organization: 'Enterprise Frontend Engineering',
      period: '2024 — Present',
      description: 'Building high-velocity, reactive single-page applications, design systems, and data-intensive user interfaces using modern Angular and TypeScript.',
      highlights: [
        'Architected reusable standalone component libraries with WCAG AAA accessibility standards.',
        'Engineered high-frequency real-time event streaming components with OnPush change detection.',
        'Integrated Three.js WebGL scenes for interactive 3D product visualizations.'
      ]
    }
  ],
  education: [
    {
      degree: 'Bachelor of Technology in Computer Science & Engineering',
      institution: 'Technical University',
      period: 'Graduated',
      details: 'Focus on Data Structures & Algorithms, Computer Graphics, Software Architecture, and Distributed Systems.'
    }
  ],
  engineeringInterests: [
    'Angular Standalone & Zoneless Reactive Systems',
    'Three.js WebGL 2.0 & GLSL Shader Pipelines',
    'Token-Driven Multi-Theme Design Systems',
    'Algorithm-Optimized UI (Quadtrees, Tries, Virtual DOM Windowing)',
    'Micro-Interactions & Procedural Spatial Audio'
  ],
  projects: [
    {
      id: 'proj-1',
      title: 'Aetheria 3D Metaverse Hub',
      tagline: 'Procedural WebGL World & Interactive Spatial Canvas',
      description: 'An immersive 3D web application with real-time particle physics, spatial audio positioning, and WebGL custom GLSL shaders.',
      technologies: ['Three.js', 'Angular', 'GLSL Shaders', 'Web Audio API'],
      metrics: '120 FPS Rendering | <1.2s LCP',
      category: '3D & Graphics',
      githubUrl: 'https://github.com/ayyapparayudu',
      liveUrl: 'https://linkedin.com/in/ayyapparayudu',
      status: 'Live Demo'
    },
    {
      id: 'proj-2',
      title: 'Chronos Algorithmic Trading Suite',
      tagline: 'High-Frequency Real-Time Financial Visualization',
      description: 'Enterprise telemetry dashboard processing over 50,000 streaming ticks/second using custom Virtual DOM recycling and Quadtree spatial hashing.',
      technologies: ['Angular Signals', 'Web Workers', 'Quadtree DSA', 'Canvas2D'],
      metrics: '50k Events/sec | 0% Frame Drop',
      category: 'Fintech & Systems',
      githubUrl: 'https://github.com/ayyapparayudu',
      liveUrl: 'https://linkedin.com/in/ayyapparayudu',
      status: 'Production'
    },
    {
      id: 'proj-3',
      title: 'ABHI UI Design System & Component Foundry',
      tagline: 'Multi-Brand Tokenized UI Architecture',
      description: 'A headless, accessible design token engine powering 30+ components across Web, Mobile, and Desktop with dynamic CSS runtime variable compilation.',
      technologies: ['SCSS Tokens', 'Tailwind', 'WCAG 2.1 AAA', 'Angular Standalone'],
      metrics: '100% A11y | 0 Bundle Bloat',
      category: 'Design Systems',
      githubUrl: 'https://github.com/ayyapparayudu',
      liveUrl: 'https://linkedin.com/in/ayyapparayudu',
      status: 'Production'
    },
    {
      id: 'proj-4',
      title: 'Nexus Cloud Orchestrator',
      tagline: 'Distributed Infrastructure Command Center',
      description: 'Futuristic glassmorphism management console featuring interactive topological network graphs, latency heatmaps, and terminal telemetry.',
      technologies: ['Angular', 'RxJS', 'D3.js Topology', 'WebSockets'],
      metrics: '<30ms UI Latency | Real-time Sync',
      category: 'Cloud & Enterprise',
      githubUrl: 'https://github.com/ayyapparayudu',
      liveUrl: 'https://linkedin.com/in/ayyapparayudu',
      status: 'Active Engine'
    }
  ],
  skills: [
    {
      name: 'Frontend Core & Architecture',
      skills: [
        { name: 'Angular 22 Standalone', level: 98 },
        { name: 'TypeScript Strict Mode', level: 96 },
        { name: 'Angular Signals Reactivity', level: 95 },
        { name: 'Web Performance Optimization', level: 94 }
      ]
    },
    {
      name: '3D Graphics, WebGL & Canvas',
      skills: [
        { name: 'Three.js & WebGL 2.0', level: 92 },
        { name: 'Custom GLSL Shaders', level: 88 },
        { name: 'Canvas 2D Physics Pipelines', level: 93 },
        { name: 'Spatial Web Audio API', level: 90 }
      ]
    },
    {
      name: 'Design Systems & Styling',
      skills: [
        { name: 'Tailwind CSS & Token Architecture', level: 98 },
        { name: 'Advanced SCSS & CSS Variables', level: 99 },
        { name: 'Glassmorphism & Neomorphism', level: 96 },
        { name: 'Micro-Interactions & Spring Physics', level: 95 }
      ]
    },
    {
      name: 'Data Structures & Algorithms',
      skills: [
        { name: 'Trie Prefix Search Engine', level: 94 },
        { name: 'Spatial 2D Quadtree Partitioning', level: 91 },
        { name: 'LRU Cache Geometry Memoizer', level: 95 },
        { name: 'Sliding Window Virtual Scrolling', level: 96 }
      ]
    }
  ]
};
