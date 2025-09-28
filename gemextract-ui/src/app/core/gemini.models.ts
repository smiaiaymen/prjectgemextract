export interface OfferExtract {
  titre?: string;
  description?: string;
  entreprise?: string;
  lieu?: string;
  salaire?: string;
  type_contrat?: string;
  type?: string;                 // Sur site | Hybride | Télétravail | …
  source?: string;               // LinkedIn, WTTJ, etc.
  url?: string;
  lien_original?: string;
  technologie?: string[];
  date_extraction?: string;      // ISO string if you add it backend-side
  [key: string]: any;            // (optional) keep a flexible escape hatch
}
