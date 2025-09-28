// src/app/core/offre.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Offre } from './offre.models';

@Injectable({ providedIn: 'root' })
export class OffreService {
  // Use environment.apiUrl if you have it; otherwise keep full URL:
  private baseUrl = 'http://localhost:8080/api/offres';

  constructor(private http: HttpClient) {}

 getAll(): Observable<Offre[]> {
  return this.http.get<Offre[] | any>(this.baseUrl).pipe(
    tap(res => console.log('Raw API response:', res)),  // Log the raw response
    map(res => Array.isArray(res) ? res : (res?.content ?? [])),
    tap(offres => console.log('Mapped offers:', offres)),  // Log after mapping
    catchError(err => {
      console.error('Failed to load offers', err);
      return of([] as Offre[]);
    })
  );
}
}
