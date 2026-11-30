import { Component, EventEmitter, Input, Output, inject, signal, effect, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DsaService, SearchItem } from '../../services/dsa';
import { AudioService } from '../../services/audio';

@Component({
  selector: 'app-command-palette',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './command-palette.html',
  styleUrl: './command-palette.scss'
})
export class CommandPalette {
  dsa = inject(DsaService);
  audio = inject(AudioService);
  router = inject(Router);

  @Input() isOpen = false;
  @Output() close = new EventEmitter<void>();

  @ViewChild('searchInput') searchInputRef?: ElementRef<HTMLInputElement>;

  searchQuery = signal<string>('');
  selectedIndex = signal<number>(0);
  results = signal<SearchItem[]>([]);

  constructor() {
    effect(() => {
      const q = this.searchQuery();
      const matches = this.dsa.searchTrie.searchPrefix(q);
      this.results.set(matches);
      this.selectedIndex.set(0);
    });
  }

  ngOnChanges(): void {
    if (this.isOpen) {
      this.searchQuery.set('');
      setTimeout(() => {
        this.searchInputRef?.nativeElement.focus();
      }, 50);
    }
  }

  onKeyDown(event: KeyboardEvent): void {
    const list = this.results();
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.audio.playHover();
      this.selectedIndex.update(i => (i + 1) % (list.length || 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.audio.playHover();
      this.selectedIndex.update(i => (i - 1 + list.length) % (list.length || 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const selected = list[this.selectedIndex()];
      if (selected) {
        this.selectItem(selected);
      }
    } else if (event.key === 'Escape') {
      this.onClose();
    }
  }

  selectItem(item: SearchItem): void {
    this.audio.playClick();
    if (item.route) {
      this.router.navigateByUrl(item.route);
    }
    this.onClose();
  }

  onClose(): void {
    this.audio.playClick();
    this.close.emit();
  }
}
