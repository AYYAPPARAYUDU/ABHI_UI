import { Component, DestroyRef, HostListener, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Dock } from './core/components/dock/dock';
import { CommandPalette } from './core/components/command-palette/command-palette';
import { SettingsDrawer } from './core/components/settings-drawer/settings-drawer';
import { AdminModal } from './core/components/admin-modal/admin-modal';
import { AudioService } from './core/services/audio';
import { AuthService } from './core/services/auth';
import { SeoService } from './core/services/seo';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Dock, CommandPalette, SettingsDrawer, AdminModal],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  audio = inject(AudioService);
  auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly seo = inject(SeoService);
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    this.seo.updateForRoute(this.router.url);
    this.router.events
      .pipe(
        filter((e): e is NavigationEnd => e instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((e) => {
        this.seo.updateForRoute(e.urlAfterRedirects);
      });
  }

  isCmdPaletteOpen = signal<boolean>(false);
  isSettingsOpen = signal<boolean>(false);

  @HostListener('window:keydown', ['$event'])
  handleGlobalShortcuts(event: KeyboardEvent): void {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.toggleCmdPalette();
    }
  }

  toggleCmdPalette(): void {
    const next = !this.isCmdPaletteOpen();
    this.isCmdPaletteOpen.set(next);
    if (next) {
      this.audio.playToggle();
    }
  }

  toggleSettings(): void {
    const next = !this.isSettingsOpen();
    this.isSettingsOpen.set(next);
    if (next) {
      this.audio.playToggle();
    }
  }
}
