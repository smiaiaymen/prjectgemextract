import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login.component';
import { RegisterComponent } from './pages/register/register.component';
import { HomeComponent } from './pages/home/home.component';
import { GeminiTextComponent } from './pages/gemini-text/gemini-text.component';
import { GeminiFileComponent } from './pages/gemini-file/gemini-file.component';
import { authGuard } from './core/auth.guard';
import { OffresListComponent } from './pages/offres/offres-list.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // 🔐 Protected
  { path: 'home', component: HomeComponent, canActivate: [authGuard] },
  { path: 'gemini/text', component: GeminiTextComponent, canActivate: [authGuard] },
  { path: 'gemini/file', component: GeminiFileComponent, canActivate: [authGuard] },
  { path: 'offres', component: OffresListComponent, canActivate: [authGuard] },

  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: '**', redirectTo: 'home' }
];
