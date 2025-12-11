import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PgTermsandconditionComponent } from './pg-termsandcondition.component';

describe('PgTermsandconditionComponent', () => {
  let component: PgTermsandconditionComponent;
  let fixture: ComponentFixture<PgTermsandconditionComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PgTermsandconditionComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PgTermsandconditionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
