import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { ProductService } from '../../services/product.service';
import { OrderService } from '../../services/order.service';
import { NotificationService } from '../../services/notification.service';
import { Product, Order } from '../../models/ecommerce.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <h1 class="page-title">Admin Management</h1>

      <div class="dashboard-grid">
        <!-- Manage Product Form -->
        <section class="glass-card product-form-section">
          <h2>{{ editingId ? 'Update Product' : 'Add New Product' }}</h2>
          <form (ngSubmit)="saveProduct()">
            <div class="form-row">
              <div class="form-group flex-1">
                <label>Product Name</label>
                <input type="text" [(ngModel)]="currentProduct.name" name="name" required placeholder="e.g. Gaming Mouse">
              </div>
              <div class="form-group">
                <label>Category ID</label>
                <input type="number" [(ngModel)]="currentProduct.categoryId" name="categoryId" required>
              </div>
            </div>

            <div class="form-group">
              <label>Description</label>
              <input type="text" [(ngModel)]="currentProduct.description" name="description" required placeholder="Enter product details...">
            </div>

            <div class="form-row">
              <div class="form-group flex-1">
                <label>Price ($)</label>
                <input type="number" [(ngModel)]="currentProduct.price" name="price" required>
              </div>
              <div class="form-group flex-1">
                <label>Initial Stock</label>
                <input type="number" [(ngModel)]="currentProduct.stock" name="stock" required>
              </div>
            </div>

            <div class="form-actions">
              <button type="button" class="btn-secondary" *ngIf="editingId" (click)="resetForm()">Cancel</button>
              <button type="submit" class="btn-primary" [disabled]="loading">
                {{ loading ? 'Saving...' : (editingId ? 'Update Product' : 'Create Product') }}
              </button>
            </div>
          </form>
        </section>

        <!-- Platform Users -->
        <section class="glass-card">
          <h2>Platform Users</h2>
          <table class="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let user of users()">
                <td>{{ user.name }}</td>
                <td>{{ user.email }}</td>
                <td><span class="role-badge" [class.admin]="user.role === 'Admin'">{{ user.role }}</span></td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- Product Inventory List -->
        <section class="glass-card full-width">
          <h2>Product Inventory</h2>
          <table class="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Stock</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let prod of products()">
                <td>{{ prod.name }}</td>
                <td>{{ prod.categoryName }}</td>
                <td>{{ prod.stock }}</td>
                <td>\${{ prod.price }}</td>
                <td>
                  <button class="text-btn primary" (click)="editProduct(prod)">Edit</button>
                  <button class="text-btn danger" (click)="deleteProduct(prod.id)">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <!-- All Orders List -->
        <section class="glass-card full-width">
          <h2>Platform Orders</h2>
          <table class="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Total</th>
                <th>Stats/Actions</th>
                <th>Shipping</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let order of orders()">
                <td>#{{ order.id }}</td>
                <td>{{ order.orderDate | date:'short' }}</td>
                <td>\${{ order.totalAmount }}</td>
                <td>
                  <select [ngModel]="order.status" (ngModelChange)="updateStatus(order.id, $event)" class="status-select">
                    <option value="Pending">Pending</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </td>
                <td class="small-text">{{ order.shippingAddress }}</td>
              </tr>
            </tbody>
          </table>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .page-title { margin-bottom: 2rem; font-size: 2.5rem; text-align: center; }
    .dashboard-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; grid-auto-flow: dense; }
    .full-width { grid-column: span 2; }
    .product-form-section { padding: 2rem; }
    .form-row { display: flex; gap: 1rem; }
    .flex-1 { flex: 1; }
    .form-actions { display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1rem; }
    .btn-secondary { background: #334155; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 0.5rem; cursor: pointer; }
    .admin-table { width: 100%; border-collapse: collapse; margin-top: 1rem; }
    .admin-table th { text-align: left; padding: 1rem; color: var(--text-dim); border-bottom: 1px solid var(--glass-border); }
    .admin-table td { padding: 1rem; border-bottom: 1px solid var(--glass-border); vertical-align: middle; }
    .role-badge { background: #334155; padding: 0.2rem 0.6rem; border-radius: 4px; font-size: 0.75rem; text-transform: uppercase; }
    .role-badge.admin { background: var(--primary); }
    .status-select { background: #0f172a; border: 1px solid var(--glass-border); color: #10b981; padding: 0.2rem; border-radius: 4px; font-weight: 600; }
    .small-text { font-size: 0.8rem; color: var(--text-dim); }
    .text-btn { background: none; border: none; cursor: pointer; font-weight: 600; padding: 0 0.5rem; }
    .primary { color: var(--primary); }
    .danger { color: #f43f5e; }
  `]
})
export class AdminDashboardComponent implements OnInit {
  adminService = inject(AdminService);
  productService = inject(ProductService);
  orderService = inject(OrderService);
  notify = inject(NotificationService);

  users = signal<any[]>([]);
  products = signal<Product[]>([]);
  orders = signal<Order[]>([]);

  currentProduct: any = { name: '', description: '', price: 0, stock: 0, categoryId: 1 };
  editingId: number | null = null;
  loading = false;

  ngOnInit() { this.loadData(); }

  loadData() {
    this.adminService.getUsers().subscribe(u => this.users.set(u));
    this.productService.getProducts().subscribe(p => this.products.set(p));
    this.orderService.getAllOrders().subscribe(o => this.orders.set(o));
  }

  saveProduct() {
    this.loading = true;
    const obs: any = this.editingId 
      ? this.productService.updateProduct(this.editingId, this.currentProduct) 
      : this.productService.createProduct(this.currentProduct);
    
    obs.subscribe({
      next: () => {
        this.notify.show(this.editingId ? 'Product Updated' : 'Product Created');
        this.resetForm();
        this.loadData();
        this.loading = false;
      },
      error: () => {
        this.notify.show('Failed to save product', 'error');
        this.loading = false;
      }
    });
  }

  editProduct(product: Product) {
    this.editingId = product.id;
    this.currentProduct = { ...product };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  resetForm() { this.editingId = null; this.currentProduct = { name: '', description: '', price: 0, stock: 0, categoryId: 1 }; }

  deleteProduct(id: number) {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe({
        next: () => {
          this.notify.show('Product Deleted');
          this.loadData();
        },
        error: () => this.notify.show('Delete failed', 'error')
      });
    }
  }

  updateStatus(id: number, status: string) {
    const statusMap: any = { 'Pending': 0, 'Shipped': 1, 'Delivered': 2, 'Cancelled': 3 };
    this.orderService.updateOrderStatus(id, statusMap[status]).subscribe({
      next: () => {
        this.notify.show(`Order #${id} marked as ${status}`);
        this.loadData();
      },
      error: () => this.notify.show('Status update failed', 'error')
    });
  }
}
