import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { DeleteAssignee } from './delete-assignee';
import { AssigneeService } from '../service/assignee.service';
import { Assignee } from '../model/assignee.model';

const mockAssignee: Assignee = {
  id: 1,
  name: 'joe',
  email: 'joe@joe.com',
  active: true
};

// Mock implementation of AssigneeService
const mockAssigneeService = {
  deleteAssignee: vi.fn().mockReturnValue(of(mockAssignee)),
};

describe('DeleteAssignee', () => {
  let component: DeleteAssignee;
  let fixture: ComponentFixture<DeleteAssignee>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteAssignee],
      providers: [
        provideRouter([]),
        { provide: AssigneeService, useValue: mockAssigneeService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(DeleteAssignee);
    component = fixture.componentInstance;

    component['assignee'].set(mockAssignee);
    fixture.detectChanges();

    await fixture.whenStable();

    expect(component['assignee']().id).toBe(1);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show modal', () => {
    component.show(mockAssignee);
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should hide modal', () => {
    component.hide();
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should show the Bootstrap modal when show() is called', () => {
    component.show(mockAssignee);
    fixture.detectChanges();

    const modalEl = fixture.nativeElement.querySelector('.modal') as HTMLElement;
    expect(modalEl).not.toBeNull();
    expect(modalEl.classList.contains('show')).toBe(true);
    expect(modalEl.style.display).toBe('block');
  });

  it('should hide the Bootstrap modal when hide() is called', () => {
    component.show(mockAssignee);
    fixture.detectChanges();

    component.hide();
    fixture.detectChanges();

    const modalEl = fixture.nativeElement.querySelector('.modal') as HTMLElement;
    expect(modalEl.classList.contains('show')).toBe(false);
    expect(modalEl.style.display).toBe('none');
  });

  it('should call deleteAssignee and navigate home on delete', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.deleteAssignee(); 

    expect(mockAssigneeService.deleteAssignee).toHaveBeenCalledWith(mockAssignee.id);
    expect(navigateSpy).toHaveBeenCalledWith(['/assignee']);
  });

  it('should set error signal if deleteAssignee fails', () => {
    mockAssigneeService.deleteAssignee.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    // Re-run deleteAssignee to test the error path
    component.deleteAssignee();

    expect(component['error']()).toBe('Error deleting assignee');
  });
});
