import {
  Component,
  computed,
  EventEmitter,
  forwardRef,
  HostListener,
  Input,
  Output,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

export interface CustomSelectOption<T = unknown> {
  label: string;
  value: T;
  disabled?: boolean;
}

@Component({
  selector: 'app-custom-select',
  standalone: true,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomSelectComponent),
      multi: true
    }
  ],
  template: `
    <div
      class="custom-select-field"
      [class.is-disabled]="disabled"
      [class.has-error]="!!error"
      [class.size-sm]="size === 'sm'"
      (click)="$event.stopPropagation()"
    >
      @if (label) {
        <label class="select-label">
          <span>{{ label }}</span>
          @if (required) {
            <span class="required-star">*</span>
          }
        </label>
      }

      <div class="select-wrapper">
        <button
          type="button"
          class="select-trigger"
          [class.is-open]="isOpen()"
          [disabled]="disabled"
          [attr.aria-expanded]="isOpen()"
          aria-haspopup="listbox"
          (click)="toggleOpen()"
        >
          <span class="trigger-text" [class.is-placeholder]="!selectedOption()">
            {{ selectedOption()?.label || placeholder }}
          </span>

          <span class="trigger-icons">
            @if (clearable && selectedOption() && !disabled) {
              <span
                role="button"
                tabindex="0"
                class="clear-btn"
                aria-label="Clear selection"
                (click)="clearSelection($event)"
                (keydown.enter)="clearSelection($event)"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </span>
            }

            <svg
              class="chevron-icon"
              [class.rotated]="isOpen()"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </span>
        </button>

        @if (isOpen()) {
          <div class="select-dropdown" role="listbox">
            @if (searchable) {
              <div class="dropdown-search">
                <input
                  type="text"
                  class="search-input"
                  placeholder="Search..."
                  [value]="searchTerm()"
                  (input)="onSearch($event)"
                  (click)="$event.stopPropagation()"
                />
              </div>
            }

            <div class="dropdown-list">
              @for (opt of filteredOptions(); track opt.value) {
                <button
                  type="button"
                  role="option"
                  class="dropdown-option"
                  [class.is-selected]="opt.value === selectedValue()"
                  [class.is-disabled]="opt.disabled"
                  [disabled]="opt.disabled"
                  [attr.aria-selected]="opt.value === selectedValue()"
                  (click)="selectOption(opt)"
                >
                  <span class="option-label">{{ opt.label }}</span>
                  @if (opt.value === selectedValue()) {
                    <svg class="check-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  }
                </button>
              } @empty {
                <div class="dropdown-empty">No matching options</div>
              }
            </div>
          </div>
        }
      </div>

      @if (error) {
        <span class="select-error">{{ error }}</span>
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }

    .custom-select-field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      font-family: var(--font-main);
    }

    .select-label {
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

    .select-wrapper {
      position: relative;
    }

    .select-trigger {
      width: 100%;
      height: 38px;
      padding: 0 0.75rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      background: var(--input-bg, var(--bg-glass));
      border: 1px solid var(--input-border, var(--border-subtle));
      border-radius: var(--radius-sm, 8px);
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.84rem;
      cursor: pointer;
      text-align: left;
      transition: border-color var(--transition-smooth), box-shadow var(--transition-smooth);

      &:hover:not(:disabled) {
        border-color: var(--input-focus, var(--accent, var(--accent-primary)));
      }

      &.is-open {
        border-color: var(--input-focus, var(--accent, var(--accent-primary)));
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent, var(--accent-primary)) 18%, transparent);
      }

      &:disabled {
        opacity: 0.55;
        cursor: not-allowed;
      }
    }

    .size-sm .select-trigger {
      height: 32px;
      padding: 0 0.6rem;
      font-size: 0.78rem;
    }

    .has-error .select-trigger {
      border-color: #ef4444;
    }

    .trigger-text {
      flex: 1;
      min-width: 0;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &.is-placeholder {
        color: var(--text-muted);
      }
    }

    .trigger-icons {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      flex-shrink: 0;
    }

    .clear-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 18px;
      height: 18px;
      border-radius: 4px;
      color: var(--text-muted);

      svg {
        width: 13px;
        height: 13px;
      }

      &:hover {
        color: var(--accent, var(--accent-primary));
      }
    }

    .chevron-icon {
      width: 15px;
      height: 15px;
      color: var(--accent, var(--accent-primary));
      transition: transform 0.2s ease;

      &.rotated {
        transform: rotate(180deg);
      }
    }

    .select-dropdown {
      position: absolute;
      top: calc(100% + 4px);
      left: 0;
      right: 0;
      z-index: 50;
      background: var(--bg-secondary);
      border: 1px solid var(--input-focus, var(--border-focus, var(--border-subtle)));
      border-radius: var(--radius-sm, 8px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
      overflow: hidden;
      backdrop-filter: blur(var(--glass-blur, 16px));
    }

    .dropdown-search {
      padding: 0.4rem;
      border-bottom: 1px solid var(--input-border, var(--border-subtle));
    }

    .search-input {
      width: 100%;
      height: 30px;
      padding: 0 0.55rem;
      background: var(--input-bg, var(--bg-glass));
      border: 1px solid var(--input-border, var(--border-subtle));
      border-radius: 6px;
      color: var(--text-primary);
      font-size: 0.78rem;
      outline: none;

      &:focus {
        border-color: var(--input-focus, var(--accent, var(--accent-primary)));
      }
    }

    .dropdown-list {
      max-height: 220px;
      overflow-y: auto;
      padding: 0.25rem;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .dropdown-option {
      width: 100%;
      padding: 0.45rem 0.6rem;
      border: none;
      border-radius: 6px;
      background: transparent;
      color: var(--text-primary);
      font-family: inherit;
      font-size: 0.82rem;
      text-align: left;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.5rem;
      transition: background 0.15s ease, color 0.15s ease;

      &:hover:not(:disabled) {
        background: color-mix(in srgb, var(--accent, var(--accent-primary)) 14%, transparent);
      }

      &.is-selected {
        background: var(--accent, var(--accent-primary));
        color: var(--accent-contrast, #ffffff);
      }

      &.is-disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
    }

    .check-icon {
      width: 14px;
      height: 14px;
      flex-shrink: 0;
    }

    .dropdown-empty {
      padding: 0.75rem;
      text-align: center;
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .select-error {
      font-size: 0.72rem;
      color: #f87171;
    }
  `]
})
export class CustomSelectComponent implements ControlValueAccessor {
  @Input() label = '';
  @Input() placeholder = 'Select an option';
  @Input() set options(opts: CustomSelectOption[]) {
    this._options.set(opts ?? []);
  }
  @Input() disabled = false;
  @Input() required = false;
  @Input() searchable = false;
  @Input() clearable = false;
  @Input() error = '';
  @Input() size: 'sm' | 'md' = 'md';

