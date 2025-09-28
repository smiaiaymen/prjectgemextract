import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-screen relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-slate-100">
      <div class="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/20 blur-3xl"></div>
      <div class="pointer-events-none absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-fuchsia-500/20 blur-3xl"></div>

      <main class="mx-auto grid min-h-screen max-w-7xl place-items-center px-4">
        <section class="w-full max-w-md">
          <header class="text-center mb-6">
            <div class="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <span aria-hidden="true" class="text-lg">✨</span>
            </div>
            <h1 class="text-3xl font-semibold tracking-tight">Welcome back</h1>
            <p class="mt-1 text-sm text-slate-300">Sign in to continue to <span class="font-medium">GemExtract</span>.</p>
          </header>

          <div class="rounded-2xl bg-white/10 p-6 shadow-2xl backdrop-blur-xl ring-1 ring-white/15">

            <!-- Guard / info message -->
            <div *ngIf="msg" class="mb-4 rounded-lg bg-amber-500/15 p-3 text-amber-200 ring-1 ring-amber-500/30">
              {{ msg }}
            </div>

            <form #f="ngForm" (ngSubmit)="submit(f)" novalidate class="space-y-4">
              <div>
                <label for="email" class="mb-1 block text-sm text-slate-300">Email</label>
                <input id="email" name="email" [(ngModel)]="email" type="email" required autocomplete="email"
                       class="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-400/70"
                       [ngClass]="{ 'ring-2 ring-red-400': f.submitted && f.controls['email'].invalid }" />
                <p *ngIf="f.submitted && f.controls['email']?.invalid" class="mt-1 text-xs text-red-300">
                  Please enter a valid email.
                </p>
              </div>

              <div>
                <label for="password" class="mb-1 block text-sm text-slate-300">Password</label>
                <div class="relative">
                  <input id="password" name="password" [(ngModel)]="password"
                         [type]="show ? 'text' : 'password'" required autocomplete="current-password"
                         class="w-full rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 pr-10 text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-400/70"
                         [ngClass]="{ 'ring-2 ring-red-400': f.submitted && f.controls['password'].invalid }" />
                  <button type="button" (click)="show = !show"
                          class="absolute inset-y-0 right-2 my-auto rounded-md px-2 text-slate-300 hover:text-white focus:outline-none"
                          aria-label="Toggle password visibility">
                    {{ show ? '🙈' : '👁️' }}
                  </button>
                </div>
                <p *ngIf="f.submitted && f.controls['password']?.invalid" class="mt-1 text-xs text-red-300">
                  Password is required.
                </p>
              </div>

              <button [disabled]="loading"
                      class="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 font-medium text-white shadow-lg shadow-indigo-500/20 transition hover:scale-[1.01] hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-70">
                <span *ngIf="!loading">Login</span>
                <span *ngIf="loading" class="inline-flex items-center gap-2">
                  <span class="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></span>
                  Signing in…
                </span>
              </button>
            </form>

            <p class="mt-4 text-center text-sm text-slate-300">
              No account?
              <a routerLink="/register"
                 class="font-medium text-indigo-300 underline decoration-indigo-300/40 underline-offset-4 hover:text-indigo-200">
                Create one
              </a>
            </p>
          </div>
        </section>
      </main>
    </div>
  `
})
export class LoginComponent implements OnInit {
  email = '';
  password = '';
  show = false;
  loading = false;

  // guard/redirect bits
  msg = '';
  private redirectUrl = '/home';

  constructor(
    private auth: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // Read message & redirect from the guard
    this.msg = this.route.snapshot.queryParamMap.get('msg') || '';
    this.redirectUrl = this.route.snapshot.queryParamMap.get('redirect') || '/home';
  }

  submit(f: NgForm) {
    if (f.invalid) return;
    this.loading = true;

    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: () => {
        // Optionally refresh user profile, then go to intended page
        this.auth.fetchMe().subscribe({
          next: () => { this.loading = false; this.router.navigateByUrl(this.redirectUrl); },
          error: () => { this.loading = false; this.router.navigateByUrl(this.redirectUrl); }
        });
      },
      error: e => {
        this.loading = false;
        alert(e?.error?.message || 'Login failed');
      }
    });
  }
}
