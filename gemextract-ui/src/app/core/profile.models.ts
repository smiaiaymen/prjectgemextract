export type WorkMode = 'OnSite' | 'Remote' | 'Hybrid';

export interface Profile {
  id: number;
  userId: number;
  firstName: string | null;
  lastName: string | null;
  headline: string | null;
  bio: string | null;
  location: string | null;
  workMode: WorkMode | null;
  experienceYears: number | null;
  skillsCsv: string | null;
  domainsCsv: string | null;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
  completed: boolean;
  skipped: boolean;
  createdAt: string;   // ISO
  updatedAt: string;   // ISO
}

export interface ProfileRequest {
  firstName?: string | null;
  lastName?: string | null;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  workMode?: WorkMode | null;
  experienceYears?: number | null;
  skillsCsv?: string | null;
  domainsCsv?: string | null;
  linkedin?: string | null;
  github?: string | null;
  portfolio?: string | null;
  completed?: boolean | null;
  skipped?: boolean | null;
}
