import { createAction, props } from '@ngrx/store';
import { Book, BookDetails } from '../../services/items.service';

export const loadItems = createAction(
  '[Items List] Load Items',
  props<{ query?: string }>()
);

export const loadItemsSuccess = createAction(
  '[Items List] Load Items Success',
  props<{ items: Book[] }>()
);

export const loadItemsFailure = createAction(
  '[Items List] Load Items Failure',
  props<{ error: string }>()
);

// Load Single Item Actions
export const loadItem = createAction(
  '[Item Details] Load Item',
  props<{ id: string }>()
);

export const loadItemSuccess = createAction(
  '[Item Details] Load Item Success',
  props<{ item: BookDetails }>()
);

export const loadItemFailure = createAction(
  '[Item Details] Load Item Failure',
  props<{ error: string }>()
);

export const clearSelectedItem = createAction(
  '[Item Details] Clear Selected Item'
);