import { Product } from './types';

export const PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Nike Futbol Koptogi',
    category: 'Futbol',
    price: 45,
    cost: 25,
    model: 'Flight',
    color: 'Oq/Qizil',
    size: '5',
    stock: 12,
    createdAt: Date.now()
  },
  {
    id: '2',
    name: 'Adidas Futbol Butsasi',
    category: 'Poyabzal',
    price: 120,
    cost: 75,
    model: 'Predator',
    color: 'Qora',
    size: '42',
    stock: 8,
    createdAt: Date.now()
  },
  {
    id: '3',
    name: 'Spalding Basketbol Koptogi',
    category: 'Basketbol',
    price: 35,
    cost: 18,
    model: 'TF-1000',
    color: 'Jigarrang',
    size: '7',
    stock: 15,
    createdAt: Date.now()
  }
];
