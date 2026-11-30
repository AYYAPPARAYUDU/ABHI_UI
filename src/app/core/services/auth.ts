import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AudioService } from './audio';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  private audio = inject(AudioService);
  private isBrowser = isPlatformBrowser(this.platformId);

  // Default hardcoded password for now: 'abhi' (in future fetched from backend API)
  private readonly MASTER_KEY = 'abhi';

  readonly isAdmin = signal<boolean>(false);
  readonly isAuthModalOpen = signal<boolean>(false);
  readonly pendingDownloadPayload = signal<{ fileName: string; content: string } | null>(null);

  constructor() {
    if (this.isBrowser) {
      const savedSession = localStorage.getItem('nexus_admin_session');
      if (savedSession === 'true') {
        this.isAdmin.set(true);
      }
    }
  }

  openAuthModal(payload?: { fileName: string; content: string }): void {
    if (payload) {
      this.pendingDownloadPayload.set(payload);
    }
    this.isAuthModalOpen.set(true);
    this.audio.playToggle();
  }

  closeAuthModal(): void {
    this.isAuthModalOpen.set(false);
    this.pendingDownloadPayload.set(null);
  }

  verifyPasskey(enteredKey: string): boolean {
    if (enteredKey.trim() === this.MASTER_KEY) {
      this.isAdmin.set(true);
      if (this.isBrowser) {
        localStorage.setItem('nexus_admin_session', 'true');
      }
      this.audio.playSuccess();

      // If there was a pending download triggered before auth, execute it now!
      const payload = this.pendingDownloadPayload();
      if (payload) {
        this.executeFileDownload(payload.fileName, payload.content);
        this.pendingDownloadPayload.set(null);
      }

      this.isAuthModalOpen.set(false);
      return true;
    } else {
      this.audio.playClick();
      return false;
    }
  }

  revokeAdmin(): void {
    this.isAdmin.set(false);
    if (this.isBrowser) {
      localStorage.removeItem('nexus_admin_session');
    }
    this.audio.playToggle();
  }

  executeFileDownload(fileName: string, content: string): void {
    if (!content) return;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName.endsWith('.ts') ? fileName : `${fileName}.ts`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    this.audio.playSuccess();
  }

  downloadFile(fileName: string, content: string): void {
    this.executeFileDownload(fileName, content);
  }
}
