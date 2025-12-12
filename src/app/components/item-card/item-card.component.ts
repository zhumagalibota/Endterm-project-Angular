import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Book } from '../../interfaces/book.interface';

@Component({
  selector: 'app-item-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './item-card.component.html',
  styleUrls: ['./item-card.component.css']
})
export class ItemCardComponent {
  @Input() book!: Book;

  getCoverUrl(): string {
    if (!this.book.cover_i) {
      return 'assets/images/no-cover.png';
    }
    return `https://covers.openlibrary.org/b/id/${this.book.cover_i}-M.jpg`;
  }

  getBookId(): string {
    return this.book.key.replace('/works/', '');
  }
}