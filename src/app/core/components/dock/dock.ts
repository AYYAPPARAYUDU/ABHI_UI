import { Component, EventEmitter, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AudioService } from '../../services/audio';

interface DockItem {
  id: string;
  label: string;
  route?: string;
  iconPath: string;
  isAction?: boolean;
  scale: number;
}

@Component({
  selector: 'app-dock',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dock.html',
  styleUrl: './dock.scss'
})
export class Dock {
  audio = inject(AudioService);
  router = inject(Router);

  @Output() openSettings = new EventEmitter<void>();
  @Output() openPalette = new EventEmitter<void>();

  items: DockItem[] = [
    {
      id: 'portfolio',
      label: 'Profile',
      route: '/portfolio',
      iconPath: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6',
      scale: 1
    },
    {
      id: 'quantum-worlds',
      label: 'Quantum Core & Colony',
      route: '/quantum-worlds',
      iconPath: 'M12 2l8.66 5v10L12 22l-8.66-5V7L12 2zm0 4.5L6.5 9.68v4.64L12 17.5l5.5-3.18V9.68L12 6.5z',
      scale: 1
    },
    {
      id: 'spatial-4d',
      label: '4D & Spatial Worlds',
      route: '/spatial-4d',
      iconPath: 'M12 2l9 4.5v11L12 22l-9-4.5v-11L12 2zm0 0v20m9-15.5L12 11 3 6.5m18 11L12 13 3 17.5',
      scale: 1
    },
    {
      id: 'characters-3d',
      label: '3D Characters',
      route: '/characters-3d',
      iconPath: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
      scale: 1
    },
    {
      id: 'holo-lab',
      label: '3D Holo-Lab',
      route: '/holo-lab',
      iconPath: 'M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z',
      scale: 1
    },
    {
      id: 'dashboards',
      label: 'Analytics & Graphs',
      route: '/dashboards',
      iconPath: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      scale: 1
    },
    {
      id: 'diagrams',
      label: 'Node Diagrams',
      route: '/diagrams',
      iconPath: 'M4 5a2 2 0 012-2h3a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm10 0a2 2 0 012-2h3a2 2 0 012 2v2a2 2 0 01-2 2h-3a2 2 0 01-2-2V5zM4 17a2 2 0 012-2h3a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10-5h4m-2-2v4M9 6h5m-5 12h5',
      scale: 1
    },
    {
      id: 'components',
      label: 'Component Foundry',
      route: '/components',
      iconPath: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
      scale: 1
    },
    {
      id: 'tech-matrix',
      label: 'The Engine Room',
      route: '/tech-matrix',
      iconPath: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
      scale: 1
    },
    {
      id: 'dsa-engine',
      label: 'DSA Algorithmic Core',
      route: '/dsa-engine',
      iconPath: 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z',
      scale: 1
    },
    {
      id: 'theme-studio',
      label: 'Design Tokens Studio',
      route: '/theme-studio',
      iconPath: 'M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01',
      scale: 1
    },
    {
      id: 'settings',
      label: 'Settings & Themes',
      isAction: true,
      iconPath: 'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z',
      scale: 1
    }
  ];

  onMouseMove(event: MouseEvent, index: number): void {
    this.items.forEach((item, i) => {
      const distance = Math.abs(index - i);
      if (distance === 0) {
        item.scale = 1.35;
      } else if (distance === 1) {
        item.scale = 1.18;
      } else if (distance === 2) {
        item.scale = 1.05;
      } else {
        item.scale = 1;
      }
    });
  }

  onMouseLeave(): void {
    this.items.forEach(item => item.scale = 1);
  }

  onItemClick(item: DockItem): void {
    this.audio.playClick();
    if (item.id === 'settings') {
      this.openSettings.emit();
    } else if (item.id === 'search') {
      this.openPalette.emit();
    }
  }

  onItemHover(): void {
    this.audio.playHover();
  }

  isActive(route?: string): boolean {
    return route ? this.router.url === route : false;
  }
}
