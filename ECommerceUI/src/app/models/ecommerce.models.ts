export interface User {
    id: number;
    name: string;
    email: string;
    role: string;
}

export interface RegisterDto {
    name: string;
    email: string;
    password: string;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface AuthResponse {
    token: string;
    name: string;
    role: string;
}

export interface Category {
    id: number;
    name: string;
    description: string;
}

export interface Product {
    id: number;
    name: string;
    description: string;
    price: number;
    stock: number;
    categoryName: string;
    categoryId?: number;
}

export interface CartItem {
    id?: number;
    productId: number;
    product?: Product;
    quantity: number;
    userId?: number;
}

export interface Order {
    id: number;
    userId: number;
    orderDate: string;
    totalAmount: number;
    status: string;
    shippingAddress: string;
    paymentMethod: string;
    items: OrderItem[];
}

export interface OrderItem {
    id: number;
    orderId: number;
    productId: number;
    productName: string;
    quantity: number;
    unitPrice: number;
}
