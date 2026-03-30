export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number; // Sotib olingan narxi
  model: string;
  color: string;
  size: string;
  stock: number;
  createdAt: number;
}

export interface Sale {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  totalPrice: number;
  profit: number;
  date: number;
}

export interface AppState {
  products: Product[];
  sales: Sale[];
}
