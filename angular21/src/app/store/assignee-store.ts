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
import { Assignee } from '../model/assignee.model';

type AssigneeState = {
  assignees: Assignee[];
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
      return assignees().sort((a, b) => a.name.localeCompare(b.name));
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