import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Profile, ProfileRequest } from './profile.models';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private base = `${environment.apiBaseUrl}/api/profile`;

  constructor(private http: HttpClient) {}

  /** Idempotent: retourne ou crée le profil de l'utilisateur courant */
  me(): Observable<Profile> {
    return this.http.get<Profile>(`${this.base}/me`);
  }

  /** PATCH partiel du profil courant */
  updateMe(payload: ProfileRequest): Observable<Profile> {
    return this.http.patch<Profile>(`${this.base}/me`, payload);
  }

  /** Marquer comme complété */
  complete(): Observable<Profile> {
    return this.http.post<Profile>(`${this.base}/complete`, {});
  }

  /** Marquer comme ignoré */
  skip(): Observable<Profile> {
    return this.http.post<Profile>(`${this.base}/skip`, {});
  }
}
