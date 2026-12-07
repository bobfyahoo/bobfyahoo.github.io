import { Component, inject, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { StatusService } from '../service/status.service';
import { Status } from '../model/status.model';
import { DeleteStatus } from '../delete-status/delete-status';
import { Overlay } from '../overlay/overlay';
import { finalize } from 'rxjs';
import { PageNav } from '../page-nav/page-nav';

@Component({
  selector: 'list-status',
  imports: [RouterLink, RouterLinkActive, DeleteStatus, Overlay, PageNav],
  templateUrl: './list-status.html',
  styleUrl: './list-status.css',
  providers: [Overlay]
})
export class ListStatus {
  private readonly statusService = inject(StatusService);
  protected readonly statuses = signal<Status[]>([]);
  protected readonly pageItems = signal<Status[]>([]);
  protected readonly error = signal<string | null>(null);
  
  readonly spin = signal<boolean>(false);

  deleteModal = viewChild(DeleteStatus);
  
  ngOnInit() {
    this.error.set(null);
    this.loadStatuses();
  }

  private loadStatuses() {
    this.spin.set(true);
    this.statusService.getStatuses()
    .pipe(
        finalize(() => this.spin.set(false)),
    )
    .subscribe({
      next: (statuses) => {
        statuses.sort((a, b) => a.description > b.description ? 1 : -1);
        this.statuses.set(statuses);
      },
      error: (error) => {
        this.error.set('Error fetching statuses');
        console.error('Error fetching statuses:', error);
      },
    });
  }

  openDeleteModal(event: Event, status: Status) {
    this.deleteModal()?.show(status);
  }

  statusDeleted(deleted: boolean) {
    if (deleted) {
      this.loadStatuses();
    }
  }
  
}
