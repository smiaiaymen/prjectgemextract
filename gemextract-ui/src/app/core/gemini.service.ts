// src/app/core/gemini.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/** Raw response coming from the backend (we normalize it in the component). */
export interface ExtractResponse {
  [key: string]: any;
}

export type OffreSavePayload = {
  titre?: string;
  entreprise?: string;
  lieu?: string;
  type?: string;          // maps to Offre.type (backend)
  salaire?: string;
  description?: string;
  source?: string;
  url?: string;
};

@Injectable({ providedIn: 'root' })
export class GeminiService {
  private baseGemini = `${environment.apiBaseUrl}/api/gemini`;
  private baseOffres = `${environment.apiBaseUrl}/api/offres`;

  constructor(private http: HttpClient) {}

  /** POST /api/gemini/extract  { text } */
  extractText(text: string): Observable<ExtractResponse> {
    return this.http.post<ExtractResponse>(`${this.baseGemini}/extract`, { text });
  }

  /** POST /api/gemini/extract-file  multipart/form-data (file) */
  extractFile(file: File): Observable<ExtractResponse> {
    const fd = new FormData();
    fd.append('file', file);
    return this.http.post<ExtractResponse>(`${this.baseGemini}/extract-file`, fd);
  }

  /** POST /api/gemini/extract-files  multipart/form-data (files[]) */
  extractFiles(files: File[]): Observable<ExtractResponse> {
    const fd = new FormData();
    files.forEach(f => fd.append('files', f));
    return this.http.post<ExtractResponse>(`${this.baseGemini}/extract-files`, fd);
  }

  /** POST /api/offres  -> persist normalized offer */
  saveExtract(payload: OffreSavePayload): Observable<any> {
    return this.http.post<any>(this.baseOffres, payload);
  }

  /** (Optional) GET /api/offres -> list all saved offers */
  getAllOffres(): Observable<any[]> {
    return this.http.get<any[]>(this.baseOffres);
  }
}
