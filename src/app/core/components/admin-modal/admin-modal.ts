import { Component, inject, signal, ViewChild, ElementRef, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { AudioService } from '../../services/audio';

@Component({
  selector: 'app-admin-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-modal.html',
  styleUrl: './admin-modal.scss'
})
export class AdminModal {
  auth = inject(AuthService);
  audio = inject(AudioService);

  @ViewChild('passInput') passInputRef?: ElementRef<HTMLInputElement>;

  enteredKey = signal<string>('');
  showKey = signal<boolean>(false);
  hasError = signal<boolean>(false);
  errorMessage = signal<string>('');

  constructor() {
    effect(() => {
      if (this.auth.isAuthModalOpen()) {
        this.enteredKey.set('');
        this.hasError.set(false);
        setTimeout(() => {
          this.passInputRef?.nativeElement.focus();
        }, 100);
      }
    });
  }

  onSubmit(): void {
    const key = this.enteredKey().trim();
    if (!key) {
      this.hasError.set(true);
      this.errorMessage.set('Please enter administrator passkey.');
      return;
    }

    const success = this.auth.verifyPasskey(key);
    if (!success) {
      this.hasError.set(true);
      this.errorMessage.set('Invalid passkey. Access denied.');
      this.audio.playClick();
    } else {
      this.hasError.set(false);
    }
  }

  onClose(): void {
    this.auth.closeAuthModal();
  }
}
