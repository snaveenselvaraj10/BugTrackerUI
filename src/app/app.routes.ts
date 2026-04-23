import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { BugList } from './pages/bug-list/bug-list';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'bugs', component: BugList },
  { path: '', redirectTo: 'login', pathMatch: 'full' }
];