import {
  Component,
  EventEmitter,
  forwardRef,
  Input,
  Output,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-custom-input',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomInputComponent),
      multi: true
    }
  ],
  template: `
    <div class="custom-field" [class.is-disabled]="disabled" [class.has-error]="!!error" [class.size-sm]="size === 'sm'">
      @if (label) {
        <label class="field-label" [attr.for]="inputId">
          <span>{{ label }}</span>
          @if (required) {
            <span class="required-star">*</span>
          }
        </label>
      }

      <div class="input-shell" [class.is-focused]="focused()">
        @if (type === 'search') {
          <svg class="prefix-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        }

        <input
          [id]="inputId"
          class="field-input"
          [type]="effectiveType()"
          [value]="internalValue()"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [readOnly]="readonly"
          [attr.aria-invalid]="!!error"
          (input)="onInput($event)"
          (focus)="onFocus()"
          (blur)="onBlur()"
        />

        @if (type === 'password') {
          <button
            type="button"
            class="action-btn"
            (click)="togglePasswordVisibility()"
            [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
            tabindex="-1"
          >
            @if (showPassword()) {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
              </svg>
            } @else {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            }
          </button>
        }

        @if (clearable && internalValue() && !disabled && !readonly) {
          <button
            type="button"
            class="action-btn"
            (click)="clearValue()"
            aria-label="Clear input"
            tabindex="-1"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        }
      </div>

      @if (error) {
        <span class="field-error">{{ error }}</span>
      } @else if (hint) {
        <span class="field-hint">{{ hint }}</span>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .custom-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-family: var(--font-main);
    }

    .field-label {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .required-star {
      color: var(--accent, var(--accent-primary));
    }

    .input-shell {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      height: 38px;
      padding: 0 0.75rem;
      background: var(--input-bg, var(--bg-glass));
      border: 1px solid var(--input-border, var(--border-subtle));
      border-radius: var(--radius-sm, 8px);
      transition: border-color var(--transition-smooth), box-shadow var(--transition-smooth),
        background var(--transition-smooth);

      &.is-focused {
        border-color: var(--input-focus, var(--accent, var(--accent-primary)));
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent, var(--accent-primary)) 18%, transparent);
      }
    }

    .size-sm .input-shell {
      height: 32px;
      padding: 0 0.6rem;
    }

    .has-error .input-shell {
      border-color: #ef4444;
    }

    .is-disabled .input-shell {
      opacity: 0.55;
      cursor: not-allowed;
    }

    .prefix-icon {
      width: 15px;
      height: 15px;
      flex-shrink: 0;
      color: var(--text-muted);
    }

    .field-input {
      flex: 1;
      min-width: 0;
      border: none;
      outline: none;
      background: transparent;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.84rem;

      &::placeholder {
        color: var(--text-muted);
      }

      &:disabled {
        cursor: not-allowed;
      }
    }

    .action-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      padding: 0;
      border: none;
      border-radius: 4px;
      background: transparent;
      color: var(--text-muted);
      cursor: pointer;
      flex-shrink: 0;
      transition: color 0.15s ease, background 0.15s ease;

      svg {
        width: 14px;
        height: 14px;
      }

      &:hover {
        color: var(--accent, var(--accent-primary));
        background: color-mix(in srgb, var(--accent, var(--accent-primary)) 12%, transparent);
      }
    }

    .field-hint {
      font-size: 0.72rem;
      color: var(--text-muted);
    }

    .field-error {
      font-size: 0.72rem;
      color: #f87171;
    }
  `]
})
export class CustomInputComponent implements ControlValueAccessor {
  private static nextId = 0;
  readonly inputId = `abhi-input-${++CustomInputComponent.nextId}`;

  @Input() label = '';
  @Input() placeholder = '';
  @Input() type: 'text' | 'password' | 'email' | 'number' | 'search' | 'url' | 'tel' = 'text';
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() required = false;
  @Input() clearable = false;
  @Input() hint = '';
  @Input() error = '';
  @Input() size: 'sm' | 'md' = 'md';

  @Input() set value(v: string) {
    this.internalValue.set(v ?? '');
  }
  @Output() valueChange = new EventEmitter<string>();

  readonly internalValue = signal<string>('');
  readonly focused = signal<boolean>(false);
  readonly showPassword = signal<boolean>(false);

  private onChange: (val: string) => void = () => {};
  private onTouched: () => void = () => {};

  effectiveType(): string {
    if (this.type === 'password' && this.showPassword()) return 'text';
    return this.type;
  }

  writeValue(val: string | null): void {
    this.internalValue.set(val ?? '');
  }

  registerOnChange(fn: (val: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onInput(event: Event): void {
    const val = (event.target as HTMLInputElement).value;
    this.internalValue.set(val);
    this.onChange(val);
    this.valueChange.emit(val);
  }

  onFocus(): void {
    this.focused.set(true);
  }

  onBlur(): void {
    this.focused.set(false);
    this.onTouched();
  }

  togglePasswordVisibility(): void {
    this.showPassword.set(!this.showPassword());
  }

  clearValue(): void {
    this.internalValue.set('');
    this.onChange('');
    this.valueChange.emit('');
  }
}
