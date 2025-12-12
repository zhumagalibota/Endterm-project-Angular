import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../services/favorites.service';
import { ItemsService } from '../../services/items.service';
import { BookDetails } from '../../interfaces/book.interface';
import { forkJoin, of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';

/**
 * FAVORITES COMPONENT
 * 
 * Shows user's favorite books
 * Loads book details for each favorited ID
 */
@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './favorites.component.html',
  styleUrls: ['./favorites.component.css']
})
export class FavoritesComponent implements OnInit {
  favoriteBooks: BookDetails[] = [];
  loading = false;
  error = '';

  private favoritesService = inject(FavoritesService);
  private itemsService = inject(ItemsService);

  ngOnInit() {
    this.loadFavorites();
  }

  /**
   * LOAD FAVORITES
   * 
   * Gets favorite IDs from service, then loads book details for each
   */
  loadFavorites() {
    this.loading = true;
    this.error = '';

    // Subscribe to favorites$ Observable
    this.favoritesService.favorites$.pipe(
      switchMap((favoriteIds: string[]) => {
        if (favoriteIds.length === 0) {
          return of([]);
        }

        // Load details for each favorite
        const requests = favoriteIds.map((id: string) => {
          const bookId = id.replace('/works/', '');
          return this.itemsService.getItemById(bookId).pipe(
            catchError(() => of(null))
          );
        });

        return forkJoin(requests);
      })
    ).subscribe({
      next: (books: any) => {
        this.favoriteBooks = books.filter((book: any) => book !== null) as BookDetails[];
        this.loading = false;
      },
      error: (error: any) => {
        this.error = 'Failed to load favorites';
        this.loading = false;
      }
    });
  }


  removeFavorite(bookKey: string) {
    this.favoritesService.removeFavorite(bookKey).then(() => {

    }).catch((error: any) => {
      console.error('Failed to remove favorite:', error);
    });
  }


  clearAll() {
    if (!confirm('Remove all favorites?')) {
      return;
    }

    this.favoritesService.clearAllFavorites().then(() => {
    }).catch((error: any) => {
      console.error('Failed to clear favorites:', error);
    });
  }

  getCoverUrl(book: BookDetails): string {
    if (!book.covers || book.covers.length === 0) {
      return 'https://via.placeholder.com/200x300?text=No+Cover';
    }
    return this.itemsService.getCoverUrl(book.covers[0], 'M');
  }

 
  getBookId(key: string): string {
    return key.replace('/works/', '');
  }
}