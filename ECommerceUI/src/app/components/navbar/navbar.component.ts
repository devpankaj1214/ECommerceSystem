import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/cart.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="glass-card nav-container">
      <div class="logo" routerLink="/">E-STORE</div>
      
      <div class="nav-links">
        <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a>
        <a *ngIf="authService.isLoggedIn()" routerLink="/orders" routerLinkActive="active">My Orders</a>
        <a *ngIf="authService.isAdmin()" routerLink="/admin" routerLinkActive="active">Admin Dashboard</a>
      </div>

      <div class="actions">
        <a routerLink="/cart" class="cart-btn">
          Cart <span class="badge" *ngIf="cartService.totalItems() > 0">{{ cartService.totalItems() }}</span>
        </a>

        <ng-container *ngIf="authService.isLoggedIn(); else guest">
          <span class="user-name">{{ authService.currentUser()?.name }}</span>
          <button (click)="authService.logout()" class="logout-link">Logout</button>
        </ng-container>

        <ng-template #guest>
          <a routerLink="/login" class="login-btn">Login</a>
        </ng-template>
      </div>
    </nav>
  `,
  styles: [`
    .nav-container {
      margin: 1rem;
      padding: 1rem 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      position: sticky;
      top: 1rem;
      z-index: 1000;
    }
    .logo {
      font-weight: 800;
      font-size: 1.5rem;
      letter-spacing: -1px;
      cursor: pointer;
      background: linear-gradient(135deg, #6366f1, #8b5cf6);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .nav-links a {
      color: var(--text-dim);
      text-decoration: none;
      margin: 0 1rem;
      font-weight: 500;
      transition: color 0.2s;
    }
    .nav-links a:hover, .nav-links a.active {
      color: var(--text-main);
    }
    .actions {
      display: flex;
      align-items: center;
      gap: 1.5rem;
    }
    .cart-btn {
      text-decoration: none;
      color: var(--text-main);
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .user-name {
      color: var(--primary);
      font-weight: 600;
    }
    .logout-link {
      background: none;
      border: none;
      color: #f43f5e;
      cursor: pointer;
      font-weight: 500;
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  cartService = inject(CartService);
}
