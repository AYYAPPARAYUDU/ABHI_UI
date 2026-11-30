import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-table-skeleton',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table-skeleton.component.html',
  styleUrl: './table-skeleton.component.scss'
})
export class TableSkeletonComponent {
  /** Relative width of each column — length of the array sets the column count. */
  @Input() columnFlex: number[] = [1, 1, 1, 1, 1];
  @Input() rows = 5;
  @Input() pagination = true;

  readonly pagerDots = [0, 1, 2, 3, 4];

  get rowIndexes(): number[] {
    return Array.from({ length: this.rows }, (_, i) => i);
  }

  // Deterministic pseudo-variation so shimmer bars don't line up in a uniform grid.
  barWidth(col: number, row: number): number {
    const seed = (col + 1) * 17 + (row + 2) * 31;
    return 45 + (seed % 40);
  }
}
