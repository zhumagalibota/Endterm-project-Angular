import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { ItemsService, BookDetails } from '../../services/items.service';

@Component({
  selector: 'app-item-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.css']
})
export class ItemDetailsComponent implements OnInit {
  book: BookDetails | null = null;
  loading = true;
  error = '';
  notFound = false;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);
  private itemsService = inject(ItemsService);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadBookDetails(id);
      } else {
        this.notFound = true;
        this.loading = false;
      }
    });
  }

  loadBookDetails(id: string) {
    this.loading = true;
    this.error = '';
    this.notFound = false;

    this.itemsService.getItemById(id).subscribe({
      next: (data) => {
        this.book = data;
        this.loading = false;
      },
      error: (err) => {
        if (err.status === 404) {
          this.notFound = true;
          this.error = 'Book not found';
        } else {
          this.error = 'Failed to load book details. Please try again.';
        }
        this.loading = false;
        console.error('Error loading book details:', err);
      }
    });
  }

  goBack() {
    this.location.back();
  }

  goToList() {
    this.router.navigateByUrl('/items');
  }

  getCoverUrl(coverId: number): string {
    return `https://covers.openlibrary.org/b/id/${coverId}-L.jpg`;
  }

  getDescription(): string {
    if (!this.book?.description) return 'No description available';
    return typeof this.book.description === 'string' 
      ? this.book.description 
      : this.book.description.value || 'No description available';
  }
}