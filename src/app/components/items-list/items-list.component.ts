import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';
import { ItemCardComponent } from '../item-card/item-card.component';
import { Book } from '../../services/items.service';
import { OfflineService } from '../../services/offline.service';
import * as ItemsActions from '../../items/state/items.actions';
import * as ItemsSelectors from '../../items/state/items.selectors';

@Component({
  selector: 'app-items-list',
  standalone: true,
  imports: [CommonModule, FormsModule, ItemCardComponent],
  templateUrl: './items-list.component.html',
  styleUrls: ['./items-list.component.css']
})
export class ItemsListComponent implements OnInit {
  searchQuery = '';
  
  items$: Observable<Book[]>;
  loading$: Observable<boolean>;
  error$: Observable<string | null>;
  online$: Observable<boolean>;

  private store = inject(Store);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private offlineService = inject(OfflineService);

  constructor() {
    this.items$ = this.store.select(ItemsSelectors.selectItems);
    this.loading$ = this.store.select(ItemsSelectors.selectListLoading);
    this.error$ = this.store.select(ItemsSelectors.selectListError);
    this.online$ = this.offlineService.online$;
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.searchQuery = params['q'] || '';
      this.store.dispatch(ItemsActions.loadItems({ query: this.searchQuery }));
    });
  }

  search() {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { q: this.searchQuery },
      queryParamsHandling: 'merge'
    });
  }
}