import { Injectable,inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DocumentService {

  private http = inject(HttpClient);
  private base = environment.fastApiUrl;

  uploadDocument(
  file: File,
  context: string,
  dep: string,
  docType: string,
  metadataJson: string
): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('context', context);
  formData.append('dep', dep);
  formData.append('doc_type', docType);
  formData.append('metadata_json', metadataJson);

  return this.http.post<any>(
    `${this.base}/upload-document`,
    formData
  );
}

listDocuments(
  context: string,
  dep: string,
  docType: string
): Observable<any[]> {
  return this.http.get<any[]>(
    `${this.base}/cabinets/files`,
    { params: { context, dep, doc_type: docType } }
  );
}

getViewUrl(documentId: number): string {
  return `${this.base}/cabinets/files/${documentId}/view`;
}

downloadDocument(documentId: number): Observable<Blob> {
  return this.http.get(
    `${this.base}/cabinets/files/${documentId}/download`,
    { responseType: 'blob' }
  );
}
}
