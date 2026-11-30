import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AudioService } from '../../core/services/audio';
import { AuthService } from '../../core/services/auth';

export interface ComponentPropSpec {
  name: string;
  type: string;
  default: string;
  description: string;
}

@Component({
  selector: 'app-code-preview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './code-preview.html',
  styleUrl: './code-preview.scss'
})
export class CodePreview {
  private audio = inject(AudioService);
  auth = inject(AuthService);

  @Input() title = 'Component Preview';
  @Input() description = '';
  @Input() codeSnippet = '';
  @Input() badge = 'Angular Standalone';
  @Input() fileName = 'component.ts';
  @Input() apiSpecs: ComponentPropSpec[] = [
    { name: '@Input() variant', type: "'default' | 'glow' | 'cyber'", default: "'default'", description: 'Visual surface framing style' },
    { name: '@Input() size', type: "'sm' | 'md' | 'lg'", default: "'md'", description: 'Component bounding dimensions' },
    { name: '@Input() disabled', type: 'boolean', default: 'false', description: 'Interactive trigger state' },
    { name: '@Output() action', type: 'EventEmitter<void>', default: '-', description: 'Dispatched on user interaction' }
  ];

  activeTab = signal<'preview' | 'code' | 'api'>('preview');
  copied = signal<boolean>(false);

  // Live Component Knobs (Size, State)
  knobSize = signal<'sm' | 'md' | 'lg'>('md');
  knobState = signal<'default' | 'active' | 'loading' | 'disabled'>('default');

  setTab(tab: 'preview' | 'code' | 'api'): void {
    this.audio.playToggle();
    this.activeTab.set(tab);
  }

  copyCode(): void {
    if (!this.codeSnippet) return;
    this.audio.playSuccess();
    navigator.clipboard.writeText(this.codeSnippet).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    });
  }

  handleDownload(): void {
    if (!this.codeSnippet) return;

    if (!this.auth.isAdmin()) {
      // Require Admin passkey 'abhi'
      this.auth.openAuthModal({
        fileName: this.fileName,
        content: this.codeSnippet
      });
    } else {
      // Admin already verified
      this.auth.executeFileDownload(this.fileName, this.codeSnippet);
    }
  }
}
