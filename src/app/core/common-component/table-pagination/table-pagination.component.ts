import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Table pagination bar — ported from voicebot_an_gui (common-component/table-pagination).
 *
 *   <app-table-pagination
 *     [page]="page()" [pageSize]="pageSize()" [totalItems]="total()"
 *     (pageChange)="onPage($event)" (pageSizeChange)="onPageSize($event)">
 *   </app-table-pagination>
 */
@Component({
  selector: 'app-table-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table-pagination.component.html',
  styleUrl: './table-pagination.component.scss'
})
export class TablePaginationComponent {
  @Input() page = 1;
  @Input() pageSize = 10;
  @Input() totalItems = 0;

  @Input() set pageSizeOptions(v: number[]) {
    this._pageSizeOptions = [...v];
  }
  get pageSizeOptions(): number[] {
    const opts = this._pageSizeOptions;
    return opts.includes(this.pageSize) ? opts : [...opts, this.pageSize].sort((a, b) => a - b);
  }
  private _pageSizeOptions = [10, 25, 50, 100];

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  isPageSizeOpen = false;
  pageSizeMenuPosition: { top: number; left: number } | null = null;
  pageSizeMenuPlacement: 'above' | 'below' = 'below';

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  get startIndex(): number {
    return this.totalItems === 0 ? 0 : (this.page - 1) * this.pageSize + 1;
  }

  get endIndex(): number {
    return Math.min(this.page * this.pageSize, this.totalItems);
  }

  get pageNumbers(): number[] {
    const total = this.totalPages;
    const windowSize = 5;
    if (total <= windowSize) return Array.from({ length: total }, (_, i) => i + 1);
    let start = this.page - 1 - Math.floor(windowSize / 2);
    start = Math.max(0, Math.min(start, total - windowSize));
    return Array.from({ length: windowSize }, (_, i) => start + i + 1);
  }

  goToPage(p: number): void {
    if (p < 1 || p > this.totalPages || p === this.page) return;
    this.pageChange.emit(p);
  }

  onPageSizeChange(size: number): void {
    if (size !== this.pageSize) this.pageSizeChange.emit(size);
  }

  togglePageSizeMenu(event: MouseEvent): void {
    event.stopPropagation();
    if (this.isPageSizeOpen) {
      this.isPageSizeOpen = false;
      this.pageSizeMenuPosition = null;
      return;
    }
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const padding = 8;
    const menuHeight = 16 + this.pageSizeOptions.length * 32;
    const opensAbove =
      rect.bottom + menuHeight > window.innerHeight - padding && rect.top - menuHeight >= padding;
    this.pageSizeMenuPlacement = opensAbove ? 'above' : 'below';
    this.pageSizeMenuPosition = { top: opensAbove ? rect.top : rect.bottom + 4, left: rect.left };
    this.isPageSizeOpen = true;
  }

  selectPageSize(size: number): void {
    this.onPageSizeChange(size);
    this.isPageSizeOpen = false;
    this.pageSizeMenuPosition = null;
  }

  @HostListener('document:click')
  closeOnOutsideClick(): void {
    this.isPageSizeOpen = false;
    this.pageSizeMenuPosition = null;
  }

  @HostListener('window:scroll')
  @HostListener('window:resize')
  closeOnViewportChange(): void {
    if (this.isPageSizeOpen) this.closeOnOutsideClick();
  }
}
