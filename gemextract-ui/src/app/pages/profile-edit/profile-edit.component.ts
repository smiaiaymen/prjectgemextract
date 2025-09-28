import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { Router, RouterLink } from '@angular/router'; // ⬅️ NEW
import { Profile, WorkMode } from '../../core/profile.models';
import { ProfileService } from '../../core/profile.service';

@Component({
  standalone: true,
  selector: 'app-profile-edit',
  imports: [CommonModule, DatePipe, ReactiveFormsModule, RouterLink],
  template: `
    <div class="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div class="max-w-3xl mx-auto">
        <h1 class="text-2xl font-semibold mb-6">Edit Profile</h1>

        <form class="grid grid-cols-1 md:grid-cols-2 gap-4" [formGroup]="form" (ngSubmit)="save()">
          <div>
            <label class="block text-sm mb-1">First name</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="firstName" />
          </div>
          <div>
            <label class="block text-sm mb-1">Last name</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="lastName" />
          </div>

          <div class="md:col-span-2">
            <label class="block text-sm mb-1">Headline</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="headline" />
          </div>

          <div class="md:col-span-2">
            <label class="block text-sm mb-1">Bio</label>
            <textarea rows="4" class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="bio"></textarea>
          </div>

          <div>
            <label class="block text-sm mb-1">Location</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="location" />
          </div>

          <div>
            <label class="block text-sm mb-1">Work mode</label>
            <select class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="workMode">
              <option [ngValue]="null">—</option>
              <option *ngFor="let m of modes" [ngValue]="m">{{ m }}</option>
            </select>
          </div>

          <div>
            <label class="block text-sm mb-1">Experience (years)</label>
            <input type="number" class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="experienceYears" />
          </div>

          <div>
            <label class="block text-sm mb-1">Skills (CSV)</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="skillsCsv" />
          </div>

          <div>
            <label class="block text-sm mb-1">Domains (CSV)</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="domainsCsv" />
          </div>

          <div>
            <label class="block text-sm mb-1">LinkedIn</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="linkedin" />
          </div>

          <div>
            <label class="block text-sm mb-1">GitHub</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="github" />
          </div>

          <div class="md:col-span-2">
            <label class="block text-sm mb-1">Portfolio</label>
            <input class="w-full rounded-xl bg-slate-900/60 border border-slate-700 p-3" formControlName="portfolio" />
          </div>

          <div class="md:col-span-2 flex items-center gap-3 mt-2">
            <button type="submit" class="rounded-xl bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5">Save</button>
            <button type="button" class="rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 px-5 py-2.5" (click)="complete()">Mark Complete</button>
            <button type="button" class="rounded-xl bg-slate-700 hover:bg-slate-600 px-5 py-2.5" (click)="skip()">Skip</button>
          </div>
        </form>

        <div class="mt-6 text-sm text-slate-400" *ngIf="profile">
          Last updated: {{ profile.updatedAt | date:'short' }}
        </div>
      </div>
    </div>
  `
})
export class ProfileEditComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ProfileService);
  private router = inject(Router); // ⬅️ NEW

  modes: WorkMode[] = ['OnSite', 'Remote', 'Hybrid'];

  form = this.fb.nonNullable.group({
    firstName: [''],
    lastName: [''],
    headline: [''],
    bio: [''],
    location: [''],
    workMode: [null as WorkMode | null],
    experienceYears: [null as number | null],
    skillsCsv: [''],
    domainsCsv: [''],
    linkedin: [''],
    github: [''],
    portfolio: [''],
  });

  profile: Profile | null = null;

  ngOnInit(): void {
    this.api.me().subscribe(p => {
      this.profile = p;
      this.fillFormFromProfile(p);
    });
  }

  private fillFormFromProfile(p: Profile): void {
    this.form.patchValue({
      firstName: p.firstName ?? '',
      lastName: p.lastName ?? '',
      headline: p.headline ?? '',
      bio: p.bio ?? '',
      location: p.location ?? '',
      workMode: (p.workMode ?? null) as WorkMode | null,
      experienceYears: p.experienceYears ?? null,
      skillsCsv: p.skillsCsv ?? '',
      domainsCsv: p.domainsCsv ?? '',
      linkedin: p.linkedin ?? '',
      github: p.github ?? '',
      portfolio: p.portfolio ?? '',
    });
  }

  save(): void {
    if (this.form.invalid) return;
    this.api.updateMe(this.form.value).subscribe(p => {
      this.profile = p;
      this.fillFormFromProfile(p);
      // alert('Saved ✔');   // optional
      this.router.navigateByUrl('/'); // ⬅️ NEW (go home)
    });
  }

  complete(): void {
    this.api.complete().subscribe(p => {
      this.profile = p;
      // alert('Profile marked as completed ✔'); // optional
      this.router.navigateByUrl('/'); // ⬅️ NEW
    });
  }

  skip(): void {
    this.api.skip().subscribe(p => {
      this.profile = p;
      // alert('Marked as skipped.'); // optional
      this.router.navigateByUrl('/'); // ⬅️ NEW
    });
  }
}
