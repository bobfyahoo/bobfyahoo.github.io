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

  it('should set error signal if getStatus fails', () => {
    mockStatusService.getStatus.mockReturnValueOnce(
      throwError(() => new Error('Network error')),
    );

    fixture.componentRef.setInput('id', '1');
    fixture.detectChanges();


    // Re-run ngOnInit to test the error path
    component.ngOnInit();

    expect(component['error']()).toBe('Error fetching status');
  });

  
    it('should set error and not save when the form is invalid', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
  
      // Trigger required/email validation failures (e.g., empty name or invalid email)
      component['statusForm'].code().value.set('');
      component['statusForm'].description().value.set('');
      fixture.detectChanges();
  
      component.onSave(new Event('submit'));
  
      expect(component['invalidForm']()).toBe(true); // or component['validForm']() === false
      expect(component['error']()).toBe('Please correct fields with error messages.');
      expect(component['spinner']()).toBe(false);
      expect(mockStatusService.updateStatus).not.toHaveBeenCalled();
      expect(mockStatusService.createStatus).not.toHaveBeenCalled();
      expect(navigateSpy).not.toHaveBeenCalled();
    });
  
    it('should save when the form becomes valid after fixing errors', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
  
      // Start invalid, then fix fields so the form is valid
      component['statusForm'].code().value.set('');
      fixture.detectChanges();
      component.onSave(new Event('submit'));
      expect(mockStatusService.updateStatus).not.toHaveBeenCalled();
  
      component['statusForm'].code().value.set('JANE');
      component['statusForm'].description().value.set('Jane');
      fixture.detectChanges();
  
      component.onSave(new Event('submit'));
  
      expect(component['error']()).toBeNull();
      expect(mockStatusService.updateStatus).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 1,
          code: 'JANE',
          description: 'Jane',
        }),
      );
      expect(navigateSpy).toHaveBeenCalledWith(['/status']);
    });
  
    it('should call createStatus and navigate /status when id is empty and form is valid', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
  
      fixture.componentRef.setInput('id', '');
      fixture.detectChanges();
  
      component['statusForm'].code().value.set('JOE');
      component['statusForm'].description().value.set('Joe');
      fixture.detectChanges();
  
      component.onSave(new Event('submit'));
  
      expect(component['isAddRoute']()).toBe(true);
      expect(component['error']()).toBeNull();
      expect(mockStatusService.createStatus).toHaveBeenCalledWith(
        expect.objectContaining({
          code: 'JOE',
          description: 'Joe',
        }),
      );
      expect(mockStatusService.updateStatus).not.toHaveBeenCalled();
      expect(navigateSpy).toHaveBeenCalledWith(['/status']);
    });
  
    it('should not call createStatus when on add route and form is invalid', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
  
      fixture.componentRef.setInput('id', '');
      fixture.detectChanges();
  
      component['statusForm'].code().value.set('');
      component['statusForm'].description().value.set('');
      fixture.detectChanges();
  
      component.onSave(new Event('submit'));
  
      expect(component['error']()).toBe('Please correct fields with error messages.');
      expect(component['spinner']()).toBe(false);
      expect(mockStatusService.createStatus).not.toHaveBeenCalled();
      expect(navigateSpy).not.toHaveBeenCalled();
    });
  
    it('should set error signal and not navigate if createStatus fails', () => {
      const navigateSpy = vi.spyOn(router, 'navigate');
      mockStatusService.createStatus.mockReturnValueOnce(
        throwError(() => new Error('Create failed')),
      );
  
      fixture.componentRef.setInput('id', '');
      fixture.detectChanges();
  
      component['statusForm'].code().value.set('JOE');
      component['statusForm'].description().value.set('Joe');
      fixture.detectChanges();
  
      component.onSave(new Event('submit'));
  
      expect(component['error']()).toBe('Error creating status');
      expect(component['spinner']()).toBe(false);
      expect(navigateSpy).not.toHaveBeenCalled();
    });
});
