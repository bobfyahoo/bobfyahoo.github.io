import { computed, inject } from '@angular/core';
import {
  debounceTime,
  distinctUntilChanged,
  pipe,
  switchMap,
  tap,
} from 'rxjs';
import {
  patchState,
  signalStore,
  withComputed,
  withMethods,
  withState,
} from '@ngrx/signals'; 
import { rxMethod } from '@ngrx/signals/rxjs-interop';
import { tapResponse } from '@ngrx/operators';
import { TicketService } from '../ticket.service';

type StatusState = {
  statuses: string[];
  isLoading: boolean;
};

const initialState: StatusState = {
  statuses: [],
  isLoading: false,
};

export const StatusStore = signalStore(
  withState(initialState),
  withComputed(({ statuses }) => ({
    count: computed(() => statuses().length),
    sortedStatuses: computed(() => {
      return statuses().sort((a, b) => a.localeCompare(b));
    }),
  })),
  withMethods((store, ticketService = inject(TicketService)) => ({
    loadStatuses: rxMethod<void>(
      pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => patchState(store, { isLoading: true })),
        switchMap(() => {
          return ticketService.getStatuses().pipe(
            tapResponse({
              next: (statuses) => patchState(store, { statuses }),
              error: console.error,
              finalize: () => patchState(store, { isLoading: false }),
            })
          );
        })
      )
    ),
  }))
);