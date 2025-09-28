import { Component, OnInit } from '@angular/core';
import { CommonModule, AsyncPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [CommonModule, AsyncPipe, RouterLink],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-slate-100">
      <header class="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <h1 class="text-lg font-semibold">GemExtract</h1>

        <div class="flex items-center gap-3">
          <a routerLink="/profile/edit"
             class="rounded-lg border border-indigo-400/30 bg-indigo-500/10 px-3 py-1.5 hover:bg-indigo-500/15">
            Edit Profile
          </a>

          <span *ngIf="(auth.user$ | async) as user"
                class="rounded-lg bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
            {{ user.username }}
          </span>

          <button (click)="logout()"
                  class="rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 hover:bg-white/15">
            Logout
          </button>
        </div>
      </header>

      <main class="mx-auto max-w-6xl px-6 space-y-8">
        <!-- Welcome card -->
        <div class="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
          <h2 class="text-2xl font-semibold">
            Welcome
            <ng-container *ngIf="(auth.user$ | async) as user"> {{ user.username }} </ng-container>
            👋
          </h2>
          <p class="mt-2 text-slate-300">Your authenticated dashboard will live here.</p>
        </div>

        <!-- Quick Navigation Section -->
        <section>
          <h3 class="text-xl font-semibold mb-4">Quick Navigation</h3>
          <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <a routerLink="/gemini/text"
               class="group rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur transition hover:scale-[1.02] hover:bg-white/10 hover:ring-indigo-400/50">
              <div class="flex items-center gap-3">
                <span class="text-2xl">📝</span>
                <h4 class="text-lg font-medium">Text Extract</h4>
              </div>
              <p class="mt-2 text-sm text-slate-300">Paste text/link and let Gemini extract structured insights.</p>
            </a>

            <a routerLink="/gemini/file"
               class="group rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur transition hover:scale-[1.02] hover:bg-white/10 hover:ring-indigo-400/50">
              <div class="flex items-center gap-3">
                <span class="text-2xl">📄</span>
                <h4 class="text-lg font-medium">Image / PDF Extract</h4>
              </div>
              <p class="mt-2 text-sm text-slate-300">Upload images or PDFs and extract text or data.</p>
            </a>

            <!-- NEW: Profile Edit card -->
            <a routerLink="/profile/edit"
               class="group rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur transition hover:scale-[1.02] hover:bg-white/10 hover:ring-indigo-400/50">
              <div class="flex items-center gap-3">
                <span class="text-2xl">👤</span>
                <h4 class="text-lg font-medium">Edit Profile</h4>
              </div>
              <p class="mt-2 text-sm text-slate-300">Update your name, headline, links, skills and more.</p>
            </a>
            <!-- NEW: Offers card -->
            <!-- NEW: Offers card -->
<a routerLink="/offres"
   class="group rounded-2xl bg-white/5 p-5 ring-1 ring-white/10 backdrop-blur transition hover:scale-[1.02] hover:bg-white/10 hover:ring-indigo-400/50">
  <div class="flex items-center gap-3">
    <span class="text-2xl">💼</span>
    <h4 class="text-lg font-medium">Offers</h4>
  </div>
  <p class="mt-2 text-sm text-slate-300">Browse all offers saved in the database.</p>
</a>


          </div>
        </section>
      </main>
    </div>
  `
})
export class HomeComponent implements OnInit {
  constructor(public auth: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.auth.tryRestoreSession();
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
