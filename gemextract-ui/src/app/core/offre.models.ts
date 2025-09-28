// src/app/core/offre.models.ts
export interface Offre {
  id: number;
  titre?: string;
  entreprise?: string;
  lieu?: string;
  type?: string;
  salaire?: string;
  description?: string;
  source?: string;
  url?: string;
  dateExtraction?: string;   // ISO date string
  typeContrat?: string;
  lienOriginal?: string;
  technologie?: string;      // CSV per your backend
}
