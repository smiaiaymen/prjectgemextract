import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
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
  sources?: string[];
};

@Component({
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-slate-100">
      <header class="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <div class="flex items-center gap-3">
          <span class="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15">✨</span>
          <h1 class="text-lg font-semibold">GemExtract — Document</h1>
        </div>

        <div class="flex items-center gap-3">
          <a routerLink="/home" class="px-3 py-1.5 rounded ring-1 ring-white/15 hover:bg-white/10">Home</a>
          <nav class="flex gap-2 text-sm">
            <a routerLink="/gemini/text" class="px-3 py-1.5 rounded hover:bg-white/10 ring-1 ring-white/15">Text</a>
            <a routerLink="/gemini/file" class="px-3 py-1.5 rounded bg-white/10 ring-1 ring-white/15">Document</a>
          </nav>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-6 space-y-6">
        <div class="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
          <div class="space-y-4">
            <label class="block text-sm text-slate-300">Upload one or multiple documents (PDF, DOCX, Image, TXT)</label>

            <input
              type="file"
              (change)="onFiles($event)"
              multiple
              accept=".pdf,.docx,.txt,.png,.jpg,.jpeg,.webp,.bmp,.tif,.tiff"
              class="block w-full text-sm text-slate-300 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-500 file:px-4 file:py-2 file:text-white hover:file:bg-indigo-400"
            />

            <div *ngIf="files.length" class="text-xs text-slate-300">
              Selected: {{ files.length }} file(s)
              <ul class="mt-1 list-disc pl-5 max-h-24 overflow-auto">
                <li *ngFor="let f of files">{{ f.name }}</li>
              </ul>
              <button (click)="clearSelection()" class="mt-2 rounded-lg border border-white/15 px-2 py-1 hover:bg-white/10">Clear</button>
            </div>

            <button
              (click)="upload()"
              [disabled]="!files.length || loading"
              class="rounded-xl bg-indigo-500 px-4 py-2.5 font-medium text-white shadow-lg shadow-indigo-500/20 disabled:opacity-60"
            >
              {{ loading ? 'Extracting…' : 'Extract' }}
            </button>

            <div *ngIf="error" class="text-sm text-red-300">{{ error }}</div>
          </div>
        </div>

        <div *ngIf="vm" class="rounded-2xl bg-white/5 ring-1 ring-white/10 backdrop-blur overflow-hidden">
          <div class="p-6">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-2xl font-semibold">{{ vm.titre || '—' }}</h2>
              <span class="text-slate-400">•</span>
              <span class="text-slate-300">{{ vm.entreprise || '—' }}</span>
              <span class="text-slate-400">•</span>
              <span class="text-slate-300">{{ vm.lieu || '—' }}</span>
            </div>

            <div class="mt-4 flex flex-wrap gap-2 text-sm">
              <span *ngIf="vm.type_contrat" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{{ vm.type_contrat }}</span>
              <span *ngIf="vm.type" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">{{ vm.type }}</span>
              <span *ngIf="vm.salaire" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">💸 {{ vm.salaire }}</span>
              <a *ngIf="vm.url" [href]="vm.url" target="_blank" rel="noopener"
                 class="rounded-full bg-indigo-500/20 px-3 py-1 ring-1 ring-indigo-500/40 text-indigo-200 hover:bg-indigo-500/30">
                {{ vm.source || 'Source' }}
              </a>
              <span *ngIf="vm.date_extraction" class="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/15">⏱ {{ vm.date_extraction }}</span>
            </div>

            <div *ngIf="vm.technologie?.length" class="mt-6">
              <h3 class="mb-2 text-sm font-medium text-slate-300">Technologies</h3>
              <div class="flex flex-wrap gap-2">
                <span *ngFor="let tech of vm.technologie" class="rounded-lg bg-black/30 px-3 py-1 text-sm ring-1 ring-white/10">
                  {{ tech }}
                </span>
              </div>
            </div>

            <div *ngIf="vm.sources?.length" class="mt-6 text-xs text-slate-400">
              Processed files: {{ vm.sources?.join(', ') }}
            </div>

            <details *ngIf="vm.description" class="mt-6">
              <summary class="cursor-pointer select-none text-sm text-slate-300 hover:text-white">Show description</summary>
              <p class="mt-3 whitespace-pre-wrap text-slate-200">{{ vm.description }}</p>
            </details>

            <div class="mt-6 flex flex-wrap items-center gap-3 text-sm">
              <button (click)="toggleRaw()" class="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 hover:bg-white/10">
                {{ showRaw ? 'Hide raw JSON' : 'Show raw JSON' }}
              </button>
              <button (click)="copyRaw()" class="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 hover:bg-white/10">
                Copy JSON
              </button>

              
            </div>
          </div>

          <div *ngIf="showRaw" class="border-t border-white/10 bg-black/30 p-4">
            <pre class="overflow-auto rounded-xl bg-black/30 p-4 ring-1 ring-white/10">{{ raw | json }}</pre>
          </div>
        </div>
      </main>
    </div>
  `
})
export class GeminiFileComponent {
  files: File[] = [];
  loading = false;
  error = '';

  raw: ExtractResponse | null = null;
  vm: Vm | null = null;
  showRaw = false;

  // for saving
  saving = false;
  saveError = '';

  constructor(private gemini: GeminiService) {}

  onFiles(e: Event) {
    const input = e.target as HTMLInputElement;
    this.files = input.files ? Array.from(input.files) : [];
    this.raw = null;
    this.vm = null;
    this.error = '';
    this.showRaw = false;
    this.saving = false;
    this.saveError = '';
  }

  clearSelection() {
    this.files = [];
    this.raw = null;
    this.vm = null;
    this.error = '';
    this.showRaw = false;
    this.saving = false;
    this.saveError = '';
  }

  upload() {
    if (!this.files.length || this.loading) return;
    this.loading = true;
    this.error = '';
    this.raw = null;
    this.vm = null;
    this.showRaw = false;

    const req$ = this.files.length === 1
      ? this.gemini.extractFile(this.files[0])
      : this.gemini.extractFiles(this.files);

    req$.subscribe({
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

  /** Normalize backend JSON into the UI-friendly Vm. */
  private toVm(r: ExtractResponse): Vm {
    const o: any = r;
    const get = (k: string, ...alts: string[]) => {
      if (o?.[k] != null) return o[k];
      for (const a of alts) if (o?.[a] != null) return o[a];
      return undefined;
    };

    const techRaw = get('technologie', 'technologies', 'skills');
    const technologie = Array.isArray(techRaw)
      ? techRaw.map((t: any) => String(t)).filter(Boolean)
      : typeof techRaw === 'string'
        ? techRaw.split(/[,\n]/).map((s: string) => s.trim()).filter(Boolean)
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
      date_extraction: get('date_extraction', 'dateExtraction'),
      sources: get('sources')
    };
  }

  toggleRaw() { this.showRaw = !this.showRaw; }

  copyRaw() {
    if (!this.raw) return;
    navigator.clipboard.writeText(JSON.stringify(this.raw, null, 2))
      .then(() => alert('JSON copied'))
      .catch(() => alert('Failed to copy'));
  }

  /** ✅ Save only the fields your backend entity supports */
 
}
