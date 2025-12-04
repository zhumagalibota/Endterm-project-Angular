import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent {
  email = '';
  password = '';
  confirmPassword = '';
  loading = false;
  error = '';

  private authService = inject(AuthService);
  private router = inject(Router);

  async signup() {
    if (!this.email || !this.password) {
      this.error = 'please enter email and password';
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error = 'passwords do not match';
      return;
    }

    if (this.password.length < 6) {
      this.error = 'password must be at least 6 characters';
      return;
    }

    this.loading = true;
    this.error = '';

    try {
      await this.authService.signup(this.email, this.password);
      this.loading = false;
      this.router.navigate(['/profile']);
    } catch (err: any) {
      this.loading = false;
      this.error = err.message || 'Signup failed. Please try again.';
    }
  }
}