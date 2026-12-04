import { Component, inject, signal, viewChild } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TicketService } from '../ticket.service';
import { Ticket } from '../ticket.model';
import { DeleteTicket } from '../delete-ticket/delete-ticket';

@Component({
  selector: 'app-list-ticket',
  imports: [RouterLink, RouterLinkActive, DeleteTicket],
  templateUrl: './list-ticket.html',
  styleUrl: './list-ticket.css',
})
export class ListTicket {
  private readonly ticketService = inject(TicketService);
  
  protected readonly tickets = signal<Ticket[]>([]);
  protected readonly statuses = signal<string[]>([]);
  protected readonly error = signal<string | null>(null);

  deleteModal = viewChild(DeleteTicket);
  
  ngOnInit() {
    this.error.set(null);
    this.getTickets();
    this.getStatuses();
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

  private getTickets() {
    this.ticketService.getTickets().subscribe({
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
    const newStatus = (event.target as HTMLSelectElement).value;
    const updatedTicket = { ...ticket, status: newStatus };
    this.ticketService.updateTicket(updatedTicket).subscribe({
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
      this.getTickets();
    }
  }
  
}
