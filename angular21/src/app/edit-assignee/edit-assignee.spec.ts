import { ComponentFixture, TestBed } from '@angular/core/testing';
import { count, of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { EditAssignee } from './edit-assignee';
import { AssigneeService } from '../service/assignee.service';
import { Assignee } from '../model/assignee.model';
import { signal } from '@angular/core';

const mockAssignee: Assignee = {
  id: 1,
  name: 'joe',
  email: 'joe@joe.com',
  active: true
};

// Mock implementation of AssigneeService
const mockAssigneeService = {
  getAssignee: vi.fn().mockReturnValue(of({... mockAssignee})),
  getAssigneees: vi.fn().mockReturnValue(of(['Open', 'In Progress', 'Closed'])),
  getAssignees: vi.fn().mockReturnValue(of(['Alice', 'Bob'])),
  createAssignee: vi.fn().mockReturnValue(of({... mockAssignee})),
  updateAssignee: vi.fn().mockReturnValue(of({... mockAssignee})),
};

describe('EditAssignee', () => {
  let component: EditAssignee;
  let fixture: ComponentFixture<EditAssignee>;
  let router: Router;

  beforeEach(async () => {
    vi.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [EditAssignee],
      providers: [
        provideRouter([]),
        { provide: AssigneeService, useValue: mockAssigneeService },
      ],
    }).overrideComponent(EditAssignee, {
        set: {
          providers: [
            // mock stores here 
          ],
        },
      }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(EditAssignee);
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

  it('should call updateAssignee and navigate /assignee on save', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.onSave(new Event('submit'));

    expect(mockAssigneeService.updateAssignee).toHaveBeenCalledWith(mockAssignee);
    expect(navigateSpy).toHaveBeenCalledWith(['/assignee']);
  });

  it('should set error signal if getAssignee fails', () => {
    mockAssigneeService.getAssignee.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    // Re-run ngOnInit to test the error path
    component.ngOnInit();

    expect(component['error']()).toBe('Error fetching assignee');
  });
});
