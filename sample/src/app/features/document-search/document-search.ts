import { Component,OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

interface MetadataFieldSchema {
  [key: string]: number;
}

interface DocTypeSchema {
  mayan_doc_type_id: number;
  metadata_fields: MetadataFieldSchema;
}

interface MetadataMapping {
  [key: string]: DocTypeSchema;
}

@Component({
  selector: 'app-document-search',
  imports: [],
  templateUrl: './document-search.html',
  styleUrl: './document-search.scss',
})
export class DocumentSearch implements OnInit {
  searchForm!: FormGroup;
  searchResults: any[] = [];
  displayedColumns: string[] = ['id', 'label', 'type', 'created', 'actions'];
  isLoading = false;

  // Your exact metadata structure mapped for the UI dropdown
  metadataMapping: MetadataMapping = {
    "employee contract": {
      "mayan_doc_type_id": 4,
      "metadata_fields": { "employee_id": 5, "full_name": 6, "start_date": 7, "office_location": 8 }
    },
    "identification doc": {
      "mayan_doc_type_id": 6,
      "metadata_fields": { "id_aadhar": 12, "expiry_date": 13, "id_passport": 11 }
    },
    "invoice purchase order": {
      "mayan_doc_type_id": 7,
      "metadata_fields": { "amount": 16, "invoice_number": 15, "invoice_remarks": 18, "po_number": 17, "vendor_name": 14 }
    },
    "iso qms document": {
      "mayan_doc_type_id": 9,
      "metadata_fields": { "document_version": 22, "iso_standards": 21, "review_date": 23 }
    },
    "nda": {
      "mayan_doc_type_id": 8,
      "metadata_fields": { "execution_date": 20, "expiry_date": 13, "partner_company_name": 19 }
    },
    "performance reviews": {
      "mayan_doc_type_id": 5,
      "metadata_fields": { "manager_name": 10, "review_year": 9 }
    }
  };

  docTypeKeys: string[] = Object.keys(this.metadataMapping);
  activeMetadataFields: string[] = [];

  constructor(private fb: FormBuilder, private http: HttpClient) {}

  ngOnInit(): void {
    this.searchForm = this.fb.group({
      filename: [''],
      fileContent: [''],
      docType: [''], // Holds the selected string key
      dynamicMetadata: this.fb.group({}) // Nested group to hold context fields
    });

    // Listen for dropdown changes to redraw metadata inputs
    this.searchForm.get('docType')?.valueChanges.subscribe((selectedType: string) => {
      this.buildDynamicMetadataControls(selectedType);
    });
  }

  get dynamicMetadataGroup(): FormGroup {
    return this.searchForm.get('dynamicMetadata') as FormGroup;
  }

  buildDynamicMetadataControls(docTypeKey: string): void {
    const group = this.dynamicMetadataGroup;
    
    // Clear out any old form controls
    Object.keys(group.controls).forEach(key => group.removeControl(key));
    this.activeMetadataFields = [];

    if (docTypeKey && this.metadataMapping[docTypeKey]) {
      const fields = this.metadataMapping[docTypeKey].metadata_fields;
      this.activeMetadataFields = Object.keys(fields);
      
      // Inject new inputs programmatically
      this.activeMetadataFields.forEach(fieldName => {
        group.addControl(fieldName, this.fb.control(''));
      });
    }
  }

  // Prettify labels (e.g., employee_id -> Employee Id)
  formatLabel(field: string): string {
    return field.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  onSearch(): void {
    this.isLoading = true;
    const formVals = this.searchForm.value;
    
    let params: any = {};
    if (formVals.filename) params.q = formVals.filename;
    if (formVals.fileContent) params.content = formVals.fileContent;
    if (formVals.docType) {
      params.doc_type_id = this.metadataMapping[formVals.docType].mayan_doc_type_id;
    }
    
    // Package dynamic inputs as flat key-values to pass over to FastAPI
    if (formVals.dynamicMetadata && Object.keys(formVals.dynamicMetadata).length > 0) {
      params.metadata = JSON.stringify(formVals.dynamicMetadata);
    }

    this.http.get<any>('http://localhost:8000/api/search', { params })
      .subscribe({
        next: (res) => {
          this.searchResults = res.results || [];
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Search extraction failed', err);
          this.isLoading = false;
        }
      });
  }

  onClear(): void {
    this.searchForm.reset();
    this.searchResults = [];
    this.activeMetadataFields = [];
  }
}
