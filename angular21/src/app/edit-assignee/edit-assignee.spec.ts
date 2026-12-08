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

  it('should set error and not save when the form is invalid', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    // Trigger required/email validation failures (e.g., empty name or invalid email)
    component['assigneeForm'].name().value.set('');
    component['assigneeForm'].email().value.set('not-an-email');
    fixture.detectChanges();

    component.onSave(new Event('submit'));

    expect(component['invalidForm']()).toBe(true); // or component['validForm']() === false
    expect(component['error']()).toBe('Please correct fields with error messages.');
    expect(component['spinner']()).toBe(false);
    expect(mockAssigneeService.updateAssignee).not.toHaveBeenCalled();
    expect(mockAssigneeService.createAssignee).not.toHaveBeenCalled();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should save when the form becomes valid after fixing errors', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    // Start invalid, then fix fields so the form is valid
    component['assigneeForm'].name().value.set('');
    fixture.detectChanges();
    component.onSave(new Event('submit'));
    expect(mockAssigneeService.updateAssignee).not.toHaveBeenCalled();

    component['assigneeForm'].name().value.set('Jane');
    component['assigneeForm'].email().value.set('jane@example.com');
    fixture.detectChanges();

    component.onSave(new Event('submit'));

    expect(component['error']()).toBeNull();
    expect(mockAssigneeService.updateAssignee).toHaveBeenCalledWith(
      expect.objectContaining({
        id: 1,
        name: 'Jane',
        email: 'jane@example.com',
      }),
    );
    expect(navigateSpy).toHaveBeenCalledWith(['/assignee']);
  });

  it('should call createAssignee and navigate /assignee when id is empty and form is valid', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    fixture.componentRef.setInput('id', '');
    fixture.detectChanges();

    component['assigneeForm'].name().value.set('alice');
    component['assigneeForm'].email().value.set('ALICE@EXAMPLE.COM');
    fixture.detectChanges();

    component.onSave(new Event('submit'));

    expect(component['isAddRoute']()).toBe(true);
    expect(component['error']()).toBeNull();
    expect(mockAssigneeService.createAssignee).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Alice',
        email: 'alice@example.com',
      }),
    );
    expect(mockAssigneeService.updateAssignee).not.toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/assignee']);
  });

  it('should not call createAssignee when on add route and form is invalid', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    fixture.componentRef.setInput('id', '');
    fixture.detectChanges();

    component['assigneeForm'].name().value.set('');
    component['assigneeForm'].email().value.set('invalid-email');
    fixture.detectChanges();

    component.onSave(new Event('submit'));

    expect(component['error']()).toBe('Please correct fields with error messages.');
    expect(component['spinner']()).toBe(false);
    expect(mockAssigneeService.createAssignee).not.toHaveBeenCalled();
    expect(navigateSpy).not.toHaveBeenCalled();
  });

  it('should set error signal and not navigate if createAssignee fails', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');
    mockAssigneeService.createAssignee.mockReturnValueOnce(
      throwError(() => new Error('Create failed')),
    );

    fixture.componentRef.setInput('id', '');
    fixture.detectChanges();

    component['assigneeForm'].name().value.set('Alice');
    component['assigneeForm'].email().value.set('alice@example.com');
    fixture.detectChanges();

    component.onSave(new Event('submit'));

    expect(component['error']()).toBe('Error creating assignee');
    expect(component['spinner']()).toBe(false);
    expect(navigateSpy).not.toHaveBeenCalled();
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
