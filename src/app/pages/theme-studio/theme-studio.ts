import { Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ThemeService,
  ThemeId,
  ThemeMode,
  UiStyleId
} from '../../core/services/theme';
import { AudioService } from '../../core/services/audio';

@Component({
  selector: 'app-theme-studio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './theme-studio.html',
  styleUrl: './theme-studio.scss'
})
export class ThemeStudio {
  theme = inject(ThemeService);
  audio = inject(AudioService);

  copiedJson = signal<boolean>(false);
  copiedCss = signal<boolean>(false);
  activeExportTab = signal<'css' | 'json'>('css');
  showCustomPicker = signal<boolean>(false);

  readonly accentPresets = [
    '#F24E90',
    '#FF6B00',
    '#A855F7',
    '#2DD4BF',
    '#38BDF8',
    '#34D399',
    '#F59E0B',
    '#E11D74',
    '#3B82F6',
    '#D6B46A',
    '#00FFFF'
  ];

  readonly liveTokenOutput = computed<string>(() => {
    this.theme.mode();
    this.theme.currentTheme();
    this.theme.uiStyle();
    this.theme.customAccentColor();

    return this.activeExportTab() === 'css'
      ? this.theme.exportTokensCss()
      : this.theme.exportTokensJson();
  });

  selectMode(mode: ThemeMode): void {
    this.audio.playToggle();
    this.theme.setMode(mode);
  }

  selectUiStyle(style: UiStyleId): void {
    this.audio.playToggle();
    this.theme.setUiStyle(style);
  }

  selectTheme(id: ThemeId): void {
    this.audio.playToggle();
    this.theme.setTheme(id);
  }

  toggleCustomPicker(): void {
    this.audio.playClick();
    this.showCustomPicker.update(v => !v);
  }

  updateCustomAccent(hex: string): void {
    this.theme.setCustomAccent(hex, true);
  }

  exportCss(): void {
    this.audio.playSuccess();
    navigator.clipboard.writeText(this.theme.exportTokensCss()).then(() => {
      this.copiedCss.set(true);
      setTimeout(() => this.copiedCss.set(false), 2000);
    });
  }

  exportJson(): void {
    this.audio.playSuccess();
    navigator.clipboard.writeText(this.theme.exportTokensJson()).then(() => {
      this.copiedJson.set(true);
      setTimeout(() => this.copiedJson.set(false), 2000);
    });
  }
}
