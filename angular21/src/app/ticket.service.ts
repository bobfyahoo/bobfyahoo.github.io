import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, of, tap, throwError } from 'rxjs';
import { TicketRequestBody, Ticket } from './ticket.model'; 

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly ticketsUrl = 'https://struts2.onrender.com/api/v3/tickets';
  private readonly apiUrl = 'https://struts2.onrender.com/api/v3';
  protected readonly statuses = signal<string[]>([]);
  protected readonly assignees = signal<string[]>([]);

  getTickets(): Observable<Ticket[]> {
    return this.http.get<Ticket[]>(this.ticketsUrl).pipe(
      catchError(this.handleError),
    );
  }

  getTicket(id: string | number): Observable<Ticket> {
    return this.http.get<Ticket>(`${this.ticketsUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }

  getStatuses(): Observable<string[]> {
    if (this.statuses().length > 0) {
      return of(this.statuses());
    } 
    return this.http.get<string[]>(this.apiUrl + '/statuses.json').pipe(
      tap((statuses) => this.statuses.set(statuses)),
      catchError(this.handleError),
    );
  }

  getAssignees(): Observable<string[]> {
    if (this.assignees().length > 0) {
      return of(this.assignees());
    }

    return this.http.get<string[]>(this.apiUrl + '/assignees.json').pipe(
      tap((assignees) => this.assignees.set(assignees)),
      catchError(this.handleError),
    );
  }

  createTicket(payload: TicketRequestBody): Observable<Ticket> {
    return this.http.post<Ticket>(this.ticketsUrl, payload).pipe(
      catchError(this.handleError),
    );
  }

  updateTicket(payload: Ticket): Observable<Ticket> {
    return this.http.put<Ticket>(`${this.ticketsUrl}/${payload.id}`, payload).pipe(
      catchError(this.handleError),
    );
  }

  deleteTicket(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.ticketsUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message = error.error?.message || error.message || 'Ticket API request failed';
    return throwError(() => new Error(message));
  }
}