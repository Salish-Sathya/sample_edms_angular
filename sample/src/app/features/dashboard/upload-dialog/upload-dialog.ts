import { Component, inject ,ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DocumentService } from '../../../core/services/document';

@Component({
  selector: 'app-upload-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule
  ],
  templateUrl: './upload-dialog.html',
  styleUrl: './upload-dialog.scss',
})
export class UploadDialog {

  private docService = inject(DocumentService);
  private dialogRef = inject(MatDialogRef<UploadDialog>);
  private cdr = inject(ChangeDetectorRef);

  // Form fields
  selectedFile: File | null = null;
  district: string = '';
  docType: string = '';
  year: string = new Date().getFullYear().toString();

  // new metadata fields
deedNumber: string = '';
plotNumber: string = '';
userName: string = '';
address: string = '';

  // State
  uploading = false;
  error = '';

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files?.length) {
      this.selectedFile = input.files[0];
    }
  }

  onUpload() {
  if (!this.selectedFile || !this.district || !this.docType || !this.year) {
    this.error = 'Please fill in all required fields.';
    return;
  }

  this.uploading = true;
  this.error = '';

  // Build metadata JSON string
  const metadata = {
    deed_number: this.deedNumber,
    plot_number: this.plotNumber,
    user_name: this.userName,
    address: this.address
  };

  this.docService.uploadDocument(
    this.selectedFile,
    this.district,
    this.docType,
    this.year,
    JSON.stringify(metadata)
  ).subscribe({
    next: (res: any) => {
  console.log('Success:', res);
  setTimeout(() => {
    this.uploading = false;
    this.cdr.detectChanges();
    this.dialogRef.close(res);
  });
},
    error: (err) => {
  console.log('Error:', err);
  setTimeout(() => {
    this.uploading = false;
    this.error = 'Upload failed. Please try again.';
    this.cdr.detectChanges();
  });
}
  });
}

  onCancel() {
    this.dialogRef.close();
  }

}
