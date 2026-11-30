import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  ThemeService,
  ThemeId,
  ThemeMode,
  UiStyleId
} from '../../services/theme';
import { AudioService } from '../../services/audio';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-settings-drawer',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings-drawer.html',
  styleUrl: './settings-drawer.scss'
})
export class SettingsDrawer {
  theme = inject(ThemeService);
  audio = inject(AudioService);
  auth = inject(AuthService);

  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();
  @Output() openPalette = new EventEmitter<void>();

  showCustomPicker = signal<boolean>(false);

  readonly customColorDots = [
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

  selectMode(mode: ThemeMode): void {
    this.audio.playToggle();
    this.theme.setMode(mode);
  }

  selectTheme(id: ThemeId): void {
    this.audio.playToggle();
    this.theme.setTheme(id);
  }

  selectUiStyle(style: UiStyleId): void {
    this.audio.playToggle();
    this.theme.setUiStyle(style);
  }

  toggleCustomPicker(): void {
    this.audio.playClick();
    this.showCustomPicker.update(v => !v);
  }

  updateCustomAccent(hex: string): void {
    this.theme.setCustomAccent(hex, true);
  }

  onClose(): void {
    this.audio.playClick();
    this.close.emit();
  }

  requestAdminUnlock(): void {
    this.auth.openAuthModal();
  }
}
