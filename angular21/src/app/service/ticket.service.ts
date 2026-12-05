import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { TicketRequestBody, Ticket } from '../model/ticket.model';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://tickets-o4zg.onrender.com/api/v3';
  private readonly ticketUrl = this.apiUrl + '/ticket';

  getTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(this.ticketUrl).pipe(
      catchError(this.handleError),
    );
  }

  getTicket(id: string | number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.ticketUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }

  createTicket(payload: TicketRequestBody): Observable<Ticket> {
    return this.http.post<Ticket>(this.ticketUrl, payload).pipe(
      catchError(this.handleError),
    );
  }

  updateTicket(payload: Ticket): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.ticketUrl}/${payload.id}`, payload).pipe(
      catchError(this.handleError),
    );
  }

  deleteTicket(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.ticketUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message = error.error?.message || error.message || 'Ticket API request failed';
    return throwError(() => new Error(message));
  }
}
