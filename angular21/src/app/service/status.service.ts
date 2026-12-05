import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, of, map, throwError } from 'rxjs';
import { StatusRequestBody, Status } from '../model/status.model';

@Injectable({ providedIn: 'root' })
export class StatusService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://tickets-o4zg.onrender.com/api/v3/status';

  getStatuses(): Observable<Status[]> {
    return this.http.get<Status[]>(this.apiUrl).pipe(
      catchError(this.handleError),
    );
  }

  getStatus(id: string | number): Observable<Status> {
    return this.http.get<Status>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }
  
  createStatus(payload: StatusRequestBody): Observable<Status> {
    return this.http.post<Status>(this.apiUrl, payload).pipe(
      catchError(this.handleError),
    );
  }

  updateStatus(payload: Status): Observable<Status> {
    return this.http.put<Status>(`${this.apiUrl}/${payload.id}`, payload).pipe(
      catchError(this.handleError),
    );
  }

  deleteStatus(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message = error.error?.message || error.message || 'Status API request failed';
    return throwError(() => new Error(message));
  }
}
