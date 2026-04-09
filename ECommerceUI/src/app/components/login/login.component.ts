import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="glass-card auth-card">
        <h2>Welcome Back</h2>
        <p class="subtitle">Enter your credentials to access your account</p>

        <form (ngSubmit)="onLogin()">
          <div class="form-group">
            <label>Email Address</label>
            <input type="email" [(ngModel)]="loginDto.email" name="email" required placeholder="john@example.com">
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="loginDto.password" name="password" required placeholder="••••••••">
          </div>

          <div *ngIf="error" class="error-msg">{{ error }}</div>

          <button type="submit" class="btn-primary w-full" [disabled]="loading">
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <div class="footer">
          Don't have an account? <a routerLink="/register">Register</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 80vh;
    }
    .auth-card {
      width: 100%;
      max-width: 450px;
      padding: 3rem;
      text-align: center;
    }
    h2 { font-size: 2rem; margin-bottom: 0.5rem; }
    .subtitle { color: var(--text-dim); margin-bottom: 2rem; }
    .w-full { width: 100%; margin-top: 1rem; }
    .error-msg { color: #f43f5e; margin-bottom: 1rem; font-size: 0.875rem; }
    .footer { margin-top: 2rem; font-size: 0.875rem; color: var(--text-dim); }
    .footer a { color: var(--primary); text-decoration: none; font-weight: 600; }
  `]
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);

  loginDto = { email: '', password: '' };
  error = '';
  loading = false;

  onLogin() {
    this.loading = true;
    this.error = '';
    
    this.authService.login(this.loginDto).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.error = 'Invalid email or password';
        this.loading = false;
      }
    });
  }
}
