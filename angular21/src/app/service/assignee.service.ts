import { inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, of, map, throwError } from 'rxjs';
import { Assignee, AssigneeRequestBody } from '../model/assignee.model';

@Injectable({ providedIn: 'root' })
export class AssigneeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://tickets-o4zg.onrender.com/api/v3/assignee'; 

  getAssignees(): Observable<Assignee[]> {
    return this.http.get<Assignee[]>(this.apiUrl).pipe(
      catchError(this.handleError),
    );
  }

  getAssignee(id: string | number): Observable<Assignee> {
    return this.http.get<Assignee>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }

  createAssignee(payload: AssigneeRequestBody): Observable<Assignee> {
    return this.http.post<Assignee>(this.apiUrl, payload).pipe(
      catchError(this.handleError),
    );
  }

  updateAssignee(payload: Assignee): Observable<Assignee> {
    return this.http.put<Assignee>(`${this.apiUrl}/${payload.id}`, payload).pipe(
      catchError(this.handleError),
    );
  }

  deleteAssignee(id: string | number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      catchError(this.handleError),
    );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const message = error.error?.message || error.message || 'Assignee API request failed';
    return throwError(() => new Error(message));
  }
}
