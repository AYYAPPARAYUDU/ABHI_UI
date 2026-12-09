import { Injectable, signal, effect, PLATFORM_ID, inject, computed } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type ThemeMode = 'dark' | 'light';

export type ThemeId =
  | 'fire-wine'
  | 'violet'
  | 'aurora'
  | 'ocean'
  | 'emerald'
  | 'sunset'
  | 'ruby'
  | 'royal'
  | 'obsidian-titanium'
  | 'imperial-gold'
  | 'cyberpunk'
  | 'custom';

export type UiStyleId =
  | 'glassmorphism'
  | 'neomorphism'
  | 'cyberpunk-hud'
  | 'flat-minimal'
  | '3d-depth'
  | 'brutalist';

export interface UiStyleMeta {
  id: UiStyleId;
  name: string;
  shortName: string;
  tagline: string;
}

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  tagline: string;
  primaryColor: string;
  secondaryColor: string;
  bgHex: string;
  surfaceHex: string;
  textHex: string;
  isDark: boolean;
}

export type UiComplexity = 'advanced' | 'normal';

const STORAGE_KEYS = {
  mode: 'nexus_theme_mode',
  theme: 'nexus_theme',
  uiStyle: 'nexus_ui_style',
  customAccent: 'nexus_custom_accent',
  uiComplexity: 'nexus_ui_complexity'
} as const;

