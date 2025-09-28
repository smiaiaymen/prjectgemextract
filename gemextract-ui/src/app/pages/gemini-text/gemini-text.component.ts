// src/app/pages/gemini-text/gemini-text.component.ts
import { Component, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { GeminiService, ExtractResponse, OffreSavePayload } from '../../core/gemini.service';

type Vm = {
  titre?: string;
  entreprise?: string;
  lieu?: string;
  salaire?: string;
  type_contrat?: string;
  type?: string;
  source?: string;
  url?: string;
  lien_original?: string;
  technologie?: string[];
  description?: string;
  date_extraction?: string;
};

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-slate-100">
      <!-- Top bar -->
      <header class="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div class="flex items-center gap-3">
          <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">✨</span>
          <h1 class="text-lg font-semibold">GemExtract — Text</h1>
        </div>
        <div class="flex items-center gap-3">
          <!-- Home button -->
          <a routerLink="/home"
             class="px-3 py-1.5 rounded ring-1 ring-white/15 hover:bg-white/10">
            Home
          </a>

          <!-- Tabs -->
          <nav class="flex gap-2 text-sm">
            <a routerLink="/gemini/text"
               routerLinkActive="bg-white/10"
               [routerLinkActiveOptions]="{ exact: true }"
               class="px-3 py-1.5 rounded ring-1 ring-white/15">
              Text
            </a>

            <a routerLink="/gemini/file"
               routerLinkActive="bg-white/10"
               class="px-3 py-1.5 rounded ring-1 ring-white/15 hover:bg-white/10">
              Document
            </a>
          </nav>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-6 space-y-6 pb-10">
        <!-- Input Card -->
        <div class="rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur">
          <form #f="ngForm" (ngSubmit)="submit(f)" class="space-y-4" (keydown)="onKeydown($event)">
            <div class="flex items-center justify-between">
              <label class="text-sm text-slate-300">Paste text to extract</label>
              <div class="text-xs text-slate-400">{{ text.length | number }} chars</div>
            </div>

            <div class="relative">
              <textarea #inputArea
                        [(ngModel)]="text"
                        name="text"
                        required
                        rows="6"
                        (input)="autosize()"
                        placeholder="Paste the internship/job text/link here…’"
                        class="w-full resize-none rounded-xl border border-white/15 bg-white/5 px-3 py-3 pr-24 text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-400/70"></textarea>

              <!-- Right side inline actions -->
              <div class="pointer-events-none absolute right-2 top-2 flex gap-2">
                <button type="button"
                        (click)="trySample(); autosize();"
                        class="pointer-events-auto rounded-lg bg-indigo-500/20 px-2.5 py-1 text-xs text-indigo-200 ring-1 ring-indigo-500/40 hover:bg-indigo-500/30">
                  Try sample
                </button>
                <button type="button"
                        (click)="clearText()"
                        class="pointer-events-auto rounded-lg bg-white/10 px-2.5 py-1 text-xs text-slate-200 ring-1 ring-white/15 hover:bg-white/15">
                  Clear
                </button>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <button [disabled]="loading || !text"
                      class="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 font-medium text-white shadow-lg shadow-indigo-500/20 transition disabled:opacity-60">
                <span *ngIf="!loading">Extract</span>
                <span *ngIf="loading" class="inline-flex items-center gap-2">
                  <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                  Extracting<span class="inline-block animate-pulse">…</span>
                </span>
              </button>
              <span class="text-xs text-slate-400">
                Tip: press <kbd class="rounded bg-white/10 px-1">Ctrl/⌘</kbd>+<kbd class="rounded bg-white/10 px-1">Enter</kbd>
              </span>
            </div>
          </form>

          <div *ngIf="error" class="mt-3 text-sm text-red-300">{{ error }}</div>
        </div>

        <!-- Result Card -->
        <div *ngIf="vm" class="rounded-2xl bg-white/5 ring-1 ring-white/10 backdrop-blur overflow-hidden">
          <div class="p-6">
            <!-- Title row -->
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h2 class="text-2xl font-semibold">{{ vm.titre || '—' }}</h2>
              <span class="text-slate-400">•</span>
              <span class="text-slate-300">{{ vm.entreprise || '—' }}</span>
              <span class="text-slate-400">•</span>
              <span class="text-slate-300">{{ vm.lieu || '—' }}</span>
              <a *ngIf="vm.url"
                 [href]="vm.url" target="_blank" rel="noopener"
                 class="ml-auto rounded-lg bg-emerald-500/20 px-3 py-1 text-sm text-emerald-200 ring-1 ring-emerald-500/40 hover:bg-emerald-500/30">
                Open source
              </a>
            </div>

            <!-- Chips -->
            <div class="mt-4 flex flex-wrap gap-2 text-sm">
              <span *ngIf="vm.type_contrat" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{{ vm.type_contrat }}</span>
              <span *ngIf="vm.type" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{{ vm.type }}</span>
              <span *ngIf="vm.salaire" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">💸 {{ vm.salaire }}</span>
              <span *ngIf="vm.date_extraction" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">⏱ {{ vm.date_extraction }}</span>
              <a *ngIf="vm.lien_original && !vm.url"
                 [href]="vm.lien_original" target="_blank" rel="noopener"
                 class="rounded-full bg-indigo-500/20 px-3 py-1 ring-1 ring-indigo-500/40 text-indigo-200 hover:bg-indigo-500/30">
                {{ vm.source || 'Source' }}
              </a>
            </div>

            <!-- Technologies -->
            <div *ngIf="vm.technologie?.length" class="mt-6">
              <div class="mb-2 flex items-center gap-2 text-sm text-slate-300">
                <span class="font-medium">Technologies</span>
                <span class="rounded-full bg-white/10 px-2 py-0.5 text-xs ring-1 ring-white/15">{{ vm.technologie?.length }}</span>
              </div>
              <div class="flex flex-wrap gap-2">
                <span *ngFor="let tech of vm.technologie"
                      class="rounded-lg bg-black/30 px-3 py-1 text-sm ring-1 ring-white/10">
                  {{ tech }}
                </span>
              </div>
            </div>

            <!-- Description -->
            <details *ngIf="vm.description" class="mt-6">
              <summary class="cursor-pointer select-none text-sm text-slate-300 hover:text-white">Show description</summary>
              <p class="mt-3 whitespace-pre-wrap text-slate-200">{{ vm.description }}</p>
            </details>

            <!-- Actions -->
            <div class="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <button (click)="toggleRaw()"
                      class="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 hover:bg-white/10">
                {{ showRaw ? 'Hide raw JSON' : 'Show raw JSON' }}
              </button>
              <button (click)="copyRaw"
                      class="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 hover:bg-white/10">
                Copy JSON
              </button>
              <button (click)="downloadRaw()"
                      class="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 hover:bg-white/10">
                Download JSON
              </button>

             
              <span *ngIf="saveError" class="text-red-300">{{ saveError }}</span>
            </div>
          </div>

          <!-- Raw JSON drawer -->
          <div *ngIf="showRaw" class="border-t border-white/10 bg-black/30 p-4">
            <pre class="overflow-auto rounded-xl bg-black/30 p-4 ring-1 ring-white/10">{{ raw | json }}</pre>
          </div>
        </div>
      </main>
    </div>
  `
})
export class GeminiTextComponent {
  text = '';
  loading = false;
  error = '';

  raw: ExtractResponse | null = null;
  vm: Vm | null = null;
  showRaw = false;

  // save state
  saving = false;
  saveError = '';

  @ViewChild('inputArea') inputArea?: ElementRef<HTMLTextAreaElement>;

  constructor(private gemini: GeminiService) {}

  // ---------- UX helpers ----------
  onKeydown(e: KeyboardEvent) {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      const f = { invalid: !this.text?.trim() } as unknown as NgForm;
      this.submit(f);
    }
  }

  autosize() {
    const el = this.inputArea?.nativeElement;
    if (!el) return;
    el.style.height = '0px';
    el.style.height = Math.min(600, el.scrollHeight + 2) + 'px';
  }

  clearText() {
    this.text = '';
    setTimeout(() => this.autosize());
  }

  trySample() {
    this.text = `Stage Développeur Angular/Java (6 mois) — Paris
Entreprise: Novatech
Description: Vous travaillerez sur le front Angular 16 et back Spring Boot.
Compétences: Angular, TypeScript, Java, Spring, PostgreSQL, Docker
Type: Hybride
Contrat: Stage
Salaire: 1000€ / mois
Source: LinkedIn
URL: https://www.linkedin.com/jobs/view/123456789/`;
  }

  // ---------- API flow ----------
  submit(f: NgForm) {
    if (f.invalid) return;
    this.loading = true;
    this.error = '';
    this.raw = null;
    this.vm = null;
    this.showRaw = false;

    this.gemini.extractText(this.text).subscribe({
      next: (res) => {
        this.loading = false;
        this.raw = res;
        this.vm = this.toVm(res);
      },
      error: (e) => {
        this.loading = false;
        this.error = e?.error?.error || e?.error?.message || e?.message || 'Extraction failed';
      }
    });
  }

  /** Normalize backend JSON into a UI-friendly shape. */
  private toVm(r: ExtractResponse): Vm {
    const get = (k: string, ...alts: string[]) => {
      if (r?.[k] != null) return r[k];
      for (const a of alts) if (r?.[a] != null) return r[a];
      return undefined;
    };

    const techRaw = get('technologie', 'technologies', 'skills');
    const technologie = Array.isArray(techRaw)
      ? techRaw.map((t: any) => String(t)).filter(Boolean)
      : typeof techRaw === 'string'
        ? techRaw.split(/[,\n]/).map(s => s.trim()).filter(Boolean)
        : [];

    return {
      titre: get('titre', 'title'),
      entreprise: get('entreprise', 'company'),
      lieu: get('lieu', 'location'),
      salaire: get('salaire', 'salary'),
      type_contrat: get('type_contrat', 'contractType'),
      type: get('type', 'workType'),
      source: get('source'),
      url: get('url'),
      lien_original: get('lien_original', 'originalLink'),
      technologie,
      description: get('description'),
      date_extraction: get('date_extraction', 'dateExtraction')
    };
  }

  toggleRaw() { this.showRaw = !this.showRaw; }

  copyRaw() {
    if (!this.raw) return;
    navigator.clipboard.writeText(JSON.stringify(this.raw, null, 2))
      .then(() => alert('JSON copied'))
      .catch(() => alert('Failed to copy'));
  }

  downloadRaw() {
    if (!this.raw) return;
    const blob = new Blob([JSON.stringify(this.raw, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const name = this.vm?.titre?.trim()
      ? this.vm.titre.trim().replace(/[^\w\d\-_.]+/g, '_')
      : 'extraction';
    a.download = `${name}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  
}
