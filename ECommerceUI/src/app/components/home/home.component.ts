import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { NotificationService } from '../../services/notification.service';
import { Router } from '@angular/router';
import { Product } from '../../models/ecommerce.models';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="container">
      <header class="hero-section">
        <h1>Premium Collection</h1>
        <p>Discover high-quality electronics and lifestyle gear.</p>
        
        <div class="filters-container glass-card">
          <div class="search-input">
            <input type="text" [(ngModel)]="searchQuery" (input)="onSearch()" placeholder="Search products...">
          </div>
          <div class="filter-controls">
            <select [(ngModel)]="selectedCategoryId" (change)="onSearch()">
              <option [value]="undefined">All Categories</option>
              <option [value]="1">Electronics</option>
              <option [value]="2">Clothing</option>
            </select>
            <input type="number" [(ngModel)]="minPrice" (input)="onSearch()" placeholder="Min Price ($)">
          </div>
        </div>
      </header>

      <div class="product-grid">
        <div *ngFor="let product of products()" class="product-card glass-card">
          <div class="product-image">
            <div class="placeholder-img"></div>
          </div>
          <div class="product-info">
            <span class="category">{{ product.categoryName }}</span>
            <h3>{{ product.name }}</h3>
            <p class="desc">{{ product.description }}</p>
            <div class="product-footer">
              <span class="price">\${{ product.price }}</span>
              <button class="btn-primary" (click)="addToCart(product)">Add to Cart</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .hero-section {
      text-align: center;
      margin-bottom: 4rem;
    }
    .hero-section h1 {
      font-size: 3.5rem;
      margin-bottom: 1rem;
      background: linear-gradient(135deg, #fff, #94a3b8);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    .filters-container {
      max-width: 800px;
      margin: 2rem auto 0;
      padding: 1rem;
      display: flex;
      gap: 1rem;
      align-items: center;
    }
    .search-input { flex: 2; }
    .filter-controls { flex: 1; display: flex; gap: 0.5rem; }
    
    select, .filter-controls input {
      background: rgba(15, 23, 42, 0.5);
      border: 1px solid var(--glass-border);
      color: white;
      padding: 0.5rem;
      border-radius: 0.5rem;
      outline: none;
      width: 100%;
    }

    .product-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
    }
    .product-card {
      overflow: hidden;
      transition: transform 0.3s;
    }
    .product-card:hover {
      transform: translateY(-10px);
    }
    .product-image {
      height: 200px;
      background: #1e293b;
    }
    .placeholder-img {
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #334155, #1e293b);
    }
    .product-info {
      padding: 1.5rem;
    }
    .category {
      color: var(--primary);
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .product-info h3 {
      margin: 0.5rem 0;
      font-size: 1.25rem;
    }
    .desc {
      color: var(--text-dim);
      font-size: 0.875rem;
      margin-bottom: 1.5rem;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .price {
      font-size: 1.5rem;
      font-weight: 800;
    }
  `]
})
export class HomeComponent implements OnInit {
  productService = inject(ProductService);
  cartService = inject(CartService);
  authService = inject(AuthService);
  notify = inject(NotificationService);
  router = inject(Router);
  
  products = signal<Product[]>([]);
  searchQuery = '';
  selectedCategoryId?: number;
  minPrice?: number;

  ngOnInit() {
    this.loadProducts();
  }

  loadProducts() {
    this.productService.getProducts().subscribe(data => {
      this.products.set(data);
    });
  }

  onSearch() {
    this.productService.searchProducts(this.searchQuery, this.selectedCategoryId, this.minPrice).subscribe(data => {
      this.products.set(data);
    });
  }

  addToCart(product: Product) {
    if (!this.authService.isLoggedIn()) {
      this.notify.show('Please login first to add items to your cart.', 'info');
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.addToCart(product.id).subscribe({
      next: () => this.notify.show(`${product.name} added to cart!`),
      error: (err) => {
        console.error('Cart Error:', err);
        this.notify.show('Failed to add item to cart.', 'error');
      }
    });
  }
}
