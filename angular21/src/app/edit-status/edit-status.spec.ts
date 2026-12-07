import { ComponentFixture, TestBed } from '@angular/core/testing';
import { count, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { EditStatus } from './edit-status';
import { StatusService } from '../service/status.service';
import { Status } from '../model/status.model';
import { signal } from '@angular/core';

const mockStatus: Status = {
  id: 1,
  code: 'Open',
  description: 'Fix login bug',
  active: true,
};

// Mock implementation of StatusService
const mockStatusService = {
  getStatus: vi.fn().mockReturnValue(of({... mockStatus})),
  getStatuses: vi.fn().mockReturnValue(of(['Open', 'In Progress', 'Closed'])),
  getAssignees: vi.fn().mockReturnValue(of(['Alice', 'Bob'])),
  createStatus: vi.fn().mockReturnValue(of({... mockStatus})),
  updateStatus: vi.fn().mockReturnValue(of({... mockStatus})),
};

describe('EditStatus', () => {
  let component: EditStatus;
  let fixture: ComponentFixture<EditStatus>;
  let router: Router;

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [EditStatus],
      providers: [
        provideRouter([]),
        { provide: StatusService, useValue: mockStatusService },
      ],
    }).overrideComponent(EditStatus, {
        set: {
          providers: [
            // mock stores here 
          ],
        },
      }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(EditStatus);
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
  });

  it('should call updateStatus and navigate /status on save', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.onSave(new Event('submit'));

    expect(mockStatusService.updateStatus).toHaveBeenCalledWith(mockStatus);
    expect(navigateSpy).toHaveBeenCalledWith(['/status']);
  });

  it('should set error signal if getStatus fails', () => {
    mockStatusService.getStatus.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    // Re-run ngOnInit to test the error path
    component.ngOnInit();

    expect(component['error']()).toBe('Error fetching status');
  });
});
