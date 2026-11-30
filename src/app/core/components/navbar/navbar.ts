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
    { label: 'Portfolio', route: '/portfolio', badge: '3D' },
    { label: 'Holo-Lab', route: '/holo-lab', badge: 'WebGL' },
    { label: 'Components', route: '/components', badge: '25+' },
    { label: 'DSA Engine', route: '/dsa-engine', badge: 'O(log N)' },
    { label: 'Tech Matrix', route: '/tech-matrix', badge: 'Specs' },
    { label: 'Theme Studio', route: '/theme-studio', badge: 'Tokens' }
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
