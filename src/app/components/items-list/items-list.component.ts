import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ItemsService, Book } from '../../services/items.service';
import { ItemCardComponent } from '../item-card/item-card.component';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ItemCardComponent],
  templateUrl: './items-list.component.html',
  styleUrls: ['./items-list.component.css']
})
export class ItemsListComponent implements OnInit {
  books: Book[] = [];
  loading = false;
  error = '';
  searchQuery = '';
  
  private itemsService = inject(ItemsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  ngOnInit() {
    // Subscribe to query params to handle URL changes
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['q'] || '';
      this.loadBooks();
    });
  }

  loadBooks() {
    this.loading = true;
    this.error = '';
    
    this.itemsService.getItems(this.searchQuery).subscribe({
      next: (data) => {
        this.books = data;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load books. Please try again.';
        this.loading = false;
        console.error('Error loading books:', err);
      }
    });
  }

  onSearch() {
    // Update URL with search query
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: this.searchQuery || null },
      queryParamsHandling: 'merge'
    });
  }

  clearSearch() {
    this.searchQuery = '';
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: null },
      queryParamsHandling: 'merge'
    });
  }
}