export interface User {
  id: number;
  name: string;
  username: string;
  role: 'admin' | 'cashier';
}

export interface Product {
  id: number;
  name: string;
  category: string;
  image_path?: string;
}

export interface Variant {
  id: number;
  product_id: number;
  name: string;
  cost_price: number;
  selling_price: number;
  stock: number;
}

export interface Transaction {
  id: number;
  date: string;
  total_amount: number;
  total_cost: number;
  profit: number;
  payment_method: 'cash' | 'qris' | 'card';
  payment_amount: number;
  change: number;
  cashier_id: number;
  cashier_name: string;
}

export interface TransactionItem {
  id: number;
  transaction_id: number;
  product_id: number;
  product_name: string;
  variant_id: number;
  variant_name: string;
  quantity: number;
  cost_price: number;
  selling_price: number;
  subtotal: number;
  profit: number;
}

export interface CartItem {
  product: Product;
  variant: Variant;
  quantity: number;
}

export interface Settings {
  storeName: string;
  storeAddress: string;
  storePhone: string;
  receiptFooter: string;
}

export interface Database {
  users: User[];
  products: Product[];
  variants: Variant[];
  transactions: Transaction[];
  transaction_items: TransactionItem[];
  settings: Settings;
}

export interface ReportData {
  totalRevenue: number;
  totalCost: number;
  totalProfit: number;
  totalTransactions: number;
  bestSellingProducts: {
    productName: string;
    variantName: string;
    quantity: number;
    revenue: number;
    profit: number;
  }[];
  dailyData: {
    date: string;
    revenue: number;
    profit: number;
    transactions: number;
  }[];
}
