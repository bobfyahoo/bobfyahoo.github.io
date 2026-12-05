import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { StatusService } from './status.service';
import { Status, StatusRequestBody } from '../model/status.model';

describe('StatusService', () => {
  let service: StatusService;
  let httpMock: HttpTestingController;

  const apiUrl = 'https://tickets-o4zg.onrender.com/api/v3/status';

  const mockStatuses: Status[] = [
    { id: 1, code: 'OPEN', description: 'Open ticket' } as Status,
    { id: 2, code: 'CLOSED', description: 'Closed ticket' } as Status,
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        StatusService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(StatusService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch statuses via GET', () => {
    let result: Status[] | undefined;

    service.getStatuses().subscribe((statuses) => {
      result = statuses;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockStatuses);

    expect(result).toEqual(mockStatuses);
  });

  it('should create a status via POST', () => {
    const payload: StatusRequestBody = {
      code: 'PENDING',
      description: 'Awaiting review',
    } as StatusRequestBody;
    const created: Status = { id: 3, ...payload } as Status;

    let result: Status | undefined;

    service.createStatus(payload).subscribe((status) => {
      result = status;
    });

    const req = httpMock.expectOne(apiUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('should update a status via PUT', () => {
    const updated: Status = {
      id: 1,
      code: 'IN_PROGRESS',
      description: 'Work started',
    } as Status;

    let result: Status | undefined;

    service.updateStatus(updated).subscribe((status) => {
      result = status;
    });

    const req = httpMock.expectOne(`${apiUrl}/${updated.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updated);
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('should delete a status via DELETE', () => {
    let completed = false;

    service.deleteStatus(1).subscribe({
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

    service.getStatuses().subscribe({
      next: () => { throw new Error('expected an error') },
      error: (err: Error) => {
        caughtError = err;
      },
    });

    const req = httpMock.expectOne(apiUrl);
    req.flush(
      { message: 'Custom backend error' },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(caughtError).toBeInstanceOf(Error);
    expect(caughtError?.message).toBe('Custom backend error');
  });

  it('should fall back to HttpErrorResponse message when error.error.message is absent', () => {
    let caughtError: Error | undefined;

    service.getStatuses().subscribe({
      next: () => { throw new Error('expected an error') },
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