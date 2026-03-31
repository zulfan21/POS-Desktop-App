import React, { createContext, useContext, useState, useCallback } from 'react';
import type { User, Product, Variant, Transaction, TransactionItem, CartItem, Settings } from '@/types';

interface DataContextType {
  // Data
  users: User[];
  products: Product[];
  variants: Variant[];
  transactions: Transaction[];
  transactionItems: TransactionItem[];
  settings: Settings | null;
  
  // Loading state
  isDataLoaded: boolean;
  
  // Cart
  cart: CartItem[];
  addToCart: (product: Product, variant: Variant, quantity: number) => void;
  removeFromCart: (variantId: number) => void;
  updateCartQuantity: (variantId: number, quantity: number) => void;
  clearCart: () => void;
  getCartTotal: () => number;
  getCartItemCount: () => number;
  
  // Data operations
  loadAllData: () => Promise<void>;
  refreshData: () => Promise<void>;
  addProduct: (product: Product, variants: Variant[]) => void;
  updateProduct: (product: Product, variants: Variant[]) => void;
  deleteProduct: (productId: number) => void;
  addTransaction: (transaction: Transaction, items: TransactionItem[]) => void;
  deleteTransaction: (transactionId: number) => void;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  deleteUser: (userId: number) => void;
  updateSettings: (settings: Partial<Settings>) => Promise<void>;
  deleteAllData: () => Promise<void>;
  
  // Helpers
  getLowStockVariants: () => Variant[];
  getProductVariants: (productId: number) => Variant[];
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  // Data states
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<Variant[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [transactionItems, setTransactionItems] = useState<TransactionItem[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  
  // Cart state
  const [cart, setCart] = useState<CartItem[]>([]);

  // Load all data from database
  const loadAllData = useCallback(async () => {
    try {
      const data = await window.electronAPI.db.getAll();
      setUsers(data.users || []);
      setProducts(data.products || []);
      setVariants(data.variants || []);
      setTransactions(data.transactions || []);
      setTransactionItems(data.transaction_items || []);
      setSettings(data.settings || {
        storeName: 'POS SYSTEM',
        storeAddress: 'Offline Store',
        storePhone: '',
        receiptFooter: 'Thank you for shopping!'
      });
      setIsDataLoaded(true);
    } catch (error) {
      console.error('Error loading data:', error);
      setIsDataLoaded(true);
    }
  }, []);

  // Refresh data
  const refreshData = useCallback(async () => {
    await loadAllData();
  }, [loadAllData]);

  // Get product variants
  const getProductVariants = useCallback((productId: number) => {
    return variants.filter(v => v.product_id === productId);
  }, [variants]);

  // Get low stock variants (stock < 5)
  const getLowStockVariants = useCallback(() => {
    return variants.filter(v => v.stock < 5);
  }, [variants]);

  // Cart operations
  const addToCart = useCallback((product: Product, variant: Variant, quantity: number) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.variant.id === variant.id);
      
      if (existingItem) {
        return prevCart.map(item =>
          item.variant.id === variant.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      
      return [...prevCart, { product, variant, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((variantId: number) => {
    setCart(prevCart => prevCart.filter(item => item.variant.id !== variantId));
  }, []);

  const updateCartQuantity = useCallback((variantId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return;
    }
    setCart(prevCart =>
      prevCart.map(item =>
        item.variant.id === variantId ? { ...item, quantity } : item
      )
    );
  }, [removeFromCart]);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const getCartTotal = useCallback(() => {
    return cart.reduce((total, item) => 
      total + (item.variant.selling_price * item.quantity), 0
    );
  }, [cart]);

  const getCartItemCount = useCallback(() => {
    return cart.reduce((count, item) => count + item.quantity, 0);
  }, [cart]);

  // Data operations
  const addProduct = useCallback((product: Product, newVariants: Variant[]) => {
    setProducts(prev => [...prev, product]);
    setVariants(prev => [...prev, ...newVariants]);
  }, []);

  const updateProduct = useCallback((product: Product, updatedVariants: Variant[]) => {
    setProducts(prev => prev.map(p => p.id === product.id ? product : p));
    setVariants(prev => [
      ...prev.filter(v => v.product_id !== product.id),
      ...updatedVariants
    ]);
  }, []);

  const deleteProduct = useCallback((productId: number) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    setVariants(prev => prev.filter(v => v.product_id !== productId));
  }, []);

  const addTransaction = useCallback((transaction: Transaction, items: TransactionItem[]) => {
    setTransactions(prev => [...prev, transaction]);
    setTransactionItems(prev => [...prev, ...items]);
    // Update stock
    setVariants(prev => prev.map(v => {
      const item = items.find(i => i.variant_id === v.id);
      if (item) {
        return { ...v, stock: v.stock - item.quantity };
      }
      return v;
    }));
  }, []);

  const deleteTransaction = useCallback((transactionId: number) => {
    setTransactions(prev => prev.filter(t => t.id !== transactionId));
    setTransactionItems(prev => prev.filter(item => item.transaction_id !== transactionId));
  }, []);

  const addUser = useCallback((user: User) => {
    setUsers(prev => [...prev, user]);
  }, []);

  const updateUser = useCallback((user: User) => {
    setUsers(prev => prev.map(u => u.id === user.id ? user : u));
  }, []);

  const deleteUser = useCallback((userId: number) => {
    setUsers(prev => prev.filter(u => u.id !== userId));
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<Settings>) => {
    const updated = await window.electronAPI.settings.update(newSettings);
    setSettings(updated);
  }, []);

  const deleteAllData = useCallback(async () => {
    await window.electronAPI.db.deleteAll();
    setProducts([]);
    setVariants([]);
    setTransactions([]);
    setTransactionItems([]);
  }, []);

  return (
    <DataContext.Provider
      value={{
        users,
        products,
        variants,
        transactions,
        transactionItems,
        settings,
        isDataLoaded,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        getCartTotal,
        getCartItemCount,
        loadAllData,
        refreshData,
        addProduct,
        updateProduct,
        deleteProduct,
        addTransaction,
        deleteTransaction,
        addUser,
        updateUser,
        deleteUser,
        updateSettings,
        deleteAllData,
        getLowStockVariants,
        getProductVariants,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
