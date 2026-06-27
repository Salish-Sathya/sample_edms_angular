import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DocumentSearch } from './document-search';

describe('DocumentSearch', () => {
  let component: DocumentSearch;
  let fixture: ComponentFixture<DocumentSearch>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DocumentSearch]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DocumentSearch);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
