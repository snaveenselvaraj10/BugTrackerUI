import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { BugListComponent } from './pages/bug-list/bug-list';
import { BugForm } from './pages/bug-form/bug-form';
import { authGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'bugs', component: BugListComponent, canActivate: [authGuard] },
  { path: 'bugs/new', component: BugForm, canActivate: [authGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
