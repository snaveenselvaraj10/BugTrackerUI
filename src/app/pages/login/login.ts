import { Component } from '@angular/core';
import { ApiService } from '../../services/api';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html'
})
export class LoginComponent {

  email = '';
  errorMessage = '';
  isLoading = false;

  constructor(private api: ApiService, private router: Router) {}

  login() {
    if (!this.email) {
      this.errorMessage = 'Email is required.';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.api.login({ email: this.email }).subscribe({
      next: (res) => {
        if (!res.token) {
          this.errorMessage = 'Login response did not include a token.';
          return;
        }

        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('token', res.token);
          localStorage.setItem('apikey', res.token);
        }

        this.router.navigate(['/bugs']);
      },
      error: () => {
        this.errorMessage = 'Login failed. Please check your email.';
        this.isLoading = false;
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }
}
