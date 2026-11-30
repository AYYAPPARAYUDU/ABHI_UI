export interface ComponentSpec {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  defaultProps: {
    label: string;
    variant: string;
    size: 'sm' | 'md' | 'lg';
    disabled: boolean;
    loading: boolean;
    borderRadius: number;
    elevation: number;
    primaryColor: string;
    textColor: string;
  };
  codeTs: string;
  codeHtml: string;
  codeScss: string;
  apiDocs: {
    prop: string;
    type: string;
    default: string;
    desc: string;
  }[];
  accessibility: {
    ariaRole: string;
    keyboard: string;
    wcag: string;
  };
}

export interface CategoryGroup {
  id: string;
  name: string;
  icon: string;
  count: number;
  components: ComponentSpec[];
}

export const COMPONENT_CATALOG: CategoryGroup[] = [
  {
    id: 'buttons',
    name: 'Buttons & Actions',
    icon: '🔘',
    count: 8,
    components: [
      {
        id: 'btn-magnetic',
        name: 'Magnetic Proximity Button',
        category: 'Buttons & Actions',
        tagline: 'Cursor-attracted micro-interaction with physical spring damping.',
        description: 'Calculates dynamic distance vector offsets from the cursor position to gently attract the button towards the mouse pointer.',
        defaultProps: {
          label: 'Magnetic Pulse Action',
          variant: 'magnetic',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 2,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `@Component({
  selector: 'app-magnetic-button',
  standalone: true,
  templateUrl: './magnetic-button.html',
  styleUrl: './magnetic-button.scss'
})
export class MagneticButtonComponent {
  x = 0; y = 0;
  onMove(e: MouseEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.x = (e.clientX - (r.left + r.width / 2)) * 0.35;
    this.y = (e.clientY - (r.top + r.height / 2)) * 0.35;
  }
  onLeave(): void { this.x = 0; this.y = 0; }
}`,
        codeHtml: `<button 
  class="magnetic-btn" 
  (mousemove)="onMove($event)" 
  (mouseleave)="onLeave()" 
  [style.transform]="'translate(' + x + 'px, ' + y + 'px)'">
  <span class="dot"></span>
  <span>{{ label }}</span>
</button>`,
        codeScss: `.magnetic-btn {
  padding: 0.85rem 1.8rem;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid var(--accent-primary);
  color: #fff;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.15s cubic-bezier(0.16, 1, 0.3, 1);
}`,
        apiDocs: [
          { prop: '@Input() label', type: 'string', default: "'Action'", desc: 'Visible button text content' },
          { prop: '@Input() intensity', type: 'number', default: '0.35', desc: 'Magnetic pull strength ratio' },
          { prop: '@Output() action', type: 'EventEmitter<void>', default: '-', desc: 'Dispatched on click event' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'Space & Enter trigger action',
          wcag: 'Meets WCAG 2.1 AAA target size requirements'
        }
      },
      {
        id: 'btn-burst',
        name: 'Confetti Particle Burst Button',
        category: 'Buttons & Actions',
        tagline: 'High-velocity celebratory particle physics on trigger.',
        description: 'Triggers multi-colored physics-calculated particle trajectories with synthesized acoustic audio chime.',
        defaultProps: {
          label: 'Explode Confetti',
          variant: 'burst',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 3,
          primaryColor: '#00f5d4',
          textColor: '#0a0b0e'
        },
        codeTs: `confetti({
  particleCount: 75,
  spread: 70,
  origin: { x: 0.5, y: 0.5 },
  colors: ['#d4af37', '#00f5d4', '#00ffff', '#f72585']
});`,
        codeHtml: `<button class="burst-btn" (click)="fire($event)">
  <span>🎉</span>
  <span>{{ label }}</span>
</button>`,
        codeScss: `.burst-btn {
  padding: 0.85rem 1.8rem;
  border-radius: 9999px;
  background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
  color: var(--accent-contrast);
  font-weight: 800;
  border: none;
  box-shadow: 0 0 25px var(--accent-glow);
}`,
        apiDocs: [
          { prop: '@Input() particleCount', type: 'number', default: '75', desc: 'Number of confetti particles emitted' },
          { prop: '@Input() spread', type: 'number', default: '70', desc: 'Angular cone spread of discharge' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'Activates via Space / Enter',
          wcag: 'Complies with prefers-reduced-motion media query'
        }
      },
      {
        id: 'btn-cyber',
        name: 'Cyberpunk 2099 Glitch Button',
        category: 'Buttons & Actions',
        tagline: 'High-energy electric neon with polygon clip-path bevel.',
        description: 'Futuristic HUD button featuring 45-degree corner chamfers, neon borders, and cyber scanline states.',
        defaultProps: {
          label: 'CYBER_TRANSMIT',
          variant: 'cyber',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 0,
          elevation: 2,
          primaryColor: '#00ffff',
          textColor: '#00ffff'
        },
        codeTs: `@Component({
  selector: 'app-cyber-button',
  standalone: true,
  template: \`<button class="cyber-btn">{{ label }}</button>\`
})`,
        codeHtml: `<button class="cyber-btn">
  <span class="cyber-tag">SYS_EXEC</span>
  <span class="cyber-label">{{ label }}</span>
</button>`,
        codeScss: `.cyber-btn {
  padding: 0.75rem 1.6rem;
  background: #08090f;
  border: 1px solid #00ffff;
  color: #00ffff;
  font-family: monospace;
  font-weight: 700;
  clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
}`,
        apiDocs: [
          { prop: '@Input() label', type: 'string', default: "'CYBER_TRANSMIT'", desc: 'Uppercase terminal prompt' },
          { prop: '@Input() tag', type: 'string', default: "'SYS_EXEC'", desc: 'Prefix status tag' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'High-contrast focus ring active on Tab',
          wcag: 'Exceeds 7:1 contrast ratio against dark obsidian'
        }
      },
      {
        id: 'btn-liquid',
        name: 'Liquid Gooey Morph Button',
        category: 'Buttons & Actions',
        tagline: 'Smooth SVG gradient fill sweeping across satin glass.',
        description: 'A multi-stop chromatic liquid gradient layer that expands horizontally across the button surface upon hover.',
        defaultProps: {
          label: 'Liquid Morph',
          variant: 'liquid',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 30,
          elevation: 1,
          primaryColor: '#f72585',
          textColor: '#ffffff'
        },
        codeTs: `// Liquid Morph Standalone Component`,
        codeHtml: `<button class="liquid-btn">
  <span class="liquid-bg"></span>
  <span class="liquid-label">{{ label }}</span>
</button>`,
        codeScss: `.liquid-bg {
  position: absolute; inset: 0;
  background: linear-gradient(90deg, #ff007f, #7928ca, #00f0ff);
  transform: scaleX(0); transform-origin: left;
  transition: transform 0.4s ease;
}`,
        apiDocs: [
          { prop: '@Input() gradient', type: 'string', default: 'linear-gradient(...)', desc: 'CSS liquid gradient' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'Standard button keyboard semantics',
          wcag: 'Text contrast guaranteed on dark glass base'
        }
      },
      {
        id: 'btn-push3d',
        name: '3D Isometric Physical Push Button',
        category: 'Buttons & Actions',
        tagline: 'Physical 3D block that sinks into the plane on press.',
        description: 'Employs a physical bottom border bevel and box-shadow that translates on active mousedown to simulate a tactile physical button.',
        defaultProps: {
          label: 'PHYSICAL PUSH',
          variant: 'push3d',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 14,
          elevation: 3,
          primaryColor: '#d4af37',
          textColor: '#0a0b0e'
        },
        codeTs: `// 3D Isometric Physical Push Component`,
        codeHtml: `<button class="push-3d-btn">{{ label }}</button>`,
        codeScss: `.push-3d-btn {
  transform: translateY(-4px);
  box-shadow: 0 6px 0 rgba(0,0,0,0.4), 0 10px 20px rgba(0,0,0,0.4);
}
.push-3d-btn:active {
  transform: translateY(2px);
  box-shadow: 0 0 0 rgba(0,0,0,0.4), 0 4px 10px rgba(0,0,0,0.4);
}`,
        apiDocs: [
          { prop: '@Input() depth', type: 'number', default: '6', desc: 'Depth of isometric bevel in pixels' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'Enter/Space applies active physical translation',
          wcag: 'Provides immediate visual state feedback'
        }
      },
      {
        id: 'btn-conic',
        name: 'Conic Aura Rotating Border Button',
        category: 'Buttons & Actions',
        tagline: 'Continuous spinning holographic border aura.',
        description: 'Rotates an energetic conic gradient behind an inner dark core to generate a vibrant, living border glow.',
        defaultProps: {
          label: 'Spinning Aura',
          variant: 'conic',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 2,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `// Conic Aura Button Component`,
        codeHtml: `<button class="conic-aura-btn">
  <span class="aura-spinner"></span>
  <span class="aura-inner">{{ label }}</span>
</button>`,
        codeScss: `.aura-spinner {
  position: absolute; inset: -150%;
  background: conic-gradient(from 0deg, transparent 0deg, var(--accent-primary) 120deg, var(--cyber-cyan) 240deg, transparent 360deg);
  animation: rotateAura 3s linear infinite;
}`,
        apiDocs: [
          { prop: '@Input() speed', type: 'string', default: "'3s'", desc: 'Aura rotation cycle duration' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'Standard button focus and activation',
          wcag: 'Inner background maintains AA text contrast'
        }
      },
      {
        id: 'btn-neon',
        name: 'Glass Neon Pulse Pill',
        category: 'Buttons & Actions',
        tagline: 'Frosted glass with dynamic specular breathing glow ring.',
        description: 'Backdrop-filter blur pill button featuring a rhythmic pulsing aura and specular gradient sheen.',
        defaultProps: {
          label: 'Quantum Sync',
          variant: 'neon',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 2,
          primaryColor: '#7928ca',
          textColor: '#ffffff'
        },
        codeTs: `// Glass Neon Pulse Pill Component`,
        codeHtml: `<button class="neon-pill-btn">
  <span class="pulse-ring"></span>
  <span>{{ label }}</span>
</button>`,
        codeScss: `.neon-pill-btn {
  padding: 0.8rem 1.8rem; border-radius: 9999px;
  background: rgba(121, 40, 202, 0.15);
  border: 1px solid #7928ca; color: #fff;
  box-shadow: 0 0 20px rgba(121, 40, 202, 0.4);
}`,
        apiDocs: [
          { prop: '@Input() glowColor', type: 'string', default: "'#7928ca'", desc: 'Color of pulsating neon halo' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'Full keyboard tab navigation with high-vis focus ring',
          wcag: 'Meets WCAG 2.1 AA requirements'
        }
      },
      {
        id: 'btn-neomorphic',
        name: 'Soft Neomorphic Concave Button',
        category: 'Buttons & Actions',
        tagline: 'Dual directional specular shadows extruded from obsidian base.',
        description: 'Simulates extruded dark plastic with opposing light and dark drop shadows, transitioning to concave inset on active state.',
        defaultProps: {
          label: 'Extruded Core',
          variant: 'neomorphic',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 3,
          primaryColor: '#d4af37',
          textColor: '#e2e8f0'
        },
        codeTs: `// Neomorphic Button Component`,
        codeHtml: `<button class="neo-btn">{{ label }}</button>`,
        codeScss: `.neo-btn {
  padding: 0.85rem 1.8rem; border-radius: 16px;
  background: #14161f; color: #e2e8f0; font-weight: 600;
  box-shadow: 6px 6px 16px #0b0c12, -6px -6px 16px #1d202c;
}`,
        apiDocs: [
          { prop: '@Input() inset', type: 'boolean', default: 'false', desc: 'Forces concave pressed state' }
        ],
        accessibility: {
          ariaRole: 'role="button"',
          keyboard: 'Active on Enter/Space',
          wcag: 'Contrast ratio meets minimum for dark theme primitives'
        }
      }
    ]
  },
  {
    id: 'inputs',
    name: 'Form Controls & Inputs',
    icon: '📝',
    count: 5,
    components: [
      {
        id: 'inp-otp',
        name: '4-Digit Segmented OTP Input',
        category: 'Form Controls & Inputs',
        tagline: 'Auto-advancing verification code boxes with numeric sanitization.',
        description: 'Auto-focuses next input on typing, supports backspace chaining, and pastes clipboard codes seamlessly.',
        defaultProps: {
          label: 'Verification Code',
          variant: 'otp',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 10,
          elevation: 1,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `onOtpInput(e: Event, idx: number): void {
  const input = e.target as HTMLInputElement;
  if (input.value && idx < 3) {
    (input.nextElementSibling as HTMLInputElement)?.focus();
  }
}`,
        codeHtml: `<div class="otp-stage">
  @for (d of [0, 1, 2, 3]; track d) {
    <input maxlength="1" class="otp-box" (input)="onOtpInput($event, d)" />
  }
</div>`,
        codeScss: `.otp-box {
  width: 48px; height: 56px; border-radius: 10px;
  background: rgba(255,255,255,0.05); border: 1px solid var(--border-subtle);
  color: var(--accent-primary); font-size: 1.4rem; text-align: center;
}`,
        apiDocs: [
          { prop: '@Input() length', type: 'number', default: '4', desc: 'Number of digit boxes' },
          { prop: '@Output() complete', type: 'EventEmitter<string>', default: '-', desc: 'Emitted when all digits are filled' }
        ],
        accessibility: {
          ariaRole: 'input[type="text"][inputmode="numeric"]',
          keyboard: 'Arrow Left/Right navigation and Backspace chaining',
          wcag: 'ARIA label attached to each segmented cell'
        }
      },
      {
        id: 'inp-slider',
        name: 'Fluid Range Slider with Value Bubble',
        category: 'Form Controls & Inputs',
        tagline: 'Custom track gradient with real-time numeric output bubble.',
        description: 'Hardware-accelerated input range with dynamic specular thumb and reactive output tooltip.',
        defaultProps: {
          label: 'Threshold Scale',
          variant: 'slider',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 6,
          elevation: 1,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `sliderVal = signal<number>(68);`,
        codeHtml: `<div class="slider-stage">
  <div class="slider-val-bubble font-mono">Value: {{ sliderVal() }}%</div>
  <input type="range" min="0" max="100" [(ngModel)]="sliderVal" class="fluid-slider" />
</div>`,
        codeScss: `.fluid-slider { width: 100%; accent-color: var(--accent-primary); }`,
        apiDocs: [
          { prop: '@Input() min', type: 'number', default: '0', desc: 'Minimum range value' },
          { prop: '@Input() max', type: 'number', default: '100', desc: 'Maximum range value' }
        ],
        accessibility: {
          ariaRole: 'role="slider"',
          keyboard: 'Arrow keys increment/decrement by step',
          wcag: 'aria-valuenow and aria-valuemax populated'
        }
      },
      {
        id: 'inp-floating',
        name: '3D Floating Glass Text Input',
        category: 'Form Controls & Inputs',
        tagline: 'Smooth floating placeholder with neon focus border.',
        description: 'Clean input field with CSS `:focus` and `:not(:placeholder-shown)` floating label mechanics and specular glow rings.',
        defaultProps: {
          label: 'Sovereign Protocol Key',
          variant: 'floating',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 12,
          elevation: 1,
          primaryColor: '#00ffff',
          textColor: '#ffffff'
        },
        codeTs: `// Floating Glass Input Component`,
        codeHtml: `<div class="floating-input-wrap">
  <input type="text" placeholder=" " required class="floating-input" />
  <label class="floating-label">{{ label }}</label>
</div>`,
        codeScss: `.floating-input:focus ~ .floating-label {
  top: 6px; font-size: 0.68rem; color: var(--accent-primary);
}`,
        apiDocs: [
          { prop: '@Input() label', type: 'string', default: "'Label'", desc: 'Floating label text' }
        ],
        accessibility: {
          ariaRole: 'role="textbox"',
          keyboard: 'Tab focusable with high-contrast active ring',
          wcag: 'Visible persistent label in both empty and filled states'
        }
      },
      {
        id: 'inp-toggle',
        name: 'Cyberpunk Toggle Switch',
        category: 'Form Controls & Inputs',
        tagline: 'Sliding neon switch with electric micro-state indicator.',
        description: 'Bistable hardware-style toggle with sliding thumb, dynamic neon track illumination, and click audio feedback.',
        defaultProps: {
          label: 'Neural Accelerator',
          variant: 'toggle',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 1,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `checked = signal<boolean>(true);`,
        codeHtml: `<label class="cyber-switch">
  <input type="checkbox" [checked]="checked()" (change)="checked.set(!checked())" />
  <span class="cyber-track"></span>
  <span class="switch-label">{{ label }}</span>
</label>`,
        codeScss: `.cyber-track {
  width: 48px; height: 26px; border-radius: 9999px;
  background: rgba(255,255,255,0.1); border: 1px solid var(--border-subtle);
  transition: all 0.25s ease;
}`,
        apiDocs: [
          { prop: '@Input() checked', type: 'boolean', default: 'false', desc: 'Active switch state' },
          { prop: '@Output() toggle', type: 'EventEmitter<boolean>', default: '-', desc: 'Dispatched on state change' }
        ],
        accessibility: {
          ariaRole: 'role="switch"',
          keyboard: 'Space triggers state toggle',
          wcag: 'aria-checked correctly bound'
        }
      },
      {
        id: 'inp-tags',
        name: 'Quantum Tag Chip Multi-Select',
        category: 'Form Controls & Inputs',
        tagline: 'Dynamic dismissable badges with keyboard token entry.',
        description: 'Multi-chip input field supporting inline tag creation, keyboard backspace deletion, and colored glowing chips.',
        defaultProps: {
          label: 'Tech Stack Tokens',
          variant: 'tags',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 8,
          elevation: 1,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `tags = signal<string[]>(['Angular 22', 'Three.js', 'TypeScript']);`,
        codeHtml: `<div class="tag-box">
  @for (tag of tags(); track tag) {
    <span class="tag-chip">{{ tag }} ✕</span>
  }
</div>`,
        codeScss: `.tag-chip {
  padding: 0.25rem 0.65rem; border-radius: 9999px;
  background: rgba(212, 175, 55, 0.15); border: 1px solid var(--accent-primary);
  font-size: 0.78rem; font-weight: 600;
}`,
        apiDocs: [
          { prop: '@Input() tags', type: 'string[]', default: '[]', desc: 'Initial token items' }
        ],
        accessibility: {
          ariaRole: 'role="listbox"',
          keyboard: 'Backspace deletes last chip, Enter adds new token',
          wcag: 'Each chip has unique accessible label'
        }
      },
      {
        id: 'inp-dropzone',
        name: 'Interactive File Dropzone',
        category: 'Form Controls & Inputs',
        tagline: 'Drag-and-drop upload surface with MIME validation & file queue.',
        description: 'Accepts drag-over events or native file picker selection with instant file size formatting and progress indicator.',
        defaultProps: {
          label: 'Drop assets or click to browse',
          variant: 'dropzone',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 12,
          elevation: 1,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `onDrop(e: DragEvent): void { e.preventDefault(); this.files.set(Array.from(e.dataTransfer?.files || [])); }`,
        codeHtml: `<div class="dropzone" (dragover)="$event.preventDefault()" (drop)="onDrop($event)">
  <span>{{ label }}</span>
</div>`,
        codeScss: `.dropzone { border: 1.5px dashed var(--border-subtle); border-radius: 12px; padding: 1.25rem; text-align: center; }`,
        apiDocs: [
          { prop: '@Input() accept', type: 'string', default: "'*/*'", desc: 'Allowed MIME types' },
          { prop: '@Output() filesSelected', type: 'EventEmitter<File[]>', default: '-', desc: 'Emits dropped files' }
        ],
        accessibility: {
          ariaRole: 'role="button" aria-label="Upload files"',
          keyboard: 'Enter or Space opens native file dialog',
          wcag: 'Provides clear focus indicator and status announcement'
        }
      }
    ]
  },
  {
    id: 'navigation',
    name: 'Navigation & Docks',
    icon: '🧭',
    count: 4,
    components: [
      {
        id: 'nav-radial',
        name: 'Radial Spring Action Menu',
        category: 'Navigation & Docks',
        tagline: 'Expands action icons in a polar-coordinate circular arc.',
        description: 'Center trigger button that fans out satellite icon triggers via trigonometric polar offsets with spring easing.',
        defaultProps: {
          label: 'Radial Hub',
          variant: 'radial',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 3,
          primaryColor: '#d4af37',
          textColor: '#0a0b0e'
        },
        codeTs: `isOpen = signal<boolean>(false);
toggle() { this.isOpen.update(v => !v); }`,
        codeHtml: `<div class="radial-stage">
  <div class="radial-center-btn" (click)="toggle()">+</div>
  @if (isOpen()) {
    <div class="radial-arc-item item-1">🌐</div>
    <div class="radial-arc-item item-2">⚡</div>
    <div class="radial-arc-item item-3">💎</div>
    <div class="radial-arc-item item-4">🚀</div>
  }
</div>`,
        codeScss: `.radial-arc-item.item-1 { transform: translate(0, -60px); }
.radial-arc-item.item-2 { transform: translate(60px, 0); }`,
        apiDocs: [
          { prop: '@Input() radius', type: 'number', default: '60', desc: 'Radial arc radius in pixels' },
          { prop: '@Output() select', type: 'EventEmitter<string>', default: '-', desc: 'Dispatched when node is selected' }
        ],
        accessibility: {
          ariaRole: 'role="menu"',
          keyboard: 'ESC closes menu, Arrow keys cycle nodes',
          wcag: 'aria-expanded state correctly bound'
        }
      },
      {
        id: 'nav-segmented',
        name: 'Segmented Glass Tab Bar',
        category: 'Navigation & Docks',
        tagline: 'Sliding active pill indicator with inertia.',
        description: 'Multi-option pill control with smooth spring active background transition.',
        defaultProps: {
          label: 'Tab Selector',
          variant: 'segmented',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 1,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `activeTab = signal<number>(0);`,
        codeHtml: `<div class="segmented-bar">
  <button [class.active]="activeTab() === 0" (click)="activeTab.set(0)">Daily</button>
  <button [class.active]="activeTab() === 1" (click)="activeTab.set(1)">Weekly</button>
  <button [class.active]="activeTab() === 2" (click)="activeTab.set(2)">Monthly</button>
</div>`,
        codeScss: `.segmented-bar {
  display: flex; background: rgba(0,0,0,0.3);
  padding: 0.3rem; border-radius: 9999px;
}`,
        apiDocs: [
          { prop: '@Input() options', type: 'string[]', default: "['Daily', 'Weekly']", desc: 'List of tab labels' }
        ],
        accessibility: {
          ariaRole: 'role="tablist"',
          keyboard: 'Arrow Left/Right to switch active tab',
          wcag: 'aria-selected bound to active option'
        }
      },
      {
        id: 'nav-dock',
        name: 'macOS Parabolic Floating Dock',
        category: 'Navigation & Docks',
        tagline: 'Cursor proximity scales adjacent icons with Gaussian curve.',
        description: 'Dock items dynamically scale based on Gaussian distribution distance from the mouse pointer.',
        defaultProps: {
          label: 'Floating Dock',
          variant: 'dock',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 24,
          elevation: 3,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `// Parabolic Dock Component`,
        codeHtml: `<div class="parabolic-dock">
  <button class="dock-node">🚀</button>
  <button class="dock-node">💎</button>
  <button class="dock-node">⚡</button>
  <button class="dock-node">⚙️</button>
</div>`,
        codeScss: `.parabolic-dock {
  display: flex; gap: 12px; padding: 10px 18px;
  background: rgba(14, 17, 27, 0.85); backdrop-filter: blur(20px);
  border-radius: 24px; border: 1px solid rgba(255,255,255,0.1);
}`,
        apiDocs: [
          { prop: '@Input() maxScale', type: 'number', default: '1.4', desc: 'Maximum hover magnification factor' }
        ],
        accessibility: {
          ariaRole: 'role="toolbar"',
          keyboard: 'Tab and arrow keys cycle through dock items',
          wcag: 'Focus ring indicators on all dock nodes'
        }
      },
      {
        id: 'nav-breadcrumb',
        name: 'Glass Slash Breadcrumb Hierarchy',
        category: 'Navigation & Docks',
        tagline: 'Deep route path navigation with neon active terminus.',
        description: 'Hierarchical navigation path with angled holographic dividers and collapsible overflow for compact viewports.',
        defaultProps: {
          label: 'Breadcrumb Path',
          variant: 'breadcrumb',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 8,
          elevation: 1,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `// Breadcrumb Component`,
        codeHtml: `<nav class="glass-breadcrumb">
  <span>Workspace</span>
  <span class="slash">/</span>
  <span>Foundry</span>
  <span class="slash">/</span>
  <span class="active">Buttons</span>
</nav>`,
        codeScss: `.glass-breadcrumb {
  display: flex; gap: 8px; font-size: 0.85rem; color: #94a3b8;
}
.slash { color: var(--accent-primary); opacity: 0.7; }
.active { color: #fff; font-weight: 600; }`,
        apiDocs: [
          { prop: '@Input() items', type: 'string[]', default: '[]', desc: 'Hierarchical route path names' }
        ],
        accessibility: {
          ariaRole: 'role="navigation" aria-label="Breadcrumb"',
          keyboard: 'Standard hyperlink navigation',
          wcag: 'aria-current="page" on the terminal link'
        }
      }
    ]
  },
  {
    id: 'cards',
    name: 'Cards & Content Surfaces',
    icon: '🎴',
    count: 4,
    components: [
      {
        id: 'crd-parallax',
        name: '3D Holographic Parallax Card',
        category: 'Cards & Content Surfaces',
        tagline: 'Real-time mouse tilt geometry with specular glare sheen.',
        description: 'Computes X/Y 3D rotation angles and glare sheen positioning in response to cursor movement across the card surface.',
        defaultProps: {
          label: 'Holographic Asset Card',
          variant: 'parallax',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 20,
          elevation: 3,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `// 3D Parallax Card Component`,
        codeHtml: `<div class="tilt-card" (mousemove)="onTilt($event)" (mouseleave)="onReset()">
  <div class="glare-layer" [style.background]="glareStyle"></div>
  <div class="card-content">
    <h3>{{ label }}</h3>
    <p>Spatial interaction engineering showcase.</p>
  </div>
</div>`,
        codeScss: `.tilt-card {
  transform-style: preserve-3d;
  transition: transform 0.15s ease-out;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(15, 20, 32, 0.7);
  backdrop-filter: blur(20px);
}`,
        apiDocs: [
          { prop: '@Input() maxTilt', type: 'number', default: '15', desc: 'Maximum tilt angle in degrees' }
        ],
        accessibility: {
          ariaRole: 'role="article"',
          keyboard: 'Accessible via Tab focus with high-contrast indicator',
          wcag: 'Parallax disabled when prefers-reduced-motion is active'
        }
      },
      {
        id: 'crd-terminal',
        name: 'Embedded CLI Interactive Terminal Card',
        category: 'Cards & Content Surfaces',
        tagline: 'Live command-line console with syntax highlighted streams.',
        description: 'Authentic developer terminal card featuring macOS-style window controls, status bar, and streaming log simulation.',
        defaultProps: {
          label: 'Kernel Terminal',
          variant: 'terminal',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 14,
          elevation: 2,
          primaryColor: '#10b981',
          textColor: '#ffffff'
        },
        codeTs: `// Interactive Terminal Card`,
        codeHtml: `<div class="cli-card">
  <div class="cli-bar">
    <div class="dots"><span class="r"></span><span class="y"></span><span class="g"></span></div>
    <div class="cli-title">bash — abhi-ui@v2.4</div>
  </div>
  <div class="cli-body font-mono">
    <p class="txt-g">$ abhi deploy --target=production</p>
    <p class="txt-muted">[INFO] Bundling Angular standalone modules...</p>
    <p class="txt-cyan">[SUCCESS] Deployed in 340ms.</p>
  </div>
</div>`,
        codeScss: `.cli-card {
  border-radius: 14px; background: #08090f; border: 1px solid #1e293b;
  box-shadow: 0 10px 30px rgba(0,0,0,0.5);
}`,
        apiDocs: [
          { prop: '@Input() prompt', type: 'string', default: "'$ '", desc: 'Terminal command prefix' }
        ],
        accessibility: {
          ariaRole: 'role="region" aria-label="Terminal"',
          keyboard: 'Scrollable via keyboard arrow keys',
          wcag: 'WCAG AAA color contrast on terminal output'
        }
      },
      {
        id: 'crd-pricing',
        name: 'Enterprise Tier Subscription Card',
        category: 'Cards & Content Surfaces',
        tagline: 'High-converting SaaS pricing card with glowing badge.',
        description: 'Clean product card with highlighted feature checklist, price metric, and radiant gradient accent boundary.',
        defaultProps: {
          label: 'Sovereign Pro Tier',
          variant: 'pricing',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 18,
          elevation: 3,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `// Pricing Card Component`,
        codeHtml: `<div class="tier-card featured">
  <div class="tier-badge">RECOMMENDED</div>
  <h4 class="tier-name">{{ label }}</h4>
  <div class="tier-price">$49<span class="per">/mo</span></div>
  <ul class="tier-features">
    <li>✓ Unlimited 3D Viewport Renders</li>
    <li>✓ Full TypeScript Source Downloads</li>
  </ul>
</div>`,
        codeScss: `.tier-card {
  padding: 1.8rem; border-radius: 18px;
  background: rgba(18, 22, 34, 0.85); border: 1px solid var(--accent-primary);
}`,
        apiDocs: [
          { prop: '@Input() price', type: 'string', default: "'$49'", desc: 'Formatted tier price' }
        ],
        accessibility: {
          ariaRole: 'role="region"',
          keyboard: 'Focusable CTA button inside card',
          wcag: 'Clear hierarchy with heading levels'
        }
      },
      {
        id: 'crd-metric',
        name: 'Real-time KPI Telemetry Stat Card',
        category: 'Cards & Content Surfaces',
        tagline: 'Animated counter metric with sparkline mini-graph.',
        description: 'Telemetry dashboard card with live numeric display, positive trend delta indicator, and glass backdrop.',
        defaultProps: {
          label: 'Throughput Capacity',
          variant: 'metric',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 14,
          elevation: 2,
          primaryColor: '#00ffff',
          textColor: '#ffffff'
        },
        codeTs: `// KPI Stat Card Component`,
        codeHtml: `<div class="metric-card">
  <span class="metric-label">{{ label }}</span>
  <div class="metric-val font-mono">99.98%</div>
  <div class="metric-delta positive">+2.4% vs last cycle</div>
</div>`,
        codeScss: `.metric-card {
  padding: 1.4rem; border-radius: 14px;
  background: rgba(255,255,255,0.03); border: 1px solid var(--border-subtle);
}`,
        apiDocs: [
          { prop: '@Input() value', type: 'string', default: "'99.9%'", desc: 'KPI metric value string' }
        ],
        accessibility: {
          ariaRole: 'role="group" aria-label="Metric"',
          keyboard: 'Static presentation card',
          wcag: 'Color and text combined for delta indicator'
        }
      },
      {
        id: 'crd-profile',
        name: 'Executive Identity Profile Card',
        category: 'Cards & Content Surfaces',
        tagline: 'Compact user persona card with status indicator and quick actions.',
        description: 'Displays avatar initials, role badge, department telemetry, and action buttons in a high-density glass container.',
        defaultProps: {
          label: 'Ayyappa Rayudu',
          variant: 'profile',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 14,
          elevation: 2,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `// Executive Profile Card Component`,
        codeHtml: `<div class="profile-card">
  <div class="avatar">AR</div>
  <div class="info"><h4>{{ label }}</h4><span>Principal Architect</span></div>
</div>`,
        codeScss: `.profile-card { display: flex; align-items: center; gap: 0.75rem; padding: 1rem; border: 1px solid var(--border-subtle); }`,
        apiDocs: [
          { prop: '@Input() user', type: 'DemoUser', default: '-', desc: 'User profile object' }
        ],
        accessibility: {
          ariaRole: 'role="article"',
          keyboard: 'Action buttons reachable via Tab',
          wcag: 'Status dot paired with text label'
        }
      }
    ]
  },
  {
    id: 'feedback',
    name: 'Feedback & Overlays',
    icon: '💬',
    count: 3,
    components: [
      {
        id: 'fdb-toast',
        name: '3D Stacked Toast Notification Center',
        category: 'Feedback & Overlays',
        tagline: 'Queued stacking alerts with automatic timeout decay.',
        description: 'Real-time alert dispatching service that queues toasts in a vertical 3D stack with auto-dismiss timers.',
        defaultProps: {
          label: 'Toast Notification Center',
          variant: 'toast',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 10,
          elevation: 3,
          primaryColor: '#10b981',
          textColor: '#ffffff'
        },
        codeTs: `triggerToast(type: 'success' | 'info' | 'warning'): void {
  this.toasts.update(list => [newToast, ...list.slice(0, 3)]);
}`,
        codeHtml: `<div class="live-toast-stack">
  @for (toast of toasts(); track toast.id) {
    <div class="live-toast-item" [attr.data-type]="toast.type">
      <div class="toast-title">{{ toast.title }}</div>
      <div class="toast-msg">{{ toast.msg }}</div>
    </div>
  }
</div>`,
        codeScss: `.live-toast-item {
  padding: 0.75rem 1rem; border-radius: 8px;
  background: var(--bg-card); border-left: 4px solid var(--accent-primary);
}`,
        apiDocs: [
          { prop: '@Input() duration', type: 'number', default: '4500', desc: 'Auto-dismiss delay in milliseconds' }
        ],
        accessibility: {
          ariaRole: 'role="alert" aria-live="polite"',
          keyboard: 'Dismissable via button or Escape key',
          wcag: 'Screen readers announce toast payload immediately'
        }
      },
      {
        id: 'fdb-modal',
        name: 'Spatial Glass Blur Modal Dialog',
        category: 'Feedback & Overlays',
        tagline: 'Deep backdrop blur with keyboard trap and ESC dismiss.',
        description: 'High-elevation dialog modal featuring backdrop-filter blur, focus trapping, and enter/leave scale animations.',
        defaultProps: {
          label: 'Confirm Execution',
          variant: 'modal',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 20,
          elevation: 4,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `// Spatial Modal Component`,
        codeHtml: `<div class="modal-backdrop" (click)="close()">
  <div class="modal-content" (click)="$event.stopPropagation()">
    <h3>{{ label }}</h3>
    <p>Are you sure you want to proceed with this operation?</p>
  </div>
</div>`,
        codeScss: `.modal-backdrop {
  position: fixed; inset: 0; background: rgba(0,0,0,0.7);
  backdrop-filter: blur(12px); display: grid; place-items: center;
}`,
        apiDocs: [
          { prop: '@Input() open', type: 'boolean', default: 'false', desc: 'Visibility trigger' }
        ],
        accessibility: {
          ariaRole: 'role="dialog" aria-modal="true"',
          keyboard: 'Escape key triggers close, Tab trapped inside modal',
          wcag: 'Focus returned to origin element on dismiss'
        }
      },
      {
        id: 'fdb-tooltip',
        name: 'Directional Specular Neon Tooltip',
        category: 'Feedback & Overlays',
        tagline: 'Micro-copy popup with caret arrow and spring animation.',
        description: 'Lightweight contextual tooltip component with customizable positioning (top, bottom, left, right) and entrance inertia.',
        defaultProps: {
          label: 'Telemetry Active',
          variant: 'tooltip',
          size: 'sm',
          disabled: false,
          loading: false,
          borderRadius: 6,
          elevation: 2,
          primaryColor: '#00ffff',
          textColor: '#08090f'
        },
        codeTs: `// Directional Tooltip Component`,
        codeHtml: `<div class="tooltip-wrapper">
  <button class="target-btn">Hover for intel</button>
  <div class="tooltip-bubble">{{ label }}</div>
</div>`,
        codeScss: `.tooltip-bubble {
  position: absolute; bottom: 120%; left: 50%; transform: translateX(-50%);
  padding: 0.35rem 0.75rem; border-radius: 6px; background: #00ffff; color: #08090f;
  font-size: 0.75rem; font-weight: 700;
}`,
        apiDocs: [
          { prop: '@Input() position', type: 'string', default: "'top'", desc: 'Tooltip placement direction' }
        ],
        accessibility: {
          ariaRole: 'role="tooltip"',
          keyboard: 'Shows on keyboard focus as well as mouse hover',
          wcag: 'aria-describedby linked to target'
        }
      },
      {
        id: 'fdb-alert',
        name: 'Semantic Alert Banner',
        category: 'Feedback & Overlays',
        tagline: 'High-contrast inline status banner for info, success, warning, and danger.',
        description: 'Communicates system state changes inline with dismissible action and semantic icon.',
        defaultProps: {
          label: 'Cluster deployment verified across 8 edge regions.',
          variant: 'alert',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 10,
          elevation: 1,
          primaryColor: '#10b981',
          textColor: '#ffffff'
        },
        codeTs: `// Semantic Alert Banner`,
        codeHtml: `<div class="alert-banner" role="alert">{{ label }}</div>`,
        codeScss: `.alert-banner { padding: 0.75rem 1rem; border-left: 3px solid var(--accent-primary); background: var(--bg-card); }`,
        apiDocs: [
          { prop: '@Input() severity', type: "'info'|'success'|'warning'|'danger'", default: "'info'", desc: 'Banner severity' }
        ],
        accessibility: {
          ariaRole: 'role="alert"',
          keyboard: 'Dismiss button focusable via Tab',
          wcag: 'Never relies on color alone; includes icon + text'
        }
      },
      {
        id: 'fdb-drawer',
        name: 'Slide-Over Inspection Drawer',
        category: 'Feedback & Overlays',
        tagline: 'Right-anchored overlay panel for contextual detail editing.',
        description: 'Slides smoothly over workspace content with backdrop dim and Escape key dismissal.',
        defaultProps: {
          label: 'Node Telemetry Inspector',
          variant: 'drawer',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 12,
          elevation: 4,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `isOpen = signal(false);`,
        codeHtml: `<aside class="drawer" *ngIf="isOpen()">{{ label }}</aside>`,
        codeScss: `.drawer { position: fixed; top: 0; right: 0; bottom: 0; width: 320px; background: var(--bg-secondary); }`,
        apiDocs: [
          { prop: '@Input() open', type: 'boolean', default: 'false', desc: 'Controls drawer visibility' }
        ],
        accessibility: {
          ariaRole: 'role="dialog" aria-modal="true"',
          keyboard: 'Escape closes drawer; focus trapped inside',
          wcag: 'Meets WCAG 2.1 AA dialog pattern'
        }
      }
    ]
  },
  {
    id: 'data',
    name: 'Data Presentation',
    icon: '📊',
    count: 3,
    components: [
      {
        id: 'dat-table',
        name: 'Sortable Quantum Matrix Data Grid',
        category: 'Data Presentation',
        tagline: 'High-density tabular grid with column sorting and search.',
        description: 'Complete data table supporting reactive client-side sorting, text search filtering, and monospace metric formatting.',
        defaultProps: {
          label: 'System Performance Matrix',
          variant: 'table',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 12,
          elevation: 2,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `// Sortable Data Grid Component`,
        codeHtml: `<table class="matrix-table">
  <thead>
    <tr><th (click)="sort('name')">Module Name</th><th>Latency</th></tr>
  </thead>
  <tbody>
    @for (row of filteredRows(); track row.id) {
      <tr><td>{{ row.name }}</td><td class="font-mono">{{ row.latency }}</td></tr>
    }
  </tbody>
</table>`,
        codeScss: `.matrix-table {
  width: 100%; border-collapse: collapse;
  background: rgba(14, 18, 28, 0.6); border-radius: 12px;
}`,
        apiDocs: [
          { prop: '@Input() data', type: 'any[]', default: '[]', desc: 'Dataset array' }
        ],
        accessibility: {
          ariaRole: 'role="table"',
          keyboard: 'Header cells focusable and toggled with Enter',
          wcag: 'aria-sort attribute bound to active sort column'
        }
      },
      {
        id: 'dat-accordion',
        name: 'Spring Collapsible FAQ Accordion',
        category: 'Data Presentation',
        tagline: 'Animated height collapse with rotated chevron glyphs.',
        description: 'Hierarchical disclosure panel component with smooth height interpolation, active border glow, and single-open behavior.',
        defaultProps: {
          label: 'Accordion Disclosure',
          variant: 'accordion',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 12,
          elevation: 1,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `// Accordion Component`,
        codeHtml: `<div class="accordion-panel">
  <div class="accordion-head" (click)="toggle()">
    <span>{{ label }}</span>
    <span class="chevron" [class.open]="isOpen()">▼</span>
  </div>
  @if (isOpen()) {
    <div class="accordion-body">Expanded documentation content here.</div>
  }
</div>`,
        codeScss: `.accordion-head {
  display: flex; justify-content: space-between; padding: 1rem 1.25rem;
  background: rgba(255,255,255,0.03); cursor: pointer;
}`,
        apiDocs: [
          { prop: '@Input() title', type: 'string', default: "'Panel'", desc: 'Header title' }
        ],
        accessibility: {
          ariaRole: 'button[aria-expanded]',
          keyboard: 'Enter/Space toggles disclosure',
          wcag: 'aria-controls points to expandable section'
        }
      },
      {
        id: 'dat-timeline',
        name: 'Vertical Milestones Journey Path',
        category: 'Data Presentation',
        tagline: 'Chronological event nodes connected by electric conduit.',
        description: 'Vertical timeline component with glowing milestone node markers, date stamps, and career experience descriptions.',
        defaultProps: {
          label: 'Chronological Timeline',
          variant: 'timeline',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 8,
          elevation: 1,
          primaryColor: '#00ffff',
          textColor: '#ffffff'
        },
        codeTs: `// Timeline Component`,
        codeHtml: `<div class="timeline-tree">
  <div class="timeline-node active">
    <div class="node-dot"></div>
    <div class="node-card"><h4>2026 — Junior Software Engineer</h4></div>
  </div>
</div>`,
        codeScss: `.timeline-tree {
  position: relative; padding-left: 28px;
  border-left: 2px solid var(--accent-primary);
}`,
        apiDocs: [
          { prop: '@Input() events', type: 'any[]', default: '[]', desc: 'Milestones event list' }
        ],
        accessibility: {
          ariaRole: 'role="feed"',
          keyboard: 'Sequential Tab reading order',
          wcag: 'Clear contrast on timeline milestone labels'
        }
      },
      {
        id: 'dat-cloud-ledger',
        name: 'Compact Cloud Node Ledger',
        category: 'Data Presentation',
        tagline: 'High-density infrastructure telemetry grid with CPU & memory bars.',
        description: 'Displays live cluster metrics from DEMO_CLOUD_NODES with inline utilization meters and health badges.',
        defaultProps: {
          label: 'Cloud Cluster Telemetry',
          variant: 'ledger',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 10,
          elevation: 2,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `nodes = DEMO_CLOUD_NODES;`,
        codeHtml: `<table class="cloud-ledger">@for (n of nodes; track n.id) { <tr><td>{{ n.name }}</td></tr> }</table>`,
        codeScss: `.cloud-ledger { width: 100%; border-collapse: collapse; font-size: 0.78rem; }`,
        apiDocs: [
          { prop: '@Input() nodes', type: 'DemoCloudNode[]', default: 'DEMO_CLOUD_NODES', desc: 'Cluster telemetry rows' }
        ],
        accessibility: {
          ariaRole: 'role="table"',
          keyboard: 'Keyboard navigable rows',
          wcag: 'Meter values paired with numeric percentages'
        }
      },
      {
        id: 'dat-tree',
        name: 'Hierarchical Tree Explorer',
        category: 'Data Presentation',
        tagline: 'Collapsible file and component hierarchy tree with badges.',
        description: 'Renders nested folder/file structures from DEMO_TREE_NODES with expand/collapse state.',
        defaultProps: {
          label: 'Workspace File Tree',
          variant: 'tree',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 10,
          elevation: 1,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `tree = signal(DEMO_TREE_NODES);`,
        codeHtml: `<ul role="tree">@for (node of tree(); track node.id) { <li role="treeitem">{{ node.label }}</li> }</ul>`,
        codeScss: `.tree-node { padding: 0.3rem 0.5rem; display: flex; align-items: center; gap: 0.5rem; }`,
        apiDocs: [
          { prop: '@Input() nodes', type: 'DemoTreeNode[]', default: 'DEMO_TREE_NODES', desc: 'Recursive tree nodes' }
        ],
        accessibility: {
          ariaRole: 'role="tree" / role="treeitem"',
          keyboard: 'Enter toggles folder expansion',
          wcag: 'aria-expanded state reflected on folders'
        }
      },
      {
        id: 'dat-kanban',
        name: 'Enterprise Kanban Sprint Board',
        category: 'Data Presentation',
        tagline: '4-column workflow board (Todo, In Progress, Review, Done).',
        description: 'Organizes engineering tasks by status column with priority tags and assignee avatars.',
        defaultProps: {
          label: 'Sprint Delivery Board',
          variant: 'kanban',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 12,
          elevation: 2,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `columns = DEMO_KANBAN_TASKS;`,
        codeHtml: `<div class="kanban-board">@for (col of columns; track col.id) { <div class="kanban-col">{{ col.title }}</div> }</div>`,
        codeScss: `.kanban-board { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.75rem; }`,
        apiDocs: [
          { prop: '@Input() columns', type: 'DemoKanbanColumn[]', default: 'DEMO_KANBAN_TASKS', desc: 'Board columns & tasks' }
        ],
        accessibility: {
          ariaRole: 'role="region" aria-label="Kanban Board"',
          keyboard: 'Cards focusable via Tab',
          wcag: 'Priority badges include text labels'
        }
      }
    ]
  },
  {
    id: 'loaders',
    name: 'Sci-Fi Loaders & FX',
    icon: '⚡',
    count: 3,
    components: [
      {
        id: 'ldr-radar',
        name: 'Quantum Radar Sweep Loader',
        category: 'Sci-Fi Loaders & FX',
        tagline: '360° rotating radar sweep with pulsating center blip.',
        description: 'Procedural conic gradient sweep simulating active radar telemetry for background tasks.',
        defaultProps: {
          label: 'RADAR_SWEEP_ACTIVE',
          variant: 'radar',
          size: 'md',
          disabled: false,
          loading: true,
          borderRadius: 9999,
          elevation: 2,
          primaryColor: '#00ffff',
          textColor: '#00ffff'
        },
        codeTs: `// Quantum Radar Loader Component`,
        codeHtml: `<div class="radar-circle">
  <div class="radar-sweep"></div>
  <div class="radar-center-blip"></div>
</div>`,
        codeScss: `.radar-sweep {
  position: absolute; inset: 0; border-radius: 50%;
  background: conic-gradient(from 0deg, rgba(0,240,255,0.5) 0deg, transparent 90deg);
  animation: rotateAura 2s linear infinite;
}`,
        apiDocs: [
          { prop: '@Input() speed', type: 'string', default: "'2s'", desc: 'Sweep rotation period' }
        ],
        accessibility: {
          ariaRole: 'role="progressbar"',
          keyboard: 'N/A (Presentation only)',
          wcag: 'aria-label describes loading status'
        }
      },
      {
        id: 'ldr-orbit',
        name: 'Tri-Orbital Particle Spinner',
        category: 'Sci-Fi Loaders & FX',
        tagline: '3 intersecting 3D planetary rings revolving on distinct axes.',
        description: 'Three concentric circular rings rotating on X, Y, and Z axes with glowing orbital electron nodes.',
        defaultProps: {
          label: 'ORBITAL_SYNTHESIS',
          variant: 'orbit',
          size: 'md',
          disabled: false,
          loading: true,
          borderRadius: 9999,
          elevation: 2,
          primaryColor: '#d4af37',
          textColor: '#d4af37'
        },
        codeTs: `// Tri-Orbital Spinner Component`,
        codeHtml: `<div class="orbital-stage">
  <div class="ring ring-x"></div>
  <div class="ring ring-y"></div>
  <div class="ring ring-z"></div>
</div>`,
        codeScss: `.orbital-stage { width: 56px; height: 56px; transform-style: preserve-3d; }
.ring { position: absolute; inset: 0; border-radius: 50%; border: 2px solid var(--accent-primary); }`,
        apiDocs: [
          { prop: '@Input() size', type: 'number', default: '56', desc: 'Diameter in pixels' }
        ],
        accessibility: {
          ariaRole: 'role="status" aria-busy="true"',
          keyboard: 'N/A',
          wcag: 'Hidden from screen readers via aria-hidden="true"'
        }
      },
      {
        id: 'ldr-matrix',
        name: 'Cybernetic Matrix Pulse Stream',
        category: 'Sci-Fi Loaders & FX',
        tagline: 'Cascading digital stream bars with harmonic opacity decay.',
        description: 'Vertical equalizer-style bars that oscillate at staggered frequencies to convey intense computational workload.',
        defaultProps: {
          label: 'PROCESSING_DATASTREAM',
          variant: 'matrix',
          size: 'md',
          disabled: false,
          loading: true,
          borderRadius: 4,
          elevation: 1,
          primaryColor: '#00f5d4',
          textColor: '#00f5d4'
        },
        codeTs: `// Cybernetic Stream Loader`,
        codeHtml: `<div class="matrix-stream">
  <span class="bar b1"></span>
  <span class="bar b2"></span>
  <span class="bar b3"></span>
  <span class="bar b4"></span>
</div>`,
        codeScss: `.matrix-stream { display: flex; gap: 4px; height: 28px; align-items: flex-end; }
.bar { width: 4px; background: var(--accent-primary); animation: barPulse 1s ease-in-out infinite; }`,
        apiDocs: [
          { prop: '@Input() barsCount', type: 'number', default: '4', desc: 'Number of streaming bars' }
        ],
        accessibility: {
          ariaRole: 'role="progressbar"',
          keyboard: 'N/A',
          wcag: 'Screen readers read loading message'
        }
      },
      {
        id: 'ldr-skeleton',
        name: 'Shimmer Skeleton Placeholder',
        category: 'Sci-Fi Loaders & FX',
        tagline: 'Content-shaped loading placeholder preventing layout shift.',
        description: 'Smooth linear-gradient shimmer animation matching card/list geometry.',
        defaultProps: {
          label: 'Loading Profile...',
          variant: 'skeleton',
          size: 'md',
          disabled: false,
          loading: true,
          borderRadius: 10,
          elevation: 1,
          primaryColor: '#d4af37',
          textColor: '#ffffff'
        },
        codeTs: `// Shimmer Skeleton Component`,
        codeHtml: `<div class="skeleton-card" aria-busy="true"><div class="sk-line"></div></div>`,
        codeScss: `.sk-line { height: 12px; border-radius: 6px; background: linear-gradient(90deg, rgba(255,255,255,0.05), rgba(255,255,255,0.14), rgba(255,255,255,0.05)); }`,
        apiDocs: [
          { prop: '@Input() lines', type: 'number', default: '3', desc: 'Number of skeleton text lines' }
        ],
        accessibility: {
          ariaRole: 'aria-busy="true"',
          keyboard: 'N/A',
          wcag: 'Respects prefers-reduced-motion'
        }
      },
      {
        id: 'ldr-progress',
        name: 'Determinate Progress Bar',
        category: 'Sci-Fi Loaders & FX',
        tagline: 'Crisp linear progress meter with percentage readout.',
        description: 'Smoothly animates width transitions with customizable accent token.',
        defaultProps: {
          label: 'Bundle Optimization',
          variant: 'progress',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 9999,
          elevation: 1,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `progress = signal(74);`,
        codeHtml: `<div class="progress-track" role="progressbar" [attr.aria-valuenow]="progress()"><div class="progress-fill" [style.width.%]="progress()"></div></div>`,
        codeScss: `.progress-track { height: 8px; border-radius: 9999px; background: rgba(255,255,255,0.08); overflow: hidden; }`,
        apiDocs: [
          { prop: '@Input() value', type: 'number', default: '74', desc: 'Percentage 0-100' }
        ],
        accessibility: {
          ariaRole: 'role="progressbar"',
          keyboard: 'N/A',
          wcag: 'Includes aria-valuenow, aria-valuemin, aria-valuemax'
        }
      }
    ]
  },
  {
    id: 'charts',
    name: 'Charts & Graph Visualizations',
    icon: '📈',
    count: 4,
    components: [
      {
        id: 'cht-spline',
        name: 'Call Volume Spline Area Chart',
        category: 'Charts & Graph Visualizations',
        tagline: 'Multi-series cubic bezier curves with gradient alpha fill.',
        description: 'Mathematical SVG spline generator with cubic bezier control points, reactive area gradients, and dual series comparison.',
        defaultProps: {
          label: 'Call Volume Trend',
          variant: 'spline',
          size: 'lg',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 2,
          primaryColor: '#f72585',
          textColor: '#ffffff'
        },
        codeTs: `// Spline Area Chart Component
@Component({
  selector: 'app-spline-area-chart',
  standalone: true,
  templateUrl: './spline-chart.html'
})`,
        codeHtml: `<svg viewBox="0 0 640 180" class="fluid-spline">
  <defs>
    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f72585" stop-opacity="0.3"></stop>
      <stop offset="100%" stop-color="#f72585" stop-opacity="0"></stop>
    </linearGradient>
  </defs>
  <path [attr.d]="areaD()" fill="url(#g1)" />
  <path [attr.d]="strokeD()" fill="none" stroke="#f72585" stroke-width="2.5" />
</svg>`,
        codeScss: `.fluid-spline { width: 100%; height: auto; }`,
        apiDocs: [
          { prop: '@Input() data', type: 'Point[]', default: '[]', desc: 'Series coordinates array' },
          { prop: '@Input() smooth', type: 'boolean', default: 'true', desc: 'Enables cubic bezier smoothing' }
        ],
        accessibility: {
          ariaRole: 'role="img" aria-label="Call volume spline chart"',
          keyboard: 'Data points traversable via Tab',
          wcag: 'Screen readers read data series summary'
        }
      },
      {
        id: 'cht-donut',
        name: 'Queue Distribution Donut Gauge',
        category: 'Charts & Graph Visualizations',
        tagline: 'Multi-segment SVG circle with center KPI counter.',
        description: 'Hardware-accelerated SVG circle with calculated stroke-dasharray and stroke-dashoffset for proportional queue metrics.',
        defaultProps: {
          label: 'Queue Distribution',
          variant: 'donut',
          size: 'md',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 2,
          primaryColor: '#7928ca',
          textColor: '#ffffff'
        },
        codeTs: `// Donut Chart Component`,
        codeHtml: `<svg viewBox="0 0 120 120" class="donut-svg">
  <circle cx="60" cy="60" r="45" fill="none" stroke="#f72585" stroke-width="14" stroke-dasharray="140 282" />
  <circle cx="60" cy="60" r="45" fill="none" stroke="#00f5d4" stroke-width="14" stroke-dasharray="90 282" stroke-dashoffset="-140" />
</svg>`,
        codeScss: `.donut-svg { transform: rotate(-90deg); }`,
        apiDocs: [
          { prop: '@Input() slices', type: 'Slice[]', default: '[]', desc: 'Proportional slices array' }
        ],
        accessibility: {
          ariaRole: 'role="img"',
          keyboard: 'Slices focusable',
          wcag: 'Distinct colors with sufficient contrast'
        }
      },
      {
        id: 'cht-heatmap',
        name: '2D Hourly Density Heatmap',
        category: 'Charts & Graph Visualizations',
        tagline: '7x12 matrix grid with continuous alpha chromatic scale.',
        description: '2D matrix visualizing call density across weekdays and 24 hours with continuous alpha intensity mapping and peak detection.',
        defaultProps: {
          label: 'Peak Hour Density',
          variant: 'heatmap',
          size: 'lg',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 2,
          primaryColor: '#f72585',
          textColor: '#ffffff'
        },
        codeTs: `// 2D Density Heatmap Component`,
        codeHtml: `<div class="heatmap-grid">
  @for (c of cells(); track $index) {
    <div class="cell" [style.backgroundColor]="'rgba(247,37,133,' + c.intensity + ')'"></div>
  }
</div>`,
        codeScss: `.heatmap-grid { display: grid; grid-template-columns: repeat(12, 1fr); gap: 4px; }`,
        apiDocs: [
          { prop: '@Input() matrix', type: 'Cell[][]', default: '[]', desc: 'Day and hour intensity values' }
        ],
        accessibility: {
          ariaRole: 'role="grid"',
          keyboard: 'Arrow keys navigate matrix cells',
          wcag: 'Cell tooltips provide exact numerical count'
        }
      },
      {
        id: 'cht-scatter',
        name: 'Intent Priority 2D Scatter Bubble Matrix',
        category: 'Charts & Graph Visualizations',
        tagline: 'Bivariate scatter plot with dynamic bubble radius.',
        description: 'Two-dimensional coordinate matrix plotting call volume against automation feasibility with highlighted target quadrants.',
        defaultProps: {
          label: 'Intent Priority Matrix',
          variant: 'scatter',
          size: 'lg',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 2,
          primaryColor: '#10b981',
          textColor: '#ffffff'
        },
        codeTs: `// 2D Scatter Matrix Component`,
        codeHtml: `<svg viewBox="0 0 640 220" class="scatter-svg">
  <rect x="320" y="20" width="290" height="90" fill="rgba(16,185,129,0.1)" stroke="#10b981" />
  @for (b of bubbles(); track b.id) {
    <circle [attr.cx]="b.x" [attr.cy]="b.y" [attr.r]="b.size" [attr.fill]="b.color" />
  }
</svg>`,
        codeScss: `.scatter-svg { width: 100%; height: auto; }`,
        apiDocs: [
          { prop: '@Input() points', type: 'ScatterPoint[]', default: '[]', desc: 'Coordinate bubbles array' }
        ],
        accessibility: {
          ariaRole: 'role="img"',
          keyboard: 'Tab cycles through points',
          wcag: 'Screen reader reads X/Y coordinates on focus'
        }
      }
    ]
  },
  {
    id: 'dashboards',
    name: 'Enterprise Dashboard Layouts',
    icon: '📊',
    count: 3,
    components: [
      {
        id: 'dsh-voice',
        name: 'Voice AI & Telecom Telemetry Dashboard',
        category: 'Enterprise Dashboard Layouts',
        tagline: 'Full multi-card analytical dashboard matching telecom voice operations.',
        description: 'Complete production dashboard featuring call volume spline trends, CPaaS ingestion pipelines, 2D density heatmaps, queue donuts, language bars, and agent leaderboards.',
        defaultProps: {
          label: 'Voice AI Telemetry',
          variant: 'dashboard',
          size: 'lg',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 3,
          primaryColor: '#f72585',
          textColor: '#ffffff'
        },
        codeTs: `// Voice AI Telecom Dashboard Layout Component`,
        codeHtml: `<div class="dashboard-grid voice-ai-grid">
  <!-- 7 Modular Analytics Cards -->
</div>`,
        codeScss: `.dashboard-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }`,
        apiDocs: [
          { prop: '@Input() timeRange', type: 'string', default: "'30d'", desc: 'Active analytical period' }
        ],
        accessibility: {
          ariaRole: 'role="region" aria-label="Telecom dashboard"',
          keyboard: 'Fully navigable with screen reader landmarks',
          wcag: 'WCAG 2.1 AA verified across all charts'
        }
      },
      {
        id: 'dsh-intel',
        name: 'Intelligence & Sentiment Analytics Dashboard',
        category: 'Enterprise Dashboard Layouts',
        tagline: 'Multi-stage knowledge funnel with stacked sentiment streamgraphs.',
        description: 'Analyzes knowledge extraction from raw speech, featuring intelligence funnels, sentiment streamgraphs, ASR confidence histograms, talk-time balance gauges, and entity extraction meters.',
        defaultProps: {
          label: 'Intelligence & Sentiment',
          variant: 'dashboard',
          size: 'lg',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 3,
          primaryColor: '#10b981',
          textColor: '#ffffff'
        },
        codeTs: `// Intelligence & Sentiment Dashboard Layout`,
        codeHtml: `<div class="dashboard-grid intelligence-grid">
  <!-- Funnel, Sentiment Stream, Talk-Time Donut, Entities -->
</div>`,
        codeScss: `.intelligence-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }`,
        apiDocs: [
          { prop: '@Input() threshold', type: 'number', default: '0.8', desc: 'Confidence threshold' }
        ],
        accessibility: {
          ariaRole: 'role="region"',
          keyboard: 'Keyboard accessible',
          wcag: 'AA compliant color contrasts'
        }
      },
      {
        id: 'dsh-intent',
        name: 'Intent Priority & Semantic Clusters Dashboard',
        category: 'Enterprise Dashboard Layouts',
        tagline: 'Quadrant scatter matrix, Treemap Voronoi mosaic, and 2D embedding clusters.',
        description: 'Strategic bot automation dashboard prioritizing intents via 2D quadrant scatter, Voronoi treemap mosaic, intent trend lines, and 2D projection semantic embedding clusters.',
        defaultProps: {
          label: 'Intent Clustering Matrix',
          variant: 'dashboard',
          size: 'lg',
          disabled: false,
          loading: false,
          borderRadius: 16,
          elevation: 3,
          primaryColor: '#00f5d4',
          textColor: '#ffffff'
        },
        codeTs: `// Intent Priority & Semantic Clusters Dashboard`,
        codeHtml: `<div class="dashboard-grid intent-grid">
  <!-- Scatter Quadrant, Ranked Intents, Treemap, Semantic Clusters -->
</div>`,
        codeScss: `.intent-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }`,
        apiDocs: [
          { prop: '@Input() clustersCount', type: 'number', default: '4', desc: 'Number of semantic topic clusters' }
        ],
        accessibility: {
          ariaRole: 'role="region"',
          keyboard: 'All elements support Tab focus',
          wcag: 'Meets WCAG 2.1 AA'
        }
      }
    ]
  }
];
