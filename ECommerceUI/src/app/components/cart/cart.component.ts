import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { OrderService } from '../../services/order.service';
import { NotificationService } from '../../services/notification.service';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container">
      <h1 class="page-title">Shopping Cart</h1>
      
      <div class="cart-layout" *ngIf="cartService.cartItems().length > 0; else emptyCart">
        <div class="cart-items">
          <div *ngFor="let item of cartService.cartItems()" class="cart-item glass-card">
            <div class="item-info">
              <h3>{{ item.product?.name }}</h3>
              <p class="category">{{ item.product?.categoryName }}</p>
              <p class="quantity">Quantity: {{ item.quantity }}</p>
            </div>
            <div class="item-actions">
              <span class="price">\${{ item.product?.price }}</span>
              <button class="btn-remove" (click)="removeItem(item.productId)">Remove</button>
            </div>
          </div>
        </div>

        <div class="checkout-sidebar glass-card">
          <h2>Summary</h2>
          <div class="summary-row">
            <span>Total Items</span>
            <span>{{ cartService.totalItems() }}</span>
          </div>
          
          <hr>
          
          <div class="form-group">
            <label>Shipping Address</label>
            <input type="text" [(ngModel)]="shippingAddress" placeholder="123 Street, City">
          </div>

          <div class="form-group">
            <label>Payment Method</label>
            <select [(ngModel)]="paymentMethod">
              <option value="Credit Card">Credit Card</option>
              <option value="PayPal">PayPal</option>
              <option value="Stripe">Stripe</option>
            </select>
          </div>

          <button class="btn-primary w-full" (click)="onCheckout()" [disabled]="!shippingAddress || loading">
            {{ loading ? 'Processing...' : 'Place Order' }}
          </button>
        </div>
      </div>

      <ng-template #emptyCart>
        <div class="empty-state glass-card">
          <p>Your cart is empty.</p>
          <a routerLink="/" class="btn-primary">Go Shopping</a>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .page-title { margin-bottom: 2rem; font-size: 2.5rem; }
    .cart-layout { display: grid; grid-template-columns: 1fr 350px; gap: 2rem; }
    .cart-item { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; margin-bottom: 1rem; }
    .btn-remove { background: none; border: none; color: #f43f5e; cursor: pointer; font-weight: 600; }
    .checkout-sidebar { padding: 2rem; height: fit-content; }
    .summary-row { display: flex; justify-content: space-between; margin: 1.5rem 0; font-weight: 500; }
    hr { border: 0; border-top: 1px solid var(--glass-border); margin: 1.5rem 0; }
    .w-full { width: 100%; margin-top: 1rem; }
    .empty-state { text-align: center; padding: 5rem; }
    .empty-state p { margin-bottom: 2rem; font-size: 1.2rem; color: var(--text-dim); }
    select { width: 100%; border-radius: 4px; padding: 0.5rem; background: #0f172a; color: white; border: 1px solid var(--glass-border); }
  `]
})
export class CartComponent {
  cartService = inject(CartService);
  orderService = inject(OrderService);
  notify = inject(NotificationService);
  router = inject(Router);

  shippingAddress = '';
  paymentMethod = 'Credit Card';
  loading = false;

  removeItem(productId: number) {
    this.cartService.removeFromCart(productId).subscribe();
  }

  onCheckout() {
    this.loading = true;
    this.orderService.checkout(this.shippingAddress, this.paymentMethod).subscribe({
      next: (res) => {
        this.notify.show('Order created. Redirecting to payment gateway...', 'success');
        this.cartService.fetchCart();
        // Redirect to payment gateway with orderId and totalAmount
        this.router.navigate(['/payment'], {
          queryParams: {
            orderId: res.orderId,
            amount: res.totalAmount,
            method: this.paymentMethod
          }
        });
      },
      error: () => {
        this.notify.show('Failed to initiate order checkout.', 'error');
        this.loading = false;
      }
    });
  }
}
