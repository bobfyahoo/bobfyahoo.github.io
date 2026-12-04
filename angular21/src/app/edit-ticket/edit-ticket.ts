import { Component, computed, inject, input, signal, viewChildren } from '@angular/core';
import { TicketService } from '../ticket.service';
import { Ticket } from '../ticket.model';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map, startWith } from 'rxjs';
import { FormsModule, NgModel } from '@angular/forms';

@Component({
  selector: 'app-edit-ticket',
  imports: [FormsModule],
  templateUrl: './edit-ticket.html',
  styleUrl: './edit-ticket.css',
})
export class EditTicket {
  private readonly ticketService = inject(TicketService);
  protected readonly id = input.required<string>();
  protected readonly ticket = signal<Ticket>({ id: 0, summary: '', assignee: '', status: '' });
  protected readonly statuses = signal<string[]>([]);
  protected readonly assignees = signal<string[]>([]);
  protected readonly error = signal<string | null>(null);
  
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
    this.getStatuses();
    this.getAssignees();
  }

  private getAssignees() {
    this.ticketService.getAssignees().subscribe({
      next: (assignees) => {
        this.assignees.set(assignees);
      },
      error: (error) => {
        this.error.set('Error fetching assignees');
        console.error('Error fetching assignees:', error);
      },
    });
  }

  private getStatuses() {
    this.ticketService.getStatuses().subscribe({
      next: (statuses) => {
        this.statuses.set(statuses);
      },
      error: (error) => {
        this.error.set('Error fetching statuses');
        console.error('Error fetching statuses:', error);
      },
    });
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
    if (this.hasAnyInvalidModel()) {
      this.error.set('Please fill in all required fields.');
      return;
    }
    if (this.isAddRoute()) {
      this.createTicket();
    } else {
      this.updateTicket();
    }
  }

  private createTicket() {
    this.ticketService.createTicket(this.ticket()).subscribe({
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
    this.ticketService.updateTicket(this.ticket()).subscribe({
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
