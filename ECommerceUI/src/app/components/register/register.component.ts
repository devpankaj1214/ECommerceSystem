import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-container">
      <div class="glass-card auth-card">
        <h2>Create Account</h2>
        <p class="subtitle">Join our community and start shopping</p>

        <form (ngSubmit)="onRegister()">
          <div class="form-group">
            <label>Full Name</label>
            <input type="text" [(ngModel)]="registerDto.name" name="name" required placeholder="John Doe">
          </div>

          <div class="form-group">
            <label>Email Address</label>
            <input type="email" [(ngModel)]="registerDto.email" name="email" required placeholder="john@example.com">
          </div>
          
          <div class="form-group">
            <label>Password</label>
            <input type="password" [(ngModel)]="registerDto.password" name="password" required placeholder="••••••••">
          </div>

          <div *ngIf="error" class="error-msg">{{ error }}</div>

          <button type="submit" class="btn-primary w-full" [disabled]="loading">
            {{ loading ? 'Creating Account...' : 'Register' }}
          </button>
        </form>

        <div class="footer">
          Already have an account? <a routerLink="/login">Login</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display: flex; justify-content: center; align-items: center; min-height: 80vh; }
    .auth-card { width: 100%; max-width: 450px; padding: 3rem; text-align: center; }
    h2 { font-size: 2rem; margin-bottom: 0.5rem; }
    .subtitle { color: var(--text-dim); margin-bottom: 2rem; }
    .w-full { width: 100%; margin-top: 1rem; }
    .error-msg { color: #f43f5e; margin-bottom: 1rem; font-size: 0.875rem; }
    .footer { margin-top: 2rem; font-size: 0.875rem; color: var(--text-dim); }
    .footer a { color: var(--primary); text-decoration: none; font-weight: 600; }
  `]
})
export class RegisterComponent {
  authService = inject(AuthService);
  router = inject(Router);

  registerDto = { name: '', email: '', password: '' };
  error = '';
  loading = false;

  onRegister() {
    this.loading = true;
    this.error = '';
    
    this.authService.register(this.registerDto).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        this.error = 'Registration failed. Try another email.';
        this.loading = false;
      }
    });
  }
}
