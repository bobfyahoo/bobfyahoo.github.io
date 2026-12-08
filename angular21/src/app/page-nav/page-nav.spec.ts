import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PageNav } from './page-nav';
import { Status } from '../model/status.model';

describe('PageNav', () => {
  let component: PageNav<Status>;
  let fixture: ComponentFixture<PageNav<Status>>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageNav],
    }).compileComponents();

    fixture = TestBed.createComponent(PageNav<Status>);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
