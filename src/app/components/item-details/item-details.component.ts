import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ItemsService } from '../../services/items.service';
import { FavoritesService } from '../../services/favorites.service';
import { BookDetails } from '../../interfaces/book.interface';
import { Observable } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
  selector: 'app-item-details',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.css']
})
export class ItemDetailsComponent implements OnInit {
  book: BookDetails | null = null;
  loading = true;
  error = '';
  isFavorite$!: Observable<boolean>;
 
  isToggling = false;

  private route = inject(ActivatedRoute);
  private itemsService = inject(ItemsService);
  private favoritesService = inject(FavoritesService);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadBook(id);
   
      this.isFavorite$ = this.favoritesService.isFavorite(`/works/${id}`);
    }
  }

  loadBook(id: string) {
    this.loading = true;
    this.itemsService.getItemById(id).subscribe({
      next: (book) => {
        this.book = book;
        this.loading = false;
      },
      error: (error) => {
        this.error = error.message;
        this.loading = false;
      }
    });
  }

  getCoverUrl(): string {
    if (!this.book || !this.book.covers || this.book.covers.length === 0) {
      return 'https://via.placeholder.com/400x600?text=No+Cover';
    }
    return this.itemsService.getCoverUrl(this.book.covers[0], 'L');
  }

 
  toggleFavorite() {
    if (!this.book || this.isToggling) {
      return;
    }

 
    this.isToggling = true;

 
    this.isFavorite$.pipe(take(1)).subscribe(isFav => {
      console.log('Current favorite state:', isFav);
      
      if (isFav) {
 
        console.log('Removing from favorites:', this.book!.key);
        this.favoritesService.removeFavorite(this.book!.key).then(() => {
          console.log('Removed successfully');
          this.isToggling = false;
        }).catch(error => {
          console.error('Remove failed:', error);
          this.isToggling = false;
        });
      } else {
 
        console.log('Adding to favorites:', this.book!.key);
        this.favoritesService.addFavorite(this.book!.key).then(() => {
          console.log('Added successfully');
          this.isToggling = false;
        }).catch(error => {
          console.error('Add failed:', error);
          this.isToggling = false;
        });
      }
    });
  }

  getAuthors(): string {
    if (!this.book || !this.book.authors || this.book.authors.length === 0) {
      return 'Unknown';
    }
    return this.book.authors.map((a: any) => a.name || 'unknown author').join(', ');
  }
}