import { ComponentFixture, TestBed } from '@angular/core/testing';
import { count, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { EditTicket } from './edit-ticket';
import { TicketService } from '../service/ticket.service';
import { Ticket } from '../model/ticket.model';
import { StatusStore } from '../store/status-store';
import { signal } from '@angular/core';
import { AssigneeStore } from '../store/assignee-store';

const mockTicket: Ticket = {
  id: 1,
  summary: 'Fix login bug',
  assignee: 'Alice',
  status: 'Open',
};

// Mock implementation of TicketService
const mockTicketService = {
  getTicket: vi.fn().mockReturnValue(of({... mockTicket})),
  getStatuses: vi.fn().mockReturnValue(of(['Open', 'In Progress', 'Closed'])),
  getAssignees: vi.fn().mockReturnValue(of(['Alice', 'Bob'])),
  createTicket: vi.fn().mockReturnValue(of({... mockTicket})),
  updateTicket: vi.fn().mockReturnValue(of({... mockTicket})),
};

function createMockStatusStore(overrides?: {
  statuses?: string[];
  isLoading?: boolean;
}) {
  const statuses = signal<string[]>(overrides?.statuses ?? []);
  const isLoading = signal<boolean>(overrides?.isLoading ?? false);

  return {
    statuses,
    isLoading,
    count: signal(statuses().length),
    sortedStatuses: signal([...statuses()].sort((a, b) => a.localeCompare(b))),
    loadStatuses: vi.fn(),
  };
}

const mockStatusStore = createMockStatusStore();


function createMockAssigneeStore(overrides?: {
  assignees?: string[];
  isLoading?: boolean;
}) {
  const assignees = signal<string[]>(overrides?.assignees ?? []);
  const isLoading = signal<boolean>(overrides?.isLoading ?? false);

  return {
    assignees: assignees,
    isLoading,
    count: signal(assignees().length),
    sortedAssignees: signal([...assignees()].sort((a, b) => a.localeCompare(b))),
    loadAssignees: vi.fn(),
  };
}

const mockAssigneeStore = createMockAssigneeStore();

describe('EditTicket', () => {
  let component: EditTicket;
  let fixture: ComponentFixture<EditTicket>;
  let router: Router;

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [EditTicket],
      providers: [
        provideRouter([]),
        { provide: TicketService, useValue: mockTicketService },
      ],
    }).overrideComponent(EditTicket, {
        set: {
          providers: [
            { provide: StatusStore, useValue: mockStatusStore },
            { provide: AssigneeStore, useValue: mockAssigneeStore }
          ],
        },
      }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(EditTicket);
    component = fixture.componentInstance;

    fixture.componentRef.setInput('id', '1');
    fixture.detectChanges();

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create and load initial ticket data', () => {
    expect(component).toBeTruthy();
    expect(mockTicketService.getTicket).toHaveBeenCalledWith('1');
    expect(mockTicketService.getStatuses).not.toHaveBeenCalled(); 
    expect(mockTicketService.getAssignees).not.toHaveBeenCalled();

    expect(mockStatusStore.loadStatuses).toHaveBeenCalled();
    expect(mockAssigneeStore.loadAssignees).toHaveBeenCalled();
  });

  it('should call updateTicket and navigate home on save', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.onSave(new Event('submit'));

    expect(mockTicketService.updateTicket).toHaveBeenCalledWith(mockTicket);
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('should set error signal if getTicket fails', () => {
    mockTicketService.getTicket.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    // Re-run ngOnInit to test the error path
    component.ngOnInit();

    expect(component['error']()).toBe('Error fetching ticket');
  });
});
