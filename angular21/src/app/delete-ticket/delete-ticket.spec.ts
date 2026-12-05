import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { DeleteTicket } from './delete-ticket';
import { TicketService } from '../service/ticket.service';
import { Ticket } from '../model/ticket.model';

const mockTicket: Ticket = {
  id: 1,
  summary: 'Fix login bug',
  assignee: 'Alice',
  status: 'Open',
};

// Mock implementation of TicketService
const mockTicketService = {
  deleteTicket: vi.fn().mockReturnValue(of(mockTicket)),
};

describe('DeleteTicket', () => {
  let component: DeleteTicket;
  let fixture: ComponentFixture<DeleteTicket>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteTicket],
      providers: [
        provideRouter([]),
        { provide: TicketService, useValue: mockTicketService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(DeleteTicket);
    component = fixture.componentInstance;

    component['ticket'].set(mockTicket);
    fixture.detectChanges();

    await fixture.whenStable();

    expect(component['ticket']().id).toBe(1);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show modal', () => {
    component.show(mockTicket);
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should hide modal', () => {
    component.hide();
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should show the Bootstrap modal when show() is called', () => {
    component.show(mockTicket);
    fixture.detectChanges();

    const modalEl = fixture.nativeElement.querySelector('.modal') as HTMLElement;
    expect(modalEl).not.toBeNull();
    expect(modalEl.classList.contains('show')).toBe(true);
    expect(modalEl.style.display).toBe('block');
  });

  it('should hide the Bootstrap modal when hide() is called', () => {
    component.show(mockTicket);
    fixture.detectChanges();

    component.hide();
    fixture.detectChanges();

    const modalEl = fixture.nativeElement.querySelector('.modal') as HTMLElement;
    expect(modalEl.classList.contains('show')).toBe(false);
    expect(modalEl.style.display).toBe('none');
  });

  it('should call deleteTicket and navigate home on delete', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.deleteTicket();

    expect(mockTicketService.deleteTicket).toHaveBeenCalledWith(mockTicket.id);
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('should set error signal if deleteTicket fails', () => {
    mockTicketService.deleteTicket.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    // Re-run deleteTicket to test the error path
    component.deleteTicket();

    expect(component['error']()).toBe('Error deleting ticket');
  });
});
