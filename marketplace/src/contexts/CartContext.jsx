import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (publication, quantity = 1) => {
    setCartItems((prev) => {
      const existing = prev.find(item => item.publicationId === publication.publicationId);
      if (existing) {
        return prev.map(item =>
          item.publicationId === publication.publicationId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...publication, quantity }];
    });
  };

  const removeFromCart = (publicationId) => {
    setCartItems((prev) => prev.filter(item => item.publicationId !== publicationId));
  };

  const updateQuantity = (publicationId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(publicationId);
      return;
    }
    setCartItems((prev) =>
      prev.map(item =>
        item.publicationId === publicationId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const getTotalPrice = () => {
    return cartItems.reduce((total, item) => {
      const price = item.price * (1 - item.discount / 100);
      return total + price * item.quantity;
    }, 0);
  };

  const getTotalItems = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getTotalItems
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
