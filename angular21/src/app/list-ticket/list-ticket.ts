import { Component, inject, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TicketService } from '../service/ticket.service';
import { Ticket } from '../model/ticket.model';
import { DeleteTicket } from '../delete-ticket/delete-ticket';
import { StatusStore } from '../store/status-store';
import { Overlay } from '../overlay/overlay';
import { finalize } from 'rxjs';
import { Status } from '../model/status.model';
import { PageNav } from '../page-nav/page-nav';

@Component({
  selector: 'app-list-ticket',
  imports: [RouterLink, RouterLinkActive, DeleteTicket, Overlay, PageNav],
  templateUrl: './list-ticket.html',
  styleUrl: './list-ticket.css',
  providers: [StatusStore, Overlay]
})
export class ListTicket {
  private readonly ticketService = inject(TicketService);
  protected readonly tickets = signal<Ticket[]>([]);
  protected readonly pageItems = signal<Ticket[]>([]);
  protected readonly error = signal<string | null>(null);
  protected readonly statusStore = inject(StatusStore);
  readonly spin = signal<boolean>(false);

  deleteModal = viewChild(DeleteTicket);
  
  ngOnInit() {
    this.error.set(null);
    this.loadTickets();
    if (!this.statusStore.count()) {
      this.loadStatuses();
    }
  }

  getStatuses() : Status[] {
    return this.statusStore.statuses();
  }

  private loadStatuses() {
    this.statusStore.loadStatuses();
  }

  private loadTickets() {
    this.spin.set(true);
    this.ticketService.getTickets()
    .pipe(
        finalize(() => this.spin.set(false)),
    )
    .subscribe({
      next: (tickets) => {
        tickets.sort((a, b) => a.id > b.id ? 1 : -1);
        this.tickets.set(tickets);
      },
      error: (error) => {
        this.error.set('Error fetching tickets');
        console.error('Error fetching tickets:', error);
      },
    });
  }

  onStatusChange(ticket: Ticket, event: Event) {
    this.spin.set(true);
    const newStatus = (event.target as HTMLSelectElement).value;
    const updatedTicket = { ...ticket, status: newStatus };
    this.ticketService.updateTicket(updatedTicket)
    .pipe(
      finalize(() => this.spin.set(false)),
    ).subscribe({
      next: (updated) => {
        const updatedTickets = this.tickets().map((t) =>
          t.id === updated.id ? updated : t
        );
        this.tickets.set(updatedTickets);
      },
      error: (error) => {
        this.error.set('Error updating ticket status');
        console.error('Error updating ticket status:', error);
      },
    });
  }

  openDeleteModal(event: Event, ticket: Ticket) {
    this.deleteModal()?.show(ticket);
  }

  ticketDeleted(deleted: boolean) {
    if (deleted) {
      this.loadTickets();
    }
  }
  
}
