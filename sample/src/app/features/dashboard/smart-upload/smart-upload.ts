import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatStepperModule } from '@angular/material/stepper';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ChangeDetectorRef } from '@angular/core';
import {
  OFFICE_CONFIG,
  DepartmentConfig,
  DocumentTypeConfig
} from '../../../core/models/model';
import { DocumentService } from '../../../core/services/document';

interface UploadFile {
  file: File;
  docTypeId: string;
  metadata: Record<string, string>;
  status: 'pending' | 'uploading' | 'done' | 'error';
  errorMsg?: string;
}

@Component({
  selector: 'app-smart-upload',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatDialogModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatStepperModule, MatProgressBarModule,
    MatChipsModule, MatTooltipModule
  ],
  templateUrl: './smart-upload.html',
  styleUrl: './smart-upload.scss'
})
export class SmartUpload {

  private dialogRef = inject(MatDialogRef<SmartUpload>);
  private docService = inject(DocumentService);
  private cdr = inject(ChangeDetectorRef);

  // Config data
  departments = OFFICE_CONFIG.flatMap(o => o.departments);

  // Step 1 — Department & Doc Type Selection
  selectedDept = signal<DepartmentConfig | null>(null);
  selectedDocType = signal<DocumentTypeConfig | null>(null);

  // Step 2 — Metadata
  metadataValues: Record<string, string> = {};

  // Step 3 — Files
  uploadFiles = signal<UploadFile[]>([]);
  isDragOver = signal(false);

  // Upload state
  uploading = signal(false);
  uploadComplete = signal(false);
  error = signal('');

  // Computed
  docTypes = computed(() =>
    this.selectedDept()?.documentTypes ?? []
  );

  currentStep = signal(0);

  selectDepartment(dept: DepartmentConfig) {
    this.selectedDept.set(dept);
    this.selectedDocType.set(null);
    this.metadataValues = {};
    this.uploadFiles.set([]);
  }

  selectDocType(docTypeId: string) {
    const found = this.selectedDept()?.documentTypes
      .find(d => d.id === docTypeId);
    if (found) {
      this.selectedDocType.set(found);
      this.metadataValues = {};
    }
  }

  // Drag and drop
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDragLeave() {
    this.isDragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);
    const files = event.dataTransfer?.files;
    if (files) this.addFiles(files);
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) this.addFiles(input.files);
  }

  addFiles(files: FileList) {
    const docType = this.selectedDocType();
    if (!docType) return;

    const newFiles: UploadFile[] = Array.from(files).map(file => ({
      file,
      docTypeId: docType.id,
      metadata: { ...this.metadataValues },
      status: 'pending'
    }));

    this.uploadFiles.update(existing => [...existing, ...newFiles]);
  }

  removeFile(index: number) {
    this.uploadFiles.update(files =>
      files.filter((_, i) => i !== index)
    );
  }

  canProceedStep1(): boolean {
    return !!this.selectedDept() && !!this.selectedDocType();
  }

  canProceedStep2(): boolean {
    const docType = this.selectedDocType();
    if (!docType) return false;
    return docType.metadata
      .filter(f => f.required)
      .every(f => !!this.metadataValues[f.key]);
  }

  async uploadAll() {
    if (this.uploadFiles().length === 0) {
      this.error.set('Please add at least one file.');
      return;
    }

    this.uploading.set(true);
    this.error.set('');
    const dept = this.selectedDept()!;
    const docType = this.selectedDocType()!;

    for (let i = 0; i < this.uploadFiles().length; i++) {
      const item = this.uploadFiles()[i];

      // Update status to uploading
      this.uploadFiles.update(files => {
        const updated = [...files];
        updated[i] = { ...updated[i], status: 'uploading' };
        return updated;
      });

      try {
        await this.docService.uploadDocument(
          item.file,
          dept.label,
          docType.label,
          new Date().getFullYear().toString(),
          JSON.stringify(item.metadata)
        ).toPromise();

        // Mark as done
        this.uploadFiles.update(files => {
          const updated = [...files];
          updated[i] = { ...updated[i], status: 'done' };
          return updated;
        });

      } catch (err) {
        this.uploadFiles.update(files => {
          const updated = [...files];
          updated[i] = { ...updated[i], status: 'error', errorMsg: 'Upload failed' };
          return updated;
        });
      }
      this.cdr.detectChanges();
    }

    this.uploading.set(false);
    this.uploadComplete.set(true);
    this.cdr.detectChanges();
  }

  getFileIcon(filename: string): string {
    const ext = filename.split('.').pop()?.toLowerCase();
    switch(ext) {
      case 'pdf': return 'picture_as_pdf';
      case 'docx': case 'doc': return 'description';
      case 'xlsx': case 'xls': return 'table_chart';
      case 'png': case 'jpg': case 'jpeg': return 'image';
      default: return 'insert_drive_file';
    }
  }

  doneCount() {
    return this.uploadFiles().filter(f => f.status === 'done').length;
  }

  close() {
    this.dialogRef.close(
      this.uploadComplete() ? { uploaded: true, count: this.doneCount() } : null
    );
  }
}