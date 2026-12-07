import { Component, computed, inject, input, signal, viewChildren } from '@angular/core';
import { TicketService } from '../service/ticket.service';
import { Ticket } from '../model/ticket.model';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, finalize, map, startWith } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';
import { StatusStore } from '../store/status-store';
import { AssigneeStore } from '../store/assignee-store';
import { ButtonSpinner } from '../button-spinner/button-spinner';
import { Status } from '../model/status.model';
import { Assignee } from '../model/assignee.model';

@Component({
  selector: 'app-edit-ticket',
  imports: [FormsModule, ButtonSpinner],
  templateUrl: './edit-ticket.html',
  styleUrl: './edit-ticket.css',
  providers: [StatusStore, AssigneeStore]
})
export class EditTicket {
  private readonly ticketService = inject(TicketService);
  protected readonly id = input.required<string>();
  protected readonly ticket = signal<Ticket>({ id: 0, summary: '', assignee: '', status: '' });
  protected readonly statusStore = inject(StatusStore);
  protected readonly assigneeStore = inject(AssigneeStore);
  protected readonly error = signal<string | null>(null);
  protected readonly spinner = signal<boolean>(false);
  
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected readonly isAddRoute = computed(() => {
    const path = this.currentUrl().split('?')[0];
    return path.endsWith('/add');
  });

  private readonly models = viewChildren(NgModel);

  protected readonly hasAnyInvalidModel = computed(() =>
    this.models().some((ctrl) => ctrl.invalid),
  );
  
  ngOnInit() {
    this.error.set(null);
    if (!this.isAddRoute()) {
      this.getTicket();
    }
    if (!this.statusStore.count()) {
      this.loadStatuses();
    }
    if (!this.assigneeStore.count()) {
      this.loadAssignees();
    }
  }

  private loadAssignees() {
    this.assigneeStore.loadAssignees();
  }

  private loadStatuses() {
    this.statusStore.loadStatuses();
  }
  
  getStatuses() : Status[] {
    return this.statusStore.statuses();
  }
  
  getAssignees() : Assignee[] {
    return this.assigneeStore.assignees();
  }

  private getTicket() {
    this.ticketService.getTicket(this.id()).subscribe({
      next: (ticket) => {
        this.ticket.set(ticket);
      },
      error: (error) => {
        this.error.set('Error fetching ticket');
        console.error('Error fetching ticket:', error);
      },
    });
  }

  updateField<K extends keyof Ticket>(field: K, value: Ticket[K]): void {
    console.log(`Updating field '${field}' to value '${value}' in ticket:`, this.ticket());
    this.ticket.update((current) => ({
      ...current,
      [field]: value,
    }));
  }

  onSave(event: Event) {
    event.preventDefault();
    this.spinner.set(true);
    if (this.hasAnyInvalidModel()) {
      this.error.set('Please fill in all required fields.');
      this.spinner.set(false);
      return;
    }
    if (this.isAddRoute()) {
      this.createTicket();
    } else {
      this.updateTicket();
    }
  }

  private createTicket() {
    this.ticketService.createTicket(this.ticket())
    .pipe(
      finalize(() => this.spinner.set(false)),
    )
    .subscribe({
      next: (updated) => {
        this.routeHome();
      },
      error: (error) => {
        this.error.set('Error creating ticket');
        console.error('Error creating ticket:', error);
      },
    });
  }

  private updateTicket() {
    this.ticketService.updateTicket(this.ticket())
    .pipe(
      finalize(() => this.spinner.set(false)),
    )
    .subscribe({
      next: (updated) => {
        this.routeHome();
      },
      error: (error) => {
        this.error.set('Error updating ticket status');
        console.error('Error updating ticket status:', error);
      },
    });
  }

  routeHome() {
    this.router.navigate(['/']);
  }
}
