import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { ListStatus } from './list-status';
import { StatusService } from '../service/status.service';
import { Status } from '../model/status.model';
import { DeleteStatus } from '../delete-status/delete-status';
import { By } from '@angular/platform-browser';

const mockStatus: Status = {
  id: 1,
  description: 'Fix login bug',
  code: 'Open',
  active: true
};

// Mock implementation of StatusService
const mockStatusService = {
  getStatuses: vi.fn().mockReturnValue(of([{... mockStatus}])),
  updateStatus: vi.fn().mockReturnValue(of({... mockStatus})),
};

describe('ListStatus', () => {
  let component: ListStatus;
  let fixture: ComponentFixture<ListStatus>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListStatus],
      providers: [
        provideRouter([]),
        { provide: StatusService, useValue: mockStatusService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(ListStatus);
    component = fixture.componentInstance;

    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call show(status) on the delete modal child component', () => {
    const targetStatus: Status = {
      id: 2,
      description: 'UI alignment',
      code: 'Open',
      active: true
    };

    fixture.detectChanges(); // Ensures viewChild(DeleteStatus) is resolved

    const modalDebugEl = fixture.debugElement.query(By.directive(DeleteStatus));
    const modalInstance = modalDebugEl.componentInstance as DeleteStatus;
    const showSpy = vi.spyOn(modalInstance, 'show');

    component.openDeleteModal(new Event('click'), targetStatus);

    expect(showSpy).toHaveBeenCalledWith(targetStatus);
  });
});
