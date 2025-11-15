export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  rating: number;
  reviews: number;
  inStock: boolean;
  isVisible?: boolean;
}

export const CATEGORIES = [
  'All',
  'Electronics',
  'Fashion',
  'Home & Kitchen',
  'Books',
  'Sports',
  'Toys',
];

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'Wireless Bluetooth Headphones',
    price: 79.99,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    category: 'Electronics',
    description: 'Premium wireless headphones with noise cancellation',
    rating: 4.5,
    reviews: 1234,
    inStock: true,
  },
  {
    id: '2',
    name: 'Smart Watch Series 5',
    price: 299.99,
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400',
    category: 'Electronics',
    description: 'Track your fitness and stay connected',
    rating: 4.8,
    reviews: 2567,
    inStock: true,
  },
  {
    id: '3',
    name: 'Classic Leather Jacket',
    price: 149.99,
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400',
    category: 'Fashion',
    description: 'Genuine leather jacket with modern fit',
    rating: 4.6,
    reviews: 856,
    inStock: true,
  },
  {
    id: '4',
    name: 'Running Shoes Pro',
    price: 119.99,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    category: 'Sports',
    description: 'Lightweight running shoes for maximum performance',
    rating: 4.7,
    reviews: 1678,
    inStock: true,
  },
  {
    id: '5',
    name: 'Coffee Maker Deluxe',
    price: 89.99,
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400',
    category: 'Home & Kitchen',
    description: 'Brew perfect coffee every morning',
    rating: 4.4,
    reviews: 945,
    inStock: true,
  },
  {
    id: '6',
    name: 'Bestselling Novel Collection',
    price: 24.99,
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400',
    category: 'Books',
    description: 'Collection of award-winning novels',
    rating: 4.9,
    reviews: 3421,
    inStock: true,
  },
  {
    id: '7',
    name: '4K Smart TV 55"',
    price: 599.99,
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400',
    category: 'Electronics',
    description: 'Ultra HD smart television with streaming apps',
    rating: 4.7,
    reviews: 2134,
    inStock: true,
  },
  {
    id: '8',
    name: 'Designer Backpack',
    price: 69.99,
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    category: 'Fashion',
    description: 'Stylish and durable everyday backpack',
    rating: 4.5,
    reviews: 789,
    inStock: true,
  },
];
