import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavbarComponent } from './components/navbar/navbar.component';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, CommonModule],
  template: `
    <app-navbar></app-navbar>
    <main>
      <router-outlet></router-outlet>
    </main>

    <!-- Global Toast Notification -->
    <div class="toast-container" *ngIf="notify.currentNotification() as msg">
      <div class="toast" [class]="msg.type">
        {{ msg.message }}
      </div>
    </div>
  `,
  styles: [`
    main { padding-top: 2rem; min-height: 80vh; }
    .toast-container {
      position: fixed;
      bottom: 2rem;
      right: 2rem;
      z-index: 9999;
      animation: slideIn 0.3s ease-out;
    }
    .toast {
      padding: 1rem 2rem;
      border-radius: 0.75rem;
      background: rgba(15, 23, 42, 0.9);
      backdrop-filter: blur(10px);
      border: 1px solid var(--glass-border);
      color: white;
      font-weight: 600;
      box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    }
    .toast.success { border-left: 4px solid #10b981; }
    .toast.error { border-left: 4px solid #f43f5e; }
    .toast.info { border-left: 4px solid var(--primary); }

    @keyframes slideIn {
      from { transform: translateY(100%); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `]
})
export class AppComponent {
  notify = inject(NotificationService);
}
