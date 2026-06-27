import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SmartUpload } from './smart-upload';

describe('SmartUpload', () => {
  let component: SmartUpload;
  let fixture: ComponentFixture<SmartUpload>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SmartUpload]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SmartUpload);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
