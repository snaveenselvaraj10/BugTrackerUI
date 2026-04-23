import { Component } from '@angular/core';
import { ApiService } from '../../services/api';;
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],   // ✅ IMPORTANT
  templateUrl: './login.html'
})
export class LoginComponent {

  email = '';

  constructor(private api: ApiService) {}

  login() {
    this.api.login({ email: this.email }).subscribe((res: any) => {
      localStorage.setItem('token', res.token);
      alert('Login success');
    });
  }
}