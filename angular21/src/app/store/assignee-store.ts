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
import { AssigneeService } from '../service/assignee.service';

type AssigneeState = {
  assignees: string[];
  isLoading: boolean;
};

const initialState: AssigneeState = {
  assignees: [],
  isLoading: false,
};

export const AssigneeStore = signalStore(
  withState(initialState),
  withComputed(({ assignees }) => ({
    count: computed(() => assignees().length),
    sortedAssignees: computed(() => {
      return assignees().sort((a, b) => a.localeCompare(b));
    }),
  })),
  withMethods((store, assigneeService = inject(AssigneeService)) => ({
    loadAssignees: rxMethod<void>(
      pipe(
        debounceTime(300),
        distinctUntilChanged(),
        tap(() => patchState(store, { isLoading: true })),
        switchMap(() => {
          return assigneeService.getAssignees().pipe(
            tapResponse({
              next: (assignees) => patchState(store, { assignees }),
              error: console.error,
              finalize: () => patchState(store, { isLoading: false }),
            })
          );
        })
      )
    ),
  }))
);