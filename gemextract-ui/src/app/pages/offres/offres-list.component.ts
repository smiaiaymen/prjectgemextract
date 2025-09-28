// src/app/pages/offres/offres-list.component.ts
import { Component, inject } from '@angular/core';
import { CommonModule, AsyncPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import {
  Observable,
  combineLatest,
  map,
  startWith,
  debounceTime,
  distinctUntilChanged,
  tap,
  firstValueFrom,              // ← missing before
} from 'rxjs';
import { OffreService } from '../../core/offre.service';
import { Offre } from '../../core/offre.models';

// ---------- helpers ----------
function parseTech(csv?: string | string[] | null): string[] {
  if (!csv) return [];
  if (Array.isArray(csv)) return csv.map(s => `${s}`.trim()).filter(Boolean);
  return `${csv}`.split(/[;,]/).map(s => s.trim()).filter(Boolean);
}
function normalize(s: unknown): string {
  return (s ?? '').toString().toLowerCase();
}
function formatDateISO(dateStr?: string | null): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}
function clamp(v: unknown, max = 100): string {
  const s = (v ?? '').toString().replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}
// --------------------------------

@Component({
  standalone: true,
  selector: 'app-offres-list',
  imports: [CommonModule, AsyncPipe, DatePipe, RouterLink, ReactiveFormsModule],
  template: `
  <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-slate-100">
    <div class="mx-auto max-w-6xl px-6 py-8">

      <!-- Header -->
      <div class="flex items-center justify-between mb-4">
        <h2 class="text-2xl font-semibold">All Offers</h2>
        <div class="flex items-center gap-3">
          <button (click)="exportCsv()"
                  class="rounded-lg border border-indigo-400/40 bg-indigo-500/10 px-3 py-1.5 hover:bg-indigo-500/20">
            Export CSV
          </button>
          <a routerLink="/home"
             class="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 hover:bg-white/15">← Back</a>
        </div>
      </div>

      <!-- Search bar only -->
      <form [formGroup]="form" class="mb-6">
        <input id="q" name="q"
               formControlName="q" type="text"
               placeholder="Search title / description / company / place / contract / tech…"
               class="w-full rounded-lg bg-white text-slate-900 px-3 py-2 ring-1 ring-white/10
                      placeholder:text-slate-500 outline-none focus:ring-indigo-400/50">
      </form>

      <div *ngIf="filtered$ | async as offres; else loading">
        <ng-container *ngIf="offres.length; else empty">
          <div class="grid gap-4 sm:grid-cols-2">
            <article *ngFor="let o of offres"
                     class="rounded-xl bg-white/5 p-4 ring-1 ring-white/10 hover:ring-indigo-400/40">
              <h3 class="text-lg font-medium">{{ o.titre || 'Untitled offer' }}</h3>
              <p class="text-sm text-slate-300 mt-1">
                {{ o.entreprise || '—' }} • {{ o.lieu || '—' }} • {{ o.typeContrat || o.type || '—' }}
              </p>

              <p class="text-sm text-slate-400 mt-2 line-clamp-3">{{ o.description }}</p>

              <!-- Links -->
              <div class="mt-3 flex gap-3">
                <a *ngIf="o.lienOriginal" [href]="o.lienOriginal" target="_blank"
                   class="text-indigo-300 underline underline-offset-4">Original</a>
                <a *ngIf="o.url" [href]="o.url" target="_blank"
                   class="text-indigo-300 underline underline-offset-4">Source</a>
              </div>

              <!-- Technologies (click to apply as search text) -->
              <ng-container *ngIf="o.technologie as csv">
                <div *ngIf="parse(csv).length" class="mt-3">
                  <h4 class="text-xs uppercase tracking-wide text-slate-400 mb-2">Technologies</h4>
                  <div class="flex flex-wrap gap-2">
                    <button
                      *ngFor="let t of parse(csv)"
                      (click)="setSearch(t)"
                      class="rounded-full px-2 py-1 text-xs ring-1 ring-indigo-400/30 bg-indigo-500/10 text-indigo-200 hover:bg-indigo-500/20">
                      {{ t }}
                    </button>
                  </div>
                </div>
              </ng-container>

              <div class="text-xs text-slate-400 mt-3">
                <span *ngIf="o.dateExtraction">Indexed: {{ o.dateExtraction | date:'mediumDate' }}</span>
              </div>
            </article>
          </div>
        </ng-container>
      </div>

      <ng-template #loading><p class="text-slate-300">Loading offers…</p></ng-template>
      <ng-template #empty><p class="text-slate-300">No offers found.</p></ng-template>
    </div>
  </div>
  `
})
export class OffresListComponent {
  private fb = inject(FormBuilder);
  private offreService = inject(OffreService);

  offres$: Observable<Offre[]> = this.offreService.getAll();

  form = this.fb.group({
    q: ['']
  });

  filtered$!: Observable<Offre[]>;

  constructor() {
    const q$ = this.form.controls.q.valueChanges.pipe(
      startWith(''),
      debounceTime(150),
      distinctUntilChanged()
    );

    this.filtered$ = combineLatest([this.offres$, q$]).pipe(
      map(([offres, q]) => {
        console.log('Offers before filtering:', offres.length);
        const needle = normalize(q);
        if (!needle) return offres;

        return offres.filter(o => {
          const techs = parseTech(o.technologie).join(' ');
          const haystack = `${o.titre ?? ''} ${o.description ?? ''} ${o.entreprise ?? ''} ${o.lieu ?? ''} ${o.typeContrat ?? o.type ?? ''} ${techs}`;
          return normalize(haystack).includes(needle);
        });
      }),
      tap(filtered => console.log('Filtered offers:', filtered.length))
    );
  }

  // expose parser to template
  parse = parseTech;

  setSearch(term: string) {
    this.form.patchValue({ q: term || '' });
  }

  // Export the CURRENT filtered list, clamp every cell to 100 chars
  async exportCsv() {
    const offres = await firstValueFrom(this.filtered$);

    const headers = [
      'Title','Company','Location','Contract','Technologies',
      'Original URL','Source URL','Indexed On','Description'
    ];

    const esc = (v: unknown) => {
      const s = (v ?? '').toString().replace(/\r?\n|\r/g, ' ').trim();
      return `"${s.replace(/"/g, '""')}"`;
    };

    const rows = offres.map(o => {
      const techList = parseTech(o.technologie).join(' | ');
      return [
        clamp(o.titre, 100),
        clamp(o.entreprise, 100),
        clamp(o.lieu, 100),
        clamp(o.typeContrat ?? o.type ?? '', 100),
        clamp(techList, 100),
        clamp(o.lienOriginal, 100),
        clamp(o.url, 100),
        clamp(formatDateISO(o.dateExtraction), 100),
        clamp(o.description, 100),
      ].map(esc).join(',');
    });

    const csv = ['\ufeff' + headers.map(esc).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `offers_${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }
}
