export interface Product {
  id: string;
  name: string;
  barcode: string;
  purchasePrice: number;
  sellingPrice: number;
  quantity: number;
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Sale {
  id: string;
  items: SaleItem[];
  totalItems: number;
  totalQuantity: number;
  totalAmount: number;
  profit: number;
  date: string;
}

export interface SaleItem {
  productId: string;
  productName: string;
  barcode: string;
  quantity: number;
  sellingPrice: number;
  purchasePrice: number;
  subtotal: number;
}

export interface Settings {
  password: string;
  currency: Currency;
  profitResetDate: string | null;
}

export type Currency = "ل.س" | "₺" | "$";

export type StatsPeriod = "daily" | "weekly" | "monthly" | "custom";

export interface Stats {
  totalSales: number;
  productsSold: number;
  netProfit: number;
  soldProducts: SoldProductInfo[];
}

export interface SoldProductInfo {
  name: string;
  barcode: string;
  quantitySold: number;
}
