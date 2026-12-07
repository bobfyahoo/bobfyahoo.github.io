import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { DeleteStatus } from './delete-status';
import { StatusService } from '../service/status.service';
import { Status } from '../model/status.model';

const mockStatus: Status = {
  id: 1,
  description: 'Fix login bug',
  code: 'Open',
  active: true
};

// Mock implementation of StatusService
const mockStatusService = {
  deleteStatus: vi.fn().mockReturnValue(of(mockStatus)),
};

describe('DeleteStatus', () => {
  let component: DeleteStatus;
  let fixture: ComponentFixture<DeleteStatus>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteStatus],
      providers: [
        provideRouter([]),
        { provide: StatusService, useValue: mockStatusService },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    fixture = TestBed.createComponent(DeleteStatus);
    component = fixture.componentInstance;

    component['status'].set(mockStatus);
    fixture.detectChanges();

    await fixture.whenStable();

    expect(component['status']().id).toBe(1);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show modal', () => {
    component.show(mockStatus);
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should hide modal', () => {
    component.hide();
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should show the Bootstrap modal when show() is called', () => {
    component.show(mockStatus);
    fixture.detectChanges();

    const modalEl = fixture.nativeElement.querySelector('.modal') as HTMLElement;
    expect(modalEl).not.toBeNull();
    expect(modalEl.classList.contains('show')).toBe(true);
    expect(modalEl.style.display).toBe('block');
  });

  it('should hide the Bootstrap modal when hide() is called', () => {
    component.show(mockStatus);
    fixture.detectChanges();

    component.hide();
    fixture.detectChanges();

    const modalEl = fixture.nativeElement.querySelector('.modal') as HTMLElement;
    expect(modalEl.classList.contains('show')).toBe(false);
    expect(modalEl.style.display).toBe('none');
  });

  it('should call deleteStatus and navigate home on delete', () => {
    const navigateSpy = vi.spyOn(router, 'navigate');

    component.deleteStatus(); 

    expect(mockStatusService.deleteStatus).toHaveBeenCalledWith(mockStatus.id);
    expect(navigateSpy).toHaveBeenCalledWith(['/status']);
  });

  it('should set error signal if deleteStatus fails', () => {
    mockStatusService.deleteStatus.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    // Re-run deleteStatus to test the error path
    component.deleteStatus();

    expect(component['error']()).toBe('Error deleting status');
  });
});
