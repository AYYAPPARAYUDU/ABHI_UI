import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ThemeService } from '../../services/theme';
import { AudioService } from '../../services/audio';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar {
  theme = inject(ThemeService);
  audio = inject(AudioService);

  @Output() openPalette = new EventEmitter<void>();

  navLinks = [
    { label: 'Profile', route: '/portfolio', badge: 'Home' },
    { label: 'Quantum', route: '/quantum-worlds', badge: '6 Worlds' },
    { label: '4D Spatial', route: '/spatial-4d', badge: '4D' },
    { label: '3D Avatars', route: '/characters-3d', badge: 'GLB' },
    { label: 'Holo-Lab', route: '/holo-lab', badge: 'WebGL' },
    { label: 'Graphs', route: '/dashboards', badge: 'Live' },
    { label: 'Components', route: '/components', badge: '79+' },
    { label: 'Engine Room', route: '/tech-matrix', badge: '4D' },
    { label: 'Design Tokens', route: '/theme-studio', badge: '12' }
  ];

  onThemeCycle(): void {
    this.audio.playToggle();
    this.theme.cycleTheme();
  }

  onAudioToggle(): void {
    this.audio.toggleMute();
  }

  onCmdTrigger(): void {
    this.audio.playClick();
    this.openPalette.emit();
  }

  onLinkHover(): void {
    this.audio.playHover();
  }

  onLinkClick(): void {
    this.audio.playClick();
  }
}
