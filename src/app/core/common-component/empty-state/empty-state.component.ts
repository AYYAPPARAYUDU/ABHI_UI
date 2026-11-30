import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './empty-state.component.html',
  styleUrl: './empty-state.component.scss'
})
export class EmptyStateComponent {
  @Input() icon: 'inbox' | 'search' | 'folder' | 'error' | 'database' | string = 'inbox';
  @Input() message = 'No data found.';
  @Input() subMessage?: string;
  /** Smaller, inline variant for empty states nested inside another table/row. */
  @Input() compact = false;
}
