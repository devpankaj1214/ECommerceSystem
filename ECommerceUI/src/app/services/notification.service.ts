import { Injectable, signal } from '@angular/core';

export interface Notification {
  message: string;
  type: 'success' | 'error' | 'info';
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  currentNotification = signal<Notification | null>(null);

  show(message: string, type: 'success' | 'error' | 'info' = 'success') {
    this.currentNotification.set({ message, type });
    
    // Auto-hide after 3 seconds
    setTimeout(() => {
      this.currentNotification.set(null);
    }, 3000);
  }
}
