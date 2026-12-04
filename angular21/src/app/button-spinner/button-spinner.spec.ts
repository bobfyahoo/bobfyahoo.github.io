import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ButtonSpinner } from './button-spinner';

describe('ButtonSpinner', () => {
  let component: ButtonSpinner;
  let fixture: ComponentFixture<ButtonSpinner>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonSpinner],
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonSpinner);
    component = fixture.componentInstance;
    await fixture.whenStable(); 
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
