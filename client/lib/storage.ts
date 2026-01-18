import AsyncStorage from "@react-native-async-storage/async-storage";
import { Product, Sale, Settings, Currency } from "@/types/pos";

const PRODUCTS_KEY = "@pos_products";
const SALES_KEY = "@pos_sales";
const SETTINGS_KEY = "@pos_settings";

const DEFAULT_SETTINGS: Settings = {
  password: "12321",
  currency: "$",
  profitResetDate: null,
};

export async function getProducts(): Promise<Product[]> {
  try {
    const data = await AsyncStorage.getItem(PRODUCTS_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveProducts(products: Product[]): Promise<void> {
  await AsyncStorage.setItem(PRODUCTS_KEY, JSON.stringify(products));
}

export async function addProduct(product: Product): Promise<void> {
  const products = await getProducts();
  products.push(product);
  await saveProducts(products);
}

export async function updateProduct(updatedProduct: Product): Promise<void> {
  const products = await getProducts();
  const index = products.findIndex((p) => p.id === updatedProduct.id);
  if (index !== -1) {
    products[index] = updatedProduct;
    await saveProducts(products);
  }
}

export async function deleteProduct(productId: string): Promise<void> {
  const products = await getProducts();
  const filtered = products.filter((p) => p.id !== productId);
  await saveProducts(filtered);
}

export async function getProductByBarcode(
  barcode: string
): Promise<Product | null> {
  const products = await getProducts();
  return products.find((p) => p.barcode === barcode) || null;
}

export async function getSales(): Promise<Sale[]> {
  try {
    const data = await AsyncStorage.getItem(SALES_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function saveSales(sales: Sale[]): Promise<void> {
  await AsyncStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

export async function addSale(sale: Sale): Promise<void> {
  const sales = await getSales();
  sales.push(sale);
  await saveSales(sales);
}

export async function getSettings(): Promise<Settings> {
  try {
    const data = await AsyncStorage.getItem(SETTINGS_KEY);
    return data ? { ...DEFAULT_SETTINGS, ...JSON.parse(data) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export async function updatePassword(
  oldPassword: string,
  newPassword: string
): Promise<boolean> {
  const settings = await getSettings();
  if (settings.password !== oldPassword) {
    return false;
  }
  settings.password = newPassword;
  await saveSettings(settings);
  return true;
}

export async function updateCurrency(currency: Currency): Promise<void> {
  const settings = await getSettings();
  settings.currency = currency;
  await saveSettings(settings);
}

export async function resetProfits(): Promise<void> {
  const settings = await getSettings();
  settings.profitResetDate = new Date().toISOString();
  await saveSettings(settings);
}

export async function verifyPassword(password: string): Promise<boolean> {
  const settings = await getSettings();
  return settings.password === password;
}

export async function updateProductQuantities(
  updates: { productId: string; quantitySold: number }[]
): Promise<void> {
  const products = await getProducts();
  for (const update of updates) {
    const product = products.find((p) => p.id === update.productId);
    if (product) {
      product.quantity = Math.max(0, product.quantity - update.quantitySold);
    }
  }
  await saveProducts(products);
}
