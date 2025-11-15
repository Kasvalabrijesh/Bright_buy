import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '@/data/products';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

interface CartItem extends Product {
  quantity: number;
  serverItemId?: number;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const items = await api.getCartItems();
        const mapped: CartItem[] = items.map((it: any) => ({
          id: String(it.product_id),
          name: it.product_name,
          price: it.product_price,
          image: it.image_url || '',
          category: '',
          description: '',
          rating: 0,
          reviews: 0,
          inStock: true,
          quantity: it.quantity,
          serverItemId: it.id,
        }));
        setCart(mapped);
      } catch {}
    };
    load();
  }, [user]);

  useEffect(() => {
    localStorage.setItem('brightbuy_cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = async (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        const nextQty = existing.quantity + 1;
        if (existing.serverItemId) {
          api.updateCartItem(existing.serverItemId, nextQty).catch(() => {});
        }
        return prev.map(item =>
          item.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      api.addCartItem(Number(product.id), 1)
        .then((res: any) => {
          setCart(c => c.map(ci => (ci.id === product.id && !ci.serverItemId ? { ...ci, serverItemId: res.id } : ci)));
        })
        .catch(() => {});
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    const item = cart.find(i => i.id === productId);
    if (item?.serverItemId) {
      api.deleteCartItem(item.serverItemId).catch(() => {});
    }
    setCart(prev => prev.filter(ci => ci.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    const item = cart.find(i => i.id === productId);
    if (item?.serverItemId) {
      api.updateCartItem(item.serverItemId, quantity).catch(() => {});
    }
    setCart(prev => prev.map(ci => (ci.id === productId ? { ...ci, quantity } : ci)));
  };

  const clearCart = () => {
    cart.forEach(i => {
      if (i.serverItemId) api.deleteCartItem(i.serverItemId).catch(() => {});
    });
    setCart([]);
  };

  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartTotal,
        cartCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};
