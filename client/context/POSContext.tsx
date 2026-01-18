import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { Product, CartItem, Sale, Settings, Currency, Stats, StatsPeriod, SoldProductInfo } from "@/types/pos";
import * as Storage from "@/lib/storage";

interface POSContextType {
  products: Product[];
  cart: CartItem[];
  sales: Sale[];
  settings: Settings;
  isLoading: boolean;
  isDashboardUnlocked: boolean;
  
  loadProducts: () => Promise<void>;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (product: Product) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  getProductByBarcode: (barcode: string) => Product | null;
  
  addToCart: (product: Product) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  
  completeSale: () => Promise<Sale | null>;
  
  loadSettings: () => Promise<void>;
  updatePassword: (oldPassword: string, newPassword: string) => Promise<boolean>;
  updateCurrency: (currency: Currency) => Promise<void>;
  resetProfits: () => Promise<void>;
  verifyPassword: (password: string) => Promise<boolean>;
  unlockDashboard: () => void;
  lockDashboard: () => void;
  
  getStats: (period: StatsPeriod, customStartDate?: Date, customEndDate?: Date) => Stats;
}

const POSContext = createContext<POSContextType | undefined>(undefined);

export function POSProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [settings, setSettings] = useState<Settings>({
    password: "12321",
    currency: "$",
    profitResetDate: null,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isDashboardUnlocked, setIsDashboardUnlocked] = useState(false);

  useEffect(() => {
    loadAllData();
  }, []);

  async function loadAllData() {
    setIsLoading(true);
    await Promise.all([loadProducts(), loadSales(), loadSettings()]);
    setIsLoading(false);
  }

  async function loadProducts() {
    const loadedProducts = await Storage.getProducts();
    setProducts(loadedProducts);
  }

  async function loadSales() {
    const loadedSales = await Storage.getSales();
    setSales(loadedSales);
  }

  async function loadSettings() {
    const loadedSettings = await Storage.getSettings();
    setSettings(loadedSettings);
  }

  async function addProduct(product: Product) {
    await Storage.addProduct(product);
    await loadProducts();
  }

  async function updateProduct(product: Product) {
    await Storage.updateProduct(product);
    await loadProducts();
  }

  async function deleteProduct(productId: string) {
    await Storage.deleteProduct(productId);
    await loadProducts();
  }

  function getProductByBarcode(barcode: string): Product | null {
    return products.find((p) => p.barcode === barcode) || null;
  }

  function addToCart(product: Product) {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity < product.quantity) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return prev;
      }
      return [...prev, { product, quantity: 1 }];
    });
  }

  function updateCartQuantity(productId: string, quantity: number) {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, quantity: Math.min(quantity, item.product.quantity) }
          : item
      )
    );
  }

  function removeFromCart(productId: string) {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  }

  function clearCart() {
    setCart([]);
  }

  async function completeSale(): Promise<Sale | null> {
    if (cart.length === 0) return null;

    const saleItems = cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      barcode: item.product.barcode,
      quantity: item.quantity,
      sellingPrice: item.product.sellingPrice,
      purchasePrice: item.product.purchasePrice,
      subtotal: item.product.sellingPrice * item.quantity,
    }));

    const totalItems = saleItems.length;
    const totalQuantity = saleItems.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = saleItems.reduce((sum, item) => sum + item.subtotal, 0);
    const profit = saleItems.reduce(
      (sum, item) => sum + (item.sellingPrice - item.purchasePrice) * item.quantity,
      0
    );

    const sale: Sale = {
      id: Date.now().toString(),
      items: saleItems,
      totalItems,
      totalQuantity,
      totalAmount,
      profit,
      date: new Date().toISOString(),
    };

    await Storage.addSale(sale);
    await Storage.updateProductQuantities(
      cart.map((item) => ({
        productId: item.product.id,
        quantitySold: item.quantity,
      }))
    );

    await loadProducts();
    await loadSales();
    clearCart();

    return sale;
  }

  async function updatePasswordHandler(
    oldPassword: string,
    newPassword: string
  ): Promise<boolean> {
    const success = await Storage.updatePassword(oldPassword, newPassword);
    if (success) {
      await loadSettings();
    }
    return success;
  }

  async function updateCurrencyHandler(currency: Currency) {
    await Storage.updateCurrency(currency);
    await loadSettings();
  }

  async function resetProfitsHandler() {
    await Storage.resetProfits();
    await loadSettings();
  }

  async function verifyPasswordHandler(password: string): Promise<boolean> {
    return await Storage.verifyPassword(password);
  }

  function unlockDashboard() {
    setIsDashboardUnlocked(true);
  }

  function lockDashboard() {
    setIsDashboardUnlocked(false);
  }

  const getStats = useCallback((
    period: StatsPeriod,
    customStartDate?: Date,
    customEndDate?: Date
  ): Stats => {
    const now = new Date();
    let startDate: Date;
    let endDate: Date = now;

    switch (period) {
      case "daily":
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        break;
      case "weekly":
        startDate = new Date(now);
        startDate.setDate(now.getDate() - 7);
        break;
      case "monthly":
        startDate = new Date(now);
        startDate.setMonth(now.getMonth() - 1);
        break;
      case "custom":
        startDate = customStartDate || now;
        endDate = customEndDate || now;
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    }

    const profitResetDate = settings.profitResetDate
      ? new Date(settings.profitResetDate)
      : null;

    const filteredSales = sales.filter((sale) => {
      const saleDate = new Date(sale.date);
      const afterStart = saleDate >= startDate;
      const beforeEnd = saleDate <= endDate;
      const afterReset = profitResetDate ? saleDate >= profitResetDate : true;
      return afterStart && beforeEnd && afterReset;
    });

    const totalSales = filteredSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
    const productsSold = filteredSales.reduce((sum, sale) => sum + sale.totalQuantity, 0);
    const netProfit = filteredSales.reduce((sum, sale) => sum + sale.profit, 0);

    const productMap = new Map<string, SoldProductInfo>();
    filteredSales.forEach((sale) => {
      sale.items.forEach((item) => {
        const existing = productMap.get(item.productId);
        if (existing) {
          existing.quantitySold += item.quantity;
        } else {
          productMap.set(item.productId, {
            name: item.productName,
            barcode: item.barcode,
            quantitySold: item.quantity,
          });
        }
      });
    });

    return {
      totalSales,
      productsSold,
      netProfit,
      soldProducts: Array.from(productMap.values()),
    };
  }, [sales, settings.profitResetDate]);

  return (
    <POSContext.Provider
      value={{
        products,
        cart,
        sales,
        settings,
        isLoading,
        isDashboardUnlocked,
        loadProducts,
        addProduct,
        updateProduct,
        deleteProduct,
        getProductByBarcode,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        completeSale,
        loadSettings,
        updatePassword: updatePasswordHandler,
        updateCurrency: updateCurrencyHandler,
        resetProfits: resetProfitsHandler,
        verifyPassword: verifyPasswordHandler,
        unlockDashboard,
        lockDashboard,
        getStats,
      }}
    >
      {children}
    </POSContext.Provider>
  );
}

export function usePOS() {
  const context = useContext(POSContext);
  if (!context) {
    throw new Error("usePOS must be used within a POSProvider");
  }
  return context;
}
