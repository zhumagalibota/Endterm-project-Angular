import { createFeatureSelector, createSelector } from '@ngrx/store';
import { ItemsState } from './items.reducer';

export const selectItemsState = createFeatureSelector<ItemsState>('items');

export const selectItems = createSelector(
  selectItemsState,
  (state: ItemsState) => state.items
);

export const selectListLoading = createSelector(
  selectItemsState,
  (state: ItemsState) => state.listLoading
);

export const selectListError = createSelector(
  selectItemsState,
  (state: ItemsState) => state.listError
);

export const selectSelectedItem = createSelector(
  selectItemsState,
  (state: ItemsState) => state.selectedItem
);

export const selectDetailsLoading = createSelector(
  selectItemsState,
  (state: ItemsState) => state.detailsLoading
);

export const selectDetailsError = createSelector(
  selectItemsState,
  (state: ItemsState) => state.detailsError
);