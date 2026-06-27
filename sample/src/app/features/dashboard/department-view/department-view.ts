import { Component, inject, signal, Input, computed } from '@angular/core';
import { CommonModule,TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ChangeDetectorRef } from '@angular/core';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
;
import {
  DepartmentConfig,
  DocumentTypeConfig
} from '../../../core/models/model';
import { DocumentService } from '../../../core/services/document';

interface QueuedFile {
  file: File;
  status: 'pending' | 'uploading' | 'done' | 'error';
  errorMsg?: string;
}

@Component({
  selector: 'app-department-view',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule,
    MatSelectModule, MatProgressBarModule,
    MatTabsModule, MatChipsModule,
    MatSnackBarModule,TitleCasePipe,
    MatTableModule, MatProgressSpinnerModule
  ],
  templateUrl: './department-view.html',
  styleUrl: './department-view.scss'
})
export class DepartmentView {

  @Input() set department(value: DepartmentConfig | null) {
    if (value) {
      this.dept = value;
      this.reset();
    }
  }

  dept!: DepartmentConfig;

  private docService = inject(DocumentService);
  private snackBar = inject(MatSnackBar);
  private cdr = inject(ChangeDetectorRef);

  // Upload state
  selectedDocType = signal<DocumentTypeConfig | null>(null);
  metadataValues: Record<string, string> = {};
  queuedFiles = signal<QueuedFile[]>([]);
  isDragOver = signal(false);
  uploading = signal(false);
  uploadDone = signal(false);

  // Search state
  searchDocType = signal<string>('');
  searchResults = signal<any[]>([]);
  searching = signal(false);
  searchError = signal('');
  hasSearched = signal(false);
searchDocTypeValue: string = '';
searchColumns = ['label', 'document_type', 'created_time', 'actions'];

  reset() {
    this.selectedDocType.set(null);
    this.metadataValues = {};
    this.queuedFiles.set([]);
    this.uploading.set(false);
    this.uploadDone.set(false);
    this.searchResults.set([]);
    this.hasSearched.set(false);
    this.searchError.set('');
    this.searchDocTypeValue = '';
  }

  // ── Upload Methods ──
  selectDocType(id: string) {
    const found = this.dept.documentTypes.find(d => d.id === id);
    if (found) {
      this.selectedDocType.set(found);
      this.metadataValues = {};
      this.queuedFiles.set([]);
      this.uploadDone.set(false);
    }
  }

 formatLabel(label: string): string {
  return label
    .replace(/_/g, ' ')
    .replace(/\b\w/g, c => c.toUpperCase());
}

  onDragOver(e: DragEvent) { e.preventDefault(); this.isDragOver.set(true); }
  onDragLeave() { this.isDragOver.set(false); }

  onDrop(e: DragEvent) {
    e.preventDefault();
    this.isDragOver.set(false);
    if (e.dataTransfer?.files) this.addFiles(e.dataTransfer.files);
  }

  onFileSelected(e: Event) {
    const input = e.target as HTMLInputElement;
    if (input.files) this.addFiles(input.files);
  }

  addFiles(files: FileList) {
    const newFiles: QueuedFile[] = Array.from(files).map(f => ({
      file: f, status: 'pending'
    }));
    this.queuedFiles.update(q => [...q, ...newFiles]);
  }

  removeFile(index: number) {
    this.queuedFiles.update(q => q.filter((_, i) => i !== index));
  }

  canUpload(): boolean {
    const docType = this.selectedDocType();
    if (!docType || this.queuedFiles().length === 0) return false;
    return docType.metadata
      .filter(f => f.required)
      .every(f => !!this.metadataValues[f.key]);
  }

  async uploadAll() {
    this.uploading.set(true);
    const docType = this.selectedDocType()!;

    for (let i = 0; i < this.queuedFiles().length; i++) {
      this.queuedFiles.update(q => {
        const updated = [...q];
        updated[i] = { ...updated[i], status: 'uploading' };
        return updated;
      });

      try {
       await this.docService.uploadDocument(
  this.queuedFiles()[i].file,
  this.dept.context,        // "corporate_administration"
  this.dept.dep,            // "HR"
  docType.label,            // "Employee Contract"
  JSON.stringify(this.metadataValues)
).toPromise();

        this.queuedFiles.update(q => {
          const updated = [...q];
          updated[i] = { ...updated[i], status: 'done' };
          return updated;
        });
      } catch {
        this.queuedFiles.update(q => {
          const updated = [...q];
          updated[i] = { ...updated[i], status: 'error', errorMsg: 'Failed' };
          return updated;
        });
      }
      this.cdr.detectChanges();
    }

    this.uploading.set(false);
    this.uploadDone.set(true);
    this.snackBar.open('Upload complete!', 'Close', { duration: 3000 });
    this.cdr.detectChanges();
  }

  resetUpload() {
    this.queuedFiles.set([]);
    this.uploadDone.set(false);
    this.metadataValues = {};
  }

  getFileIcon(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase();
    switch(ext) {
      case 'pdf': return 'picture_as_pdf';
      case 'docx': case 'doc': return 'description';
      case 'xlsx': case 'xls': return 'table_chart';
      case 'png': case 'jpg': case 'jpeg': return 'image';
      default: return 'insert_drive_file';
    }
  }

  doneCount() {
    return this.queuedFiles().filter(f => f.status === 'done').length;
  }

  // ── Search Methods ── (ready for teammate's endpoint)
  onSearch() {
  if (!this.searchDocTypeValue) return;

  this.searching.set(true);
  this.searchError.set('');
  this.hasSearched.set(false);
  this.searchResults.set([]);

  this.docService.listDocuments(
    this.dept.context,
    this.dept.dep,
    this.searchDocTypeValue
  ).subscribe({
    next: (results) => {
      this.searchResults.set(results);
      this.hasSearched.set(true);
      this.searching.set(false);
    },
    error: (err) => {
      console.error('Search error:', err);
      this.searchError.set('Failed to load documents. Please try again.');
      this.searching.set(false);
      this.hasSearched.set(true);
    }
  });
}

  searchDocuments() {
  if (!this.searchDocType()) return;

  this.searching.set(true);
  this.searchError.set('');
  this.hasSearched.set(false);
  this.searchResults.set([]);

  this.docService.listDocuments(
    this.dept.context,
    this.dept.dep,
    this.searchDocType()
  ).subscribe({
    next: (results) => {
      this.searchResults.set(results);
      this.hasSearched.set(true);
      this.searching.set(false);
    },
    error: (err) => {
      console.error('Search error:', err);
      this.searchError.set('Failed to load documents. Please try again.');
      this.searching.set(false);
      this.hasSearched.set(true);
    }
  });
}

viewDocument(documentId: number) {
  const url = this.docService.getViewUrl(documentId);
  window.open(url, '_blank');
}

downloadDocument(documentId: number, label: string) {
  this.docService.downloadDocument(documentId).subscribe({
    next: (blob) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = label;
      a.click();
      URL.revokeObjectURL(url);
    },
    error: () => {
      this.searchError.set('Download failed. Please try again.');
    }
  });
}
}