import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { beforeEach, afterEach, describe, it, expect } from 'vitest';
import { TicketService } from './ticket.service';
import { Ticket, TicketRequestBody } from '../model/ticket.model';

describe('TicketService', () => {
  let service: TicketService;
  let httpMock: HttpTestingController;

  const ticketUrl = 'https://tickets-o4zg.onrender.com/api/v3/ticket';

  const mockTickets: Ticket[] = [
    { id: 1, summary: 'Login bug' } as Ticket,
    { id: 2, summary: 'Update profile' } as Ticket,
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        TicketService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(TicketService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch all tickets via GET', () => {
    let result: Ticket[] | undefined;

    service.getTickets().subscribe((tickets) => {
      result = tickets;
    });

    const req = httpMock.expectOne(ticketUrl);
    expect(req.request.method).toBe('GET');
    req.flush(mockTickets);

    expect(result).toEqual(mockTickets);
  });

  it('should fetch a single ticket by id via GET', () => {
    const mockTicket: Ticket = { id: 1, summary: 'Login bug' } as Ticket;
    let result: Ticket | undefined;

    service.getTicket(1).subscribe((ticket) => {
      result = ticket;
    });

    const req = httpMock.expectOne(`${ticketUrl}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(mockTicket);

    expect(result).toEqual(mockTicket);
  });

  it('should create a ticket via POST', () => {
    const payload: TicketRequestBody = {
      summary: 'New feature request',
    } as TicketRequestBody;
    const created: Ticket = { id: 3, ...payload } as Ticket;

    let result: Ticket | undefined;

    service.createTicket(payload).subscribe((ticket) => {
      result = ticket;
    });

    const req = httpMock.expectOne(ticketUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(created);

    expect(result).toEqual(created);
  });

  it('should update a ticket via PUT', () => {
    const updated: Ticket = { id: 1, summary: 'Login bug fixed' } as Ticket;
    let result: Ticket | undefined;

    service.updateTicket(updated).subscribe((ticket) => {
      result = ticket;
    });

    const req = httpMock.expectOne(`${ticketUrl}/${updated.id}`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updated);
    req.flush(updated);

    expect(result).toEqual(updated);
  });

  it('should delete a ticket via DELETE', () => {
    let completed = false;

    service.deleteTicket(1).subscribe({
      next: () => {
        completed = true;
      },
    });

    const req = httpMock.expectOne(`${ticketUrl}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);

    expect(completed).toBe(true);
  });

  it('should format error messages from error.error.message', () => {
    let caughtError: Error | undefined;

    service.getTickets().subscribe({
      next: () => {
        throw new Error('expected an error');
      },
      error: (err: Error) => {
        caughtError = err;
      },
    });

    const req = httpMock.expectOne(ticketUrl);
    req.flush(
      { message: 'Ticket service unavailable' },
      { status: 503, statusText: 'Service Unavailable' },
    );

    expect(caughtError).toBeInstanceOf(Error);
    expect(caughtError?.message).toBe('Ticket service unavailable');
  });

  it('should fall back to HttpErrorResponse message when error.error.message is absent', () => {
    let caughtError: Error | undefined;

    service.getTicket(999).subscribe({
      next: () => {
        throw new Error('expected an error');
      },
      error: (err: Error) => {
        caughtError = err;
      },
    });

    const req = httpMock.expectOne(`${ticketUrl}/999`);
    req.flush('Not found', { status: 404, statusText: 'Not Found' });

    expect(caughtError).toBeInstanceOf(Error);
    expect(caughtError?.message).toContain('404');
  });
});