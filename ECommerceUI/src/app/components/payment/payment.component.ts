import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderService } from '../../services/order.service';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-payment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <div class="payment-wrapper">
        <div class="glass-card payment-card">
          <div class="payment-header">
            <h2>Mock Payment Gateway</h2>
            <p class="method-badge">{{ paymentMethod }}</p>
          </div>
          
          <div class="order-summary">
            <p>Order ID: <strong>#{{ orderId }}</strong></p>
            <p>Total Amount: <strong>\${{ totalAmount }}</strong></p>
          </div>

          <div class="form-group">
            <label>Payment Token / Card Details</label>
            <input type="text" [(ngModel)]="paymentDetails" placeholder="e.g. tok_visa">
            <small class="help-text">Type "fail" or "decline" to test payment failure.</small>
          </div>

          <button class="btn-primary w-full" (click)="payNow()" [disabled]="loading || !paymentDetails">
            {{ loading ? 'Processing Payment...' : 'Pay $' + totalAmount }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .payment-wrapper { display: flex; justify-content: center; padding: 4rem 0; }
    .payment-card { width: 100%; max-width: 450px; padding: 2rem; }
    .payment-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 2rem; border-bottom: 1px solid var(--glass-border); padding-bottom: 1rem; }
    .payment-header h2 { font-size: 1.5rem; margin: 0; }
    .method-badge { background: rgba(56, 189, 248, 0.2); color: #38bdf8; padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.875rem; font-weight: 600; }
    .order-summary { background: rgba(15, 23, 42, 0.5); padding: 1rem; border-radius: 8px; margin-bottom: 1.5rem; }
    .order-summary p { display: flex; justify-content: space-between; margin: 0.5rem 0; }
    .help-text { display: block; margin-top: 0.5rem; font-size: 0.8rem; color: #94a3b8; }
    .w-full { width: 100%; margin-top: 1rem; }
  `]
})
export class PaymentComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  orderService = inject(OrderService);
  notify = inject(NotificationService);

  orderId: number = 0;
  totalAmount: number = 0;
  paymentMethod: string = '';
  paymentDetails: string = 'tok_visa'; // default success token
  loading = false;

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      this.orderId = parseInt(params['orderId']);
      this.totalAmount = parseFloat(params['amount']);
      this.paymentMethod = params['method'] || 'Credit Card';

      if (!this.orderId) {
        this.notify.show('Invalid payment session.', 'error');
        this.router.navigate(['/']);
      }
    });
  }

  payNow() {
    this.loading = true;
    this.orderService.processPayment(this.orderId, this.paymentDetails).subscribe({
      next: (res) => {
        this.notify.show('Payment successful! Order confirmed.', 'success');
        this.router.navigate(['/orders']);
      },
      error: (err) => {
        this.notify.show(err.error || 'Payment failed. Please try again.', 'error');
        this.loading = false;
      }
    });
  }
}
