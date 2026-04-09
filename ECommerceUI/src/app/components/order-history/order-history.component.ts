import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../services/order.service';
import { Order } from '../../models/ecommerce.models';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="container">
      <h1 class="page-title">My Order History</h1>

      <div *ngIf="orders().length > 0; else noOrders" class="orders-list">
        <div *ngFor="let order of orders()" class="order-card glass-card">
          <div class="order-header">
            <div>
              <span class="order-id">Order #{{ order.id }}</span>
              <span class="order-date">{{ order.orderDate | date:'longDate' }}</span>
            </div>
            <span class="order-status" [attr.data-status]="order.status">{{ order.status }}</span>
          </div>
          
          <div class="order-details">
            <div class="order-info">
              <p><strong>Shipping to:</strong> {{ order.shippingAddress }}</p>
              <p><strong>Payment:</strong> {{ order.paymentMethod }}</p>
            </div>
            <div class="order-total">
              <span class="label">Total Amount</span>
              <span class="amount">\${{ order.totalAmount }}</span>
            </div>
          </div>
        </div>
      </div>

      <ng-template #noOrders>
        <div class="empty-state glass-card">
          <p>You haven't placed any orders yet.</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page-title { margin-bottom: 2rem; font-size: 2.5rem; }
    .orders-list { display: flex; flex-direction: column; gap: 1.5rem; }
    .order-card { padding: 1.5rem; }
    .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; border-bottom: 1px solid var(--glass-border); padding-bottom: 1rem; }
    .order-id { display: block; font-weight: 700; font-size: 1.2rem; color: var(--primary); }
    .order-date { display: block; color: var(--text-dim); font-size: 0.9rem; margin-top: 0.2rem; }
    .order-status { padding: 0.3rem 0.8rem; border-radius: 4px; font-weight: 600; font-size: 0.8rem; text-transform: uppercase; }
    .order-status[data-status="Shipped"] { background: rgba(16, 185, 129, 0.2); color: #10b981; }
    .order-status[data-status="Pending"] { background: rgba(245, 158, 11, 0.2); color: #f59e0b; }
    
    .order-details { display: flex; justify-content: space-between; align-items: flex-end; }
    .order-info p { margin-bottom: 0.5rem; color: var(--text-dim); }
    .order-total { text-align: right; }
    .order-total .label { display: block; font-size: 0.8rem; color: var(--text-dim); margin-bottom: 0.2rem; }
    .order-total .amount { font-size: 1.5rem; font-weight: 800; color: var(--text-main); }
    
    .empty-state { text-align: center; padding: 4rem; color: var(--text-dim); }
  `]
})
export class OrderHistoryComponent implements OnInit {
  orderService = inject(OrderService);
  orders = signal<Order[]>([]);

  ngOnInit() {
    this.orderService.getOrderHistory().subscribe(data => {
      this.orders.set(data);
    });
  }
}
