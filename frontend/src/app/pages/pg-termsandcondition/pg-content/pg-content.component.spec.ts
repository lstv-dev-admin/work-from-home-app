import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { PgContentComponent } from './pg-content.component';

describe('PgContentComponent', () => {
  let component: PgContentComponent;
  let fixture: ComponentFixture<PgContentComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ PgContentComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(PgContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
