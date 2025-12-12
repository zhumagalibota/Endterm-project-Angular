import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ItemsService } from '../../services/items.service';
import { Book } from '../../interfaces/book.interface';
import { Subject, Subscription } from 'rxjs';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './items-list.component.html',
  styleUrls: ['./items-list.component.css']
})
export class ItemsListComponent implements OnInit, OnDestroy {
  books: Book[] = [];
  loading = false;
  error = '';
  
   currentPage = 1;
  itemsPerPage = 20;
  totalItems = 0;
  totalPages = 0;
  
   private searchSubject = new Subject<string>();
  searchQuery = '';
  
  private searchSubscription?: Subscription;
  private routeSubscription?: Subscription;

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private itemsService = inject(ItemsService);

  ngOnInit() {
     this.routeSubscription = this.route.queryParams.subscribe((params: any) => {
      this.currentPage = parseInt(params['page']) || 1;
      this.itemsPerPage = parseInt(params['limit']) || 20;
      this.searchQuery = params['q'] || '';
      this.loadBooks();
    });

     this.searchSubscription = this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => {
        this.loading = true;
        return this.itemsService.getItems(query, {
          page: 1,
          itemsPerPage: this.itemsPerPage
        });
      })
    ).subscribe({
      next: (result: any) => {
        this.books = result.books;
        this.totalItems = result.total;
        this.totalPages = Math.ceil(result.total / this.itemsPerPage);
        this.loading = false;
        this.updateUrl();
      },
      error: (error: any) => {
        this.error = error.message;
        this.loading = false;
      }
    });
  }

  ngOnDestroy() {
    this.searchSubscription?.unsubscribe();
    this.routeSubscription?.unsubscribe();
  }

  loadBooks() {
    this.loading = true;
    this.itemsService.getItems(this.searchQuery, {
      page: this.currentPage,
      itemsPerPage: this.itemsPerPage
    }).subscribe({
      next: (result: any) => {
        this.books = result.books;
        this.totalItems = result.total;
        this.totalPages = Math.ceil(result.total / this.itemsPerPage);
        this.loading = false;
      },
      error: (error: any) => {
        this.error = error.message;
        this.loading = false;
      }
    });
  }

  onSearch(query: string) {
    this.searchQuery = query;
    this.searchSubject.next(query);
  }

  onPageChange(page: number) {
    this.currentPage = page;
    this.updateUrl();
    this.loadBooks();
    window.scrollTo(0, 0);
  }

  onItemsPerPageChange(limit: number) {
    this.itemsPerPage = limit;
    this.currentPage = 1;
    this.updateUrl();
    this.loadBooks();
  }

  private updateUrl() {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        q: this.searchQuery || null,
        page: this.currentPage,
        limit: this.itemsPerPage
      },
      queryParamsHandling: 'merge'
    });
  }

  getCoverUrl(coverId: number | undefined): string {
    return this.itemsService.getCoverUrl(coverId, 'M');
  }
}