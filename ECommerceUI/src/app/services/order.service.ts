import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Order } from '../models/ecommerce.models';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'https://localhost:7208/api/v1/Order';

  constructor(private http: HttpClient) {}

  checkout(shippingAddress: string, paymentMethod: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/checkout`, { shippingAddress, paymentMethod });
  }

  processPayment(orderId: number, paymentDetails: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/process-payment`, { orderId, paymentDetails });
  }

  getOrderHistory(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/history`);
  }

  getAllOrders(): Observable<Order[]> {
    return this.http.get<Order[]>(`${this.apiUrl}/admin/all`);
  }

  updateOrderStatus(id: number, status: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/admin/status/${id}`, status);
  }
}