  @Input() set value(v: unknown) {
    this.selectedValue.set(v);
  }
  @Output() valueChange = new EventEmitter<unknown>();

  private readonly _options = signal<CustomSelectOption[]>([]);
  readonly selectedValue = signal<unknown>(null);
  readonly isOpen = signal<boolean>(false);
  readonly searchTerm = signal<string>('');

  readonly selectedOption = computed(() =>
    this._options().find((o) => o.value === this.selectedValue()) ?? null
  );

  readonly filteredOptions = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    if (!q) return this._options();
    return this._options().filter((o) => o.label.toLowerCase().includes(q));
  });

  private onChange: (val: unknown) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(val: unknown): void {
    this.selectedValue.set(val);
  }

  registerOnChange(fn: (val: unknown) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  toggleOpen(): void {
    if (this.disabled) return;
    this.isOpen.set(!this.isOpen());
    if (!this.isOpen()) {
      this.searchTerm.set('');
      this.onTouched();
    }
  }

  selectOption(opt: CustomSelectOption): void {
    if (opt.disabled) return;
    this.selectedValue.set(opt.value);
    this.onChange(opt.value);
    this.valueChange.emit(opt.value);
    this.isOpen.set(false);
    this.searchTerm.set('');
    this.onTouched();
  }

  clearSelection(event: Event): void {
    event.stopPropagation();
    this.selectedValue.set(null);
    this.onChange(null);
    this.valueChange.emit(null);
    this.onTouched();
  }

  onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  closeDropdown(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.searchTerm.set('');
      this.onTouched();
    }
  }
}
