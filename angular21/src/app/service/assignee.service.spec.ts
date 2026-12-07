import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { beforeEach, afterEach, describe, it, expect } from 'vitest';
import { AssigneeService } from './assignee.service';
import { Assignee, AssigneeRequestBody } from '../model/assignee.model';

describe('AssigneeService', () => {
  let service: AssigneeService;
  let httpMock: HttpTestingController;

  const apiUrl = 'https://tickets-o4zg.onrender.com/api/v3/assignee';

  const mockAssignees: Assignee[] = [
    { id: 1, name: 'Alice' } as Assignee,
    { id: 2, name: 'Bob' } as Assignee,
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        AssigneeService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(AssigneeService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch assignees via GET', () => {
    let result: Assignee[] | undefined;

    service.getAssignees().subscribe((names) => {
      result = names;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockAssignees);

    expect(result).toEqual([{ id: 1, name: 'Alice' },{ id: 2, name: 'Bob' }]);
  });

  it('should create an assignee via POST', () => {
    const payload: AssigneeRequestBody = { name: 'Charlie' } as AssigneeRequestBody;
    const created: Assignee = { id: 3, ...payload } as Assignee;

    let result: Assignee | undefined;

    service.createAssignee(payload).subscribe((assignee) => {
      result = assignee;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('should update an assignee via PUT', () => {
    const updated: Assignee = { id: 1, name: 'Alice Smith' } as Assignee;

    let result: Assignee | undefined;

    service.updateAssignee(updated).subscribe((assignee) => {
      result = assignee;
    });

    const req = httpMock.expectOne(`${apiUrl}/${updated.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updated);
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('should delete an assignee via DELETE', () => {
    let completed = false;

    service.deleteAssignee(1).subscribe({
      next: () => {
        completed = true;
      },
    });

    const req = httpMock.expectOne(`${apiUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });

  it('should format error messages from error.error.message', () => {
    let caughtError: Error | undefined;

    service.getAssignees().subscribe({
      next: () => {
        throw new Error('expected an error');
      },
      error: (err: Error) => {
        caughtError = err;
      },
    });

    const req = httpMock.expectOne(apiUrl);
    req.flush(
      { message: 'Assignee not found' },
      { status: 404, statusText: 'Not Found' },
    );

    expect(caughtError).toBeInstanceOf(Error);
    expect(caughtError?.message).toBe('Assignee not found');
  });

  it('should fall back to HttpErrorResponse message when error.error.message is missing', () => {
    let caughtError: Error | undefined;

    service.getAssignees().subscribe({
      next: () => {
        throw new Error('expected an error');
      },
      error: (err: Error) => {
        caughtError = err;
      },
    });

    const req = httpMock.expectOne(apiUrl);
    req.flush('Server failure', { status: 500, statusText: 'Internal Server Error' });

    expect(caughtError).toBeInstanceOf(Error);
    expect(caughtError?.message).toContain('500');
  });
});