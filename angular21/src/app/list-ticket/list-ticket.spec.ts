import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { ListTicket } from './list-ticket';
import { TicketService } from '../service/ticket.service';
import { Ticket } from '../model/ticket.model';
import { DeleteTicket } from '../delete-ticket/delete-ticket';
import { By } from '@angular/platform-browser';

const mockTicket: Ticket = {
  id: 1,
  summary: 'Fix login bug',
  assignee: 'Alice',
  status: 'Open',
};

// Mock implementation of TicketService
const mockTicketService = {
  getTickets: vi.fn().mockReturnValue(of([{... mockTicket}])),
  getStatuses: vi.fn().mockReturnValue(of(['Open', 'In Progress', 'Closed'])),
  updateTicket: vi.fn().mockReturnValue(of({... mockTicket})),
};

describe('ListTicket', () => {
  let component: ListTicket;
  let fixture: ComponentFixture<ListTicket>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListTicket],
      providers: [
        provideRouter([]),
        { provide: TicketService, useValue: mockTicketService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ListTicket);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update ticket status and refresh the tickets signal on status change', () => {
    const initialTicket: Ticket = {
      id: 1,
      summary: 'Login bug',
      assignee: 'Scott',
      status: 'Open',
    };
    const updatedFromApi: Ticket = {
      ...initialTicket,
      status: 'Closed',
    };

    // Seed the tickets signal (or let ngOnInit load it)
    component['tickets'].set([initialTicket]);
    mockTicketService.updateTicket.mockReturnValueOnce(of(updatedFromApi));

    const mockSelect = { value: 'Closed' } as HTMLSelectElement;
    const mockEvent = { target: mockSelect } as unknown as Event;

    component.onStatusChange(initialTicket, mockEvent);

    expect(mockTicketService.updateTicket).toHaveBeenCalledWith({
      ...initialTicket,
      status: 'Closed',
    });
    expect(component['tickets']()).toEqual([updatedFromApi]);
  });

  it('should set error signal if updateTicket fails', () => {
    mockTicketService.updateTicket.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    const initialTicket: Ticket = {
      id: 1,
      summary: 'Login bug',
      assignee: 'Scott',
      status: 'Open',
    };
    const updatedFromApi: Ticket = {
      ...initialTicket,
      status: 'Closed',
    };

    // Seed the tickets signal (or let ngOnInit load it)
    component['tickets'].set([initialTicket]);
    mockTicketService.updateTicket.mockReturnValueOnce(of(updatedFromApi));

    const mockSelect = { value: 'Closed' } as HTMLSelectElement;
    const mockEvent = { target: mockSelect } as unknown as Event;

    component.onStatusChange(initialTicket, mockEvent);

    expect(component['error']()).toBe('Error updating ticket status');
  });

  it('should call show(ticket) on the delete modal child component', () => {
    const targetTicket: Ticket = {
      id: 2,
      summary: 'UI alignment',
      assignee: 'Bob',
      status: 'Open',
    };

    fixture.detectChanges(); // Ensures viewChild(DeleteTicket) is resolved

    const modalDebugEl = fixture.debugElement.query(By.directive(DeleteTicket));
    const modalInstance = modalDebugEl.componentInstance as DeleteTicket;
    const showSpy = vi.spyOn(modalInstance, 'show');

    component.openDeleteModal(new Event('click'), targetTicket);

    expect(showSpy).toHaveBeenCalledWith(targetTicket);
  });
});
