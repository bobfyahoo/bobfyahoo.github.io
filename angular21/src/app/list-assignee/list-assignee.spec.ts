import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { ListAssignee } from './list-assignee';
import { AssigneeService } from '../service/assignee.service';
import { Assignee } from '../model/assignee.model';
import { DeleteAssignee } from '../delete-assignee/delete-assignee';
import { By } from '@angular/platform-browser';

const mockAssignee: Assignee = {
  id: 1,
  name: 'Joe',
  email: 'joe@joe.com',
  active: true
};

// Mock implementation of AssigneeService
const mockAssigneeService = {
  getAssigneees: vi.fn().mockReturnValue(of([{... mockAssignee}])),
  updateAssignee: vi.fn().mockReturnValue(of({... mockAssignee})),
};

describe('ListAssignee', () => {
  let component: ListAssignee;
  let fixture: ComponentFixture<ListAssignee>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListAssignee],
      providers: [
        provideRouter([]),
        { provide: AssigneeService, useValue: mockAssigneeService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ListAssignee);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call show(assignee) on the delete modal child component', () => {
    const targetAssignee: Assignee = {
      id: 1,
      name: 'Joe',
      email: 'joe@joe.com',
      active: true
    };

    fixture.detectChanges(); // Ensures viewChild(DeleteAssignee) is resolved

    const modalDebugEl = fixture.debugElement.query(By.directive(DeleteAssignee));
    const modalInstance = modalDebugEl.componentInstance as DeleteAssignee;
    const showSpy = vi.spyOn(modalInstance, 'show');

    component.openDeleteModal(new Event('click'), targetAssignee);

    expect(showSpy).toHaveBeenCalledWith(targetAssignee);
  });
});