const LIGHT_MODE_META = {
  bgHex: '#f8fafc',
  surfaceHex: '#ffffff',
  textHex: '#0f172a',
  primaryColor: '#be185d',
  secondaryColor: '#db2777'
} as const;

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  readonly availableThemes: ThemeMeta[] = [
    {
      id: 'fire-wine',
      name: 'Fire & Wine',
      tagline: 'Deep wine noir, rose-pink & ember orange',
      primaryColor: '#F24E90',
      secondaryColor: '#FF6B00',
      bgHex: '#0a0104',
      surfaceHex: '#1a050c',
      textHex: '#ffffff',
      isDark: true
    },
    {
      id: 'violet',
      name: 'Obsidian Violet',
      tagline: 'Deep obsidian plum, electric violet & indigo',
      primaryColor: '#a855f7',
      secondaryColor: '#6366f1',
      bgHex: '#090612',
      surfaceHex: '#150e28',
      textHex: '#f8fafc',
      isDark: true
    },
    {
      id: 'aurora',
      name: 'Cosmic Aurora',
      tagline: 'Deep space navy, teal aurora & azure',
      primaryColor: '#2dd4bf',
      secondaryColor: '#3b82f6',
      bgHex: '#060913',
      surfaceHex: '#0f172a',
      textHex: '#f8fafc',
      isDark: true
    },
    {
      id: 'ocean',
      name: 'Deep Ocean',
      tagline: 'Midnight trench, sky cyan & periwinkle',
      primaryColor: '#38bdf8',
      secondaryColor: '#6366f1',
      bgHex: '#070b18',
      surfaceHex: '#0f172e',
      textHex: '#f1f5f9',
      isDark: true
    },
    {
      id: 'emerald',
      name: 'Emerald Exec',
      tagline: 'Deep forest obsidian, emerald & teal',
      primaryColor: '#34d399',
      secondaryColor: '#14b8a6',
      bgHex: '#07120e',
      surfaceHex: '#0e221b',
      textHex: '#ecfdf5',
      isDark: true
    },
    {
      id: 'sunset',
      name: 'Solar Sunset',
      tagline: 'Warm ember obsidian, amber & crimson',
      primaryColor: '#f59e0b',
      secondaryColor: '#ef4444',
      bgHex: '#120806',
      surfaceHex: '#24110b',
      textHex: '#fff7ed',
      isDark: true
    },
    {
      id: 'ruby',
      name: 'Ruby Crimson',
      tagline: 'Velvet garnet noir, ruby & magenta',
      primaryColor: '#e11d74',
      secondaryColor: '#db2777',
      bgHex: '#14060c',
      surfaceHex: '#260c17',
      textHex: '#fff1f2',
      isDark: true
    },
    {
      id: 'royal',
      name: 'Royal Cobalt',
      tagline: 'Sovereign navy, cobalt blue & cyan',
      primaryColor: '#3b82f6',
      secondaryColor: '#06b6d4',
      bgHex: '#060a17',
      surfaceHex: '#0e1730',
      textHex: '#f8fafc',
      isDark: true
    },
    {
      id: 'obsidian-titanium',
      name: 'Obsidian Titanium',
      tagline: 'Brushed slate, warm titanium gold & steel blue',
      primaryColor: '#D6B46A',
      secondaryColor: '#91A4BF',
      bgHex: '#0B0D12',
      surfaceHex: '#171D27',
      textHex: '#F3F5F8',
      isDark: true
    },
    {
      id: 'imperial-gold',
      name: 'Imperial Gold',
      tagline: 'Carbon blacks & sovereign royal gold',
      primaryColor: '#d4af37',
      secondaryColor: '#f3e5ab',
      bgHex: '#0a0b0e',
      surfaceHex: '#161821',
      textHex: '#f8fafc',
      isDark: true
    },
    {
      id: 'cyberpunk',
      name: 'Tokyo Cyberpunk',
      tagline: 'High-energy electric cyan & hyper-crimson neon',
      primaryColor: '#00ffff',
      secondaryColor: '#ff0055',
      bgHex: '#08090f',
      surfaceHex: '#121523',
      textHex: '#ffffff',
      isDark: true
    },
    {
      id: 'custom',
      name: 'Custom Forge',
      tagline: 'User-defined accent colour on dark wine base',
      primaryColor: '#F24E90',
      secondaryColor: '#FF6B00',
      bgHex: '#0a0104',
      surfaceHex: '#1a050c',
      textHex: '#ffffff',
      isDark: true
    }
  ];

  readonly availableUiStyles: UiStyleMeta[] = [
    {
      id: 'glassmorphism',
      name: 'Glassmorphism',
      shortName: 'Glass',
      tagline: 'Frosted translucent blur & specular 1px border'
    },
    {
      id: 'neomorphism',
      name: 'Neomorphism',
      shortName: 'Neomorph',
      tagline: 'Soft dual-extruded tactile surfaces & inset press'
    },
    {
      id: 'cyberpunk-hud',
      name: 'Cyberpunk HUD',
      shortName: 'Cyber HUD',
      tagline: 'Chamfered corners & neon perimeter glow'
    },
    {
      id: 'flat-minimal',
      name: 'Flat Minimal',
      shortName: 'Flat',
      tagline: 'Crisp solid surface, 1px border & zero blur'
    },
    {
      id: '3d-depth',
      name: '3D Depth',
      shortName: '3D Depth',
      tagline: 'Deep layered elevation & 3px bottom bevel'
    },
    {
      id: 'brutalist',
      name: 'Brutalist',
      shortName: 'Brutalist',
      tagline: 'Sharp 0px corners, 2px border & hard offset shadow'
    }
  ];

  readonly mode = signal<ThemeMode>('light');
  readonly currentTheme = signal<ThemeId>('fire-wine');
  readonly uiStyle = signal<UiStyleId>('glassmorphism');
  readonly uiComplexity = signal<'advanced' | 'normal'>('advanced');
  readonly customAccentColor = signal<string>('#F24E90');

  readonly activeUiStyleMeta = computed<UiStyleMeta>(() => {
    const id = this.uiStyle();
    return this.availableUiStyles.find(s => s.id === id) || this.availableUiStyles[0];
  });

  readonly activeMeta = computed<ThemeMeta>(() => {
    const currentMode = this.mode();
    const id = this.currentTheme();
    const base = this.availableThemes.find(t => t.id === id) || this.availableThemes[0];

    if (currentMode === 'light') {
      return {
        ...base,
        name: 'Slate Light',
        tagline: 'Crisp slate daylight & rose-magenta accent',
        primaryColor: LIGHT_MODE_META.primaryColor,
        secondaryColor: LIGHT_MODE_META.secondaryColor,
        bgHex: LIGHT_MODE_META.bgHex,
        surfaceHex: LIGHT_MODE_META.surfaceHex,
        textHex: LIGHT_MODE_META.textHex,
        isDark: false
      };
    }

    if (id === 'custom') {
      return {
        ...base,
        primaryColor: this.customAccentColor()
      };
    }
    return base;
  });

  constructor() {
    if (this.isBrowser) {
      this.hydrateFromStorage();
      this.applyThemeToDom(this.currentTheme(), this.mode(), this.customAccentColor());
      document.body.setAttribute('data-ui-style', this.uiStyle());
    }

    effect(() => {
      const style = this.uiStyle();
      if (this.isBrowser) {
        document.body.setAttribute('data-ui-style', style);
        localStorage.setItem(STORAGE_KEYS.uiStyle, style);
      }
    });

    effect(() => {
      const complexity = this.uiComplexity();
      if (this.isBrowser) {
        localStorage.setItem(STORAGE_KEYS.uiComplexity, complexity);
      }
    });

    effect(() => {
      const currentMode = this.mode();
      const theme = this.currentTheme();
      const customAccent = this.customAccentColor();
      if (this.isBrowser) {
        this.applyThemeToDom(theme, currentMode, customAccent);
        localStorage.setItem(STORAGE_KEYS.mode, currentMode);
        localStorage.setItem(STORAGE_KEYS.theme, theme);
        localStorage.setItem(STORAGE_KEYS.customAccent, customAccent);
      }
    });
  }

  private hydrateFromStorage(): void {
    const rawMode = localStorage.getItem(STORAGE_KEYS.mode);
    if (rawMode === 'dark' || rawMode === 'light') {
      this.mode.set(rawMode);
    }

    const rawTheme = localStorage.getItem(STORAGE_KEYS.theme);
    if (rawTheme === 'obsidian-gold') {
      this.currentTheme.set('imperial-gold');
    } else if (rawTheme && this.availableThemes.some(t => t.id === rawTheme)) {
      this.currentTheme.set(rawTheme as ThemeId);
    }

    const savedUiStyle = localStorage.getItem(STORAGE_KEYS.uiStyle) as UiStyleId | null;
    if (savedUiStyle && this.availableUiStyles.some(s => s.id === savedUiStyle)) {
      this.uiStyle.set(savedUiStyle);
    }

    const savedAccent = localStorage.getItem(STORAGE_KEYS.customAccent);
    if (savedAccent && /^#[0-9a-fA-F]{6}$/.test(savedAccent)) {
      this.customAccentColor.set(savedAccent.toUpperCase());
    }

    const savedComplexity = localStorage.getItem(STORAGE_KEYS.uiComplexity);
    if (savedComplexity === 'advanced' || savedComplexity === 'normal') {
      this.uiComplexity.set(savedComplexity);
    }
  }

  setMode(mode: ThemeMode): void {
    this.mode.set(mode);
  }

  toggleMode(): void {
    this.mode.set(this.mode() === 'dark' ? 'light' : 'dark');
  }

  setTheme(themeId: ThemeId | 'obsidian-gold'): void {
    const normalized: ThemeId = themeId === 'obsidian-gold' ? 'imperial-gold' : themeId;
    this.currentTheme.set(normalized);
    if (this.mode() === 'light') {
      this.mode.set('dark');
    }
  }

  setUiStyle(style: UiStyleId): void {
    this.uiStyle.set(style);
  }

  setUiComplexity(mode: 'advanced' | 'normal'): void {
    this.uiComplexity.set(mode);
  }

  getCurrentUiStyleMeta(): UiStyleMeta {
    return this.activeUiStyleMeta();
  }

  setCustomAccent(hex: string, activateCustom = true): void {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return;
    this.customAccentColor.set(hex.toUpperCase());
    if (activateCustom) {
      this.currentTheme.set('custom');
      if (this.mode() === 'light') {
        this.mode.set('dark');
      }
    }
  }

  cycleTheme(): void {
    if (this.mode() === 'light') {
      this.mode.set('dark');
      return;
    }
    const currentIndex = this.availableThemes.findIndex(t => t.id === this.currentTheme());
    const nextIndex = (currentIndex + 1) % this.availableThemes.length;
    this.setTheme(this.availableThemes[nextIndex].id);
  }

  getCurrentMeta(): ThemeMeta {
    return this.activeMeta();
  }

  exportTokensCss(): string {
    const meta = this.getCurrentMeta();
    const styleMeta = this.getCurrentUiStyleMeta();
    const currentMode = this.mode();

    return `:root {
  /* Mode: ${currentMode} | Theme: ${meta.name} (${meta.id}) | Surface: ${styleMeta.name} (${styleMeta.id}) */
  --bg-primary: ${meta.bgHex};
  --bg-secondary: ${meta.surfaceHex};
  --bg-card: ${currentMode === 'light' ? 'rgba(255, 255, 255, 0.88)' : 'rgba(45, 12, 28, 0.45)'};
  --glass-bg: var(--bg-card);
  --text-primary: ${meta.textHex};
  --accent: ${meta.primaryColor};
  --accent-primary: ${meta.primaryColor};
  --accent-secondary: ${meta.secondaryColor};
  --accent-gradient: linear-gradient(135deg, ${meta.secondaryColor} 0%, ${meta.primaryColor} 100%);
  --font-main: 'Outfit', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
  --font-sans: var(--font-main);
}`;
  }

  exportTokensJson(): string {
    const meta = this.getCurrentMeta();
    const styleMeta = this.getCurrentUiStyleMeta();
    const payload = {
      mode: this.mode(),
      theme: {
        id: meta.id,
        name: meta.name,
        isDark: meta.isDark
      },
      uiStyle: {
        id: styleMeta.id,
        name: styleMeta.name
      },
      colors: {
        background: meta.bgHex,
        surface: meta.surfaceHex,
        text: meta.textHex,
        accent: meta.primaryColor,
        accentPrimary: meta.primaryColor,
        accentSecondary: meta.secondaryColor
      },
      typography: {
        fontMain: 'Outfit'
      }
    };
    return JSON.stringify(payload, null, 2);
  }

  private applyThemeToDom(
    theme: ThemeId,
    mode: ThemeMode = this.mode(),
    customAccent = this.customAccentColor()
  ): void {
    if (!this.isBrowser) return;
    document.body.setAttribute('data-mode', mode);
    document.body.setAttribute('data-theme', theme);
    const root = document.documentElement.style;

    if (mode === 'dark' && theme === 'custom') {
      const rgb = this.hexToRgb(customAccent);
      root.setProperty('--accent', customAccent);
      root.setProperty('--accent-primary', customAccent);
      root.setProperty('--border-focus', customAccent);
      root.setProperty('--badge-text', customAccent);
      root.setProperty(
        '--accent-gradient',
        `linear-gradient(135deg, #FF6B00 0%, ${customAccent} 100%)`
      );
      if (rgb) {
        root.setProperty('--accent-glow', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.35)`);
        root.setProperty('--accent-glow-strong', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.65)`);
        root.setProperty('--border-subtle', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.24)`);
        root.setProperty('--glass-border', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.24)`);
        root.setProperty('--badge-bg', `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.14)`);
      }
    } else {
      root.removeProperty('--accent');
      root.removeProperty('--accent-primary');
      root.removeProperty('--border-focus');
      root.removeProperty('--badge-text');
      root.removeProperty('--accent-gradient');
      root.removeProperty('--accent-glow');
      root.removeProperty('--accent-glow-strong');
      root.removeProperty('--border-subtle');
      root.removeProperty('--glass-border');
      root.removeProperty('--badge-bg');
    }
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } | null {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return null;
    const num = parseInt(clean, 16);
    if (Number.isNaN(num)) return null;
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255
    };
  }
}
