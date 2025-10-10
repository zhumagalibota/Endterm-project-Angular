import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BooksService } from '../services/books.service';

@Component({
  selector: 'app-books-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './books-list.component.html',
  styleUrls: ['./books-list.component.css']
})
export class BooksListComponent {
  books: any[] = [];
  loading = false;
  error = '';
  
  private booksService = inject(BooksService);

  loadBooks() {
    this.loading = true;
    this.error = '';
    
    this.booksService.getPopularBooks().subscribe({
      next: (data) => {
        this.books = data.works || [];
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load books. Please try again.';
        this.loading = false;
        console.error('Error loading books:', err);
      }
    });
  }
}