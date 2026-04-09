import { Injectable, signal, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CartItem, Product } from '../models/ecommerce.models';
import { AuthService } from './auth.service';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'https://localhost:7208/api/v1/Cart';
  
  // State using Signals
  cartItems = signal<CartItem[]>([]);
  
  totalItems = computed(() => this.cartItems().reduce((acc, item) => acc + item.quantity, 0));
  
  // Note: API doesn't return full product in cart list easily, 
  // we'll handle this in the UI or fetch product details if needed.
  // For now, assume we have basic info.
  
  constructor(private http: HttpClient, private authService: AuthService) {
    // Sync cart when user logs in
    effect(() => {
      if (this.authService.isLoggedIn()) {
        this.fetchCart();
      } else {
        this.cartItems.set([]);
      }
    }, { allowSignalWrites: true });
  }

  fetchCart() {
    this.http.get<CartItem[]>(this.apiUrl).subscribe(items => {
      this.cartItems.set(items);
    });
  }

  addToCart(productId: number, quantity: number = 1) {
    return this.http.post(`${this.apiUrl}`, { productId, quantity }).pipe(
      tap(() => this.fetchCart())
    );
  }

  removeFromCart(productId: number) {
    return this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => this.fetchCart())
    );
  }
}
