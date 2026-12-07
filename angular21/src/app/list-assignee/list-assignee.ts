import { Component, inject, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AssigneeService } from '../service/assignee.service';
import { Assignee } from '../model/assignee.model';
import { DeleteAssignee } from '../delete-assignee/delete-assignee';
import { Overlay } from '../overlay/overlay';
import { finalize } from 'rxjs';
import { PageNav } from '../page-nav/page-nav';

@Component({
  selector: 'list-assignee',
  imports: [RouterLink, RouterLinkActive, DeleteAssignee, Overlay, PageNav],
  templateUrl: './list-assignee.html',
  styleUrl: './list-assignee.css',
  providers: [Overlay]
})
export class ListAssignee {
  private readonly assigneeService = inject(AssigneeService);
  protected readonly assigneees = signal<Assignee[]>([]);
  protected readonly pageItems = signal<Assignee[]>([]);
  protected readonly error = signal<string | null>(null);
  
  readonly spin = signal<boolean>(false);

  deleteModal = viewChild(DeleteAssignee);
  
  ngOnInit() {
    this.error.set(null);
    this.loadAssigneees();
  }

  private loadAssigneees() {
    this.spin.set(true);
    this.assigneeService.getAssignees()
    .pipe(
        finalize(() => this.spin.set(false)),
    )
    .subscribe({
      next: (assignees) => {
        assignees.sort((a, b) => a.name > b.name ? 1 : -1);
        this.assigneees.set(assignees);
      },
      error: (error) => {
        this.error.set('Error fetching assigneees');
        console.error('Error fetching assigneees:', error);
      },
    });
  }

  openDeleteModal(event: Event, assignee: Assignee) {
    this.deleteModal()?.show(assignee);
  }

  assigneeDeleted(deleted: boolean) {
    if (deleted) {
      this.loadAssigneees();
    }
  }
  
}
