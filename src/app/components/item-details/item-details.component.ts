import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { BookDetails } from '../../services/items.service';
import * as ItemsActions from '../../items/state/items.actions';
import * as ItemsSelectors from '../../items/state/items.selectors';

@Component({
  selector: 'app-item-details',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './item-details.component.html',
  styleUrls: ['./item-details.component.css']
})
export class ItemDetailsComponent implements OnInit, OnDestroy {
  item$: Observable<BookDetails | null>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;

  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private location = inject(Location);

  constructor() {
    this.item$ = this.store.select(ItemsSelectors.selectSelectedItem);
    this.loading$ = this.store.select(ItemsSelectors.selectDetailsLoading);
    this.error$ = this.store.select(ItemsSelectors.selectDetailsError);
  }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.store.dispatch(ItemsActions.loadItem({ id }));
      }
    });
  }

  ngOnDestroy() {
    this.store.dispatch(ItemsActions.clearSelectedItem());
  }

  goBack() {
    this.location.back();
  }

  browseMore() {
    this.router.navigate(['/items']);
  }

  getCoverUrl(item: BookDetails): string {
    if (item.covers && item.covers.length > 0) {
      return `https://covers.openlibrary.org/b/id/${item.covers[0]}-L.jpg`;
    }
    return '';
  }

  getDescription(item: BookDetails): string {
    if (typeof item.description === 'string') {
      return item.description;
    }
    return '';
  }

  getAuthors(item: BookDetails): string {
    if (item.authors && item.authors.length > 0) {
      return item.authors.map(a => a.name || 'unknown author').join(', ');
    }
    return 'unknown author';
  }
}