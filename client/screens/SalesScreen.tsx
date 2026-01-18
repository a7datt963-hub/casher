import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { BarcodeScannerModal } from "@/components/BarcodeScannerModal";
import { InvoiceModal } from "@/components/InvoiceModal";
import { useTheme } from "@/hooks/useTheme";
import { usePOS } from "@/context/POSContext";
import { CartItem, Sale, Product } from "@/types/pos";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

export default function SalesScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const {
    cart,
    settings,
    getProductByBarcode,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    completeSale,
  } = usePOS();

  const [showScanner, setShowScanner] = useState(false);
  const [barcodeInput, setBarcodeInput] = useState("");
  const [foundProduct, setFoundProduct] = useState<Product | null>(null);
  const [error, setError] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  const totalItems = cart.length;
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + item.product.sellingPrice * item.quantity,
    0
  );

  const handleBarcodeSearch = useCallback((barcode: string) => {
    setError("");
    setFoundProduct(null);
    
    if (!barcode.trim()) return;

    const product = getProductByBarcode(barcode.trim());
    if (product) {
      if (product.quantity > 0) {
        setFoundProduct(product);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } else {
        setError("المنتج غير متوفر في المخزون");
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      }
    } else {
      setError("المنتج غير موجود في المخزون");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }, [getProductByBarcode]);

  const handleBarcodeScanned = (barcode: string) => {
    setBarcodeInput(barcode);
    handleBarcodeSearch(barcode);
  };

  const handleAddToCart = () => {
    if (foundProduct) {
      addToCart(foundProduct);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setBarcodeInput("");
      setFoundProduct(null);
    }
  };

  const handleCompleteSale = async () => {
    if (cart.length === 0) return;

    const sale = await completeSale();
    if (sale) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setLastSale(sale);
      setShowInvoice(true);
    }
  };

  const formatPrice = (price: number) => `${price.toFixed(2)} ${settings.currency}`;

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={[styles.cartItem, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
      <View style={styles.cartItemInfo}>
        <ThemedText style={styles.cartItemName}>{item.product.name}</ThemedText>
        <ThemedText style={[styles.cartItemPrice, { color: theme.textSecondary }]}>
          {formatPrice(item.product.sellingPrice)} × {item.quantity}
        </ThemedText>
      </View>
      
      <View style={styles.cartItemActions}>
        <ThemedText style={[styles.cartItemTotal, { color: Colors.light.success }]}>
          {formatPrice(item.product.sellingPrice * item.quantity)}
        </ThemedText>
        
        <View style={styles.quantityControls}>
          <Pressable
            onPress={() => {
              updateCartQuantity(item.product.id, item.quantity - 1);
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
            style={[styles.quantityButton, { backgroundColor: theme.backgroundSecondary }]}
          >
            <Feather name="minus" size={18} color={theme.text} />
          </Pressable>
          
          <ThemedText style={styles.quantityText}>{item.quantity}</ThemedText>
          
          <Pressable
            onPress={() => {
              if (item.quantity < item.product.quantity) {
                updateCartQuantity(item.product.id, item.quantity + 1);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }
            }}
            style={[styles.quantityButton, { backgroundColor: theme.backgroundSecondary }]}
          >
            <Feather name="plus" size={18} color={theme.text} />
          </Pressable>
        </View>
        
        <Pressable
          onPress={() => {
            removeFromCart(item.product.id);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
          style={styles.deleteButton}
        >
          <Feather name="trash-2" size={18} color={Colors.light.danger} />
        </Pressable>
      </View>
    </View>
  );

  const renderEmptyCart = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconContainer, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="shopping-cart" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="h4" style={styles.emptyTitle}>السلة فارغة</ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        قم بمسح الباركود لإضافة منتجات
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={cart}
        keyExtractor={(item) => item.product.id}
        renderItem={renderCartItem}
        ListEmptyComponent={renderEmptyCart}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + 200,
          },
        ]}
        ListHeaderComponent={
          <>
            <View style={[styles.barcodeSection, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
              <ThemedText style={styles.sectionTitle}>إدخال المنتجات</ThemedText>
              
              <View style={styles.barcodeInputRow}>
                <TextInput
                  style={[
                    styles.barcodeInput,
                    {
                      backgroundColor: theme.backgroundSecondary,
                      color: theme.text,
                      borderColor: theme.border,
                    },
                  ]}
                  value={barcodeInput}
                  onChangeText={(text) => {
                    setBarcodeInput(text);
                    setError("");
                    setFoundProduct(null);
                  }}
                  onSubmitEditing={() => handleBarcodeSearch(barcodeInput)}
                  placeholder="رمز الباركود"
                  placeholderTextColor={theme.textSecondary}
                  keyboardType="default"
                  returnKeyType="search"
                />
                <Pressable
                  onPress={() => setShowScanner(true)}
                  style={[styles.scanButton, { backgroundColor: theme.link }]}
                >
                  <Feather name="camera" size={20} color="#fff" />
                  <ThemedText style={[styles.scanButtonText, { color: "#fff" }]}>
                    مسح
                  </ThemedText>
                </Pressable>
              </View>

              {error ? (
                <View style={[styles.errorBox, { backgroundColor: Colors.light.danger + "15" }]}>
                  <Feather name="alert-circle" size={18} color={Colors.light.danger} />
                  <ThemedText style={[styles.errorText, { color: Colors.light.danger }]}>
                    {error}
                  </ThemedText>
                </View>
              ) : null}

              {foundProduct ? (
                <View style={[styles.productPreview, { backgroundColor: Colors.light.success + "10", borderColor: Colors.light.success }]}>
                  <View style={styles.productInfo}>
                    <ThemedText style={styles.productName}>{foundProduct.name}</ThemedText>
                    <View style={styles.productDetails}>
                      <ThemedText style={[styles.productDetail, { color: theme.textSecondary }]}>
                        السعر: {formatPrice(foundProduct.sellingPrice)}
                      </ThemedText>
                      <ThemedText style={[styles.productDetail, { color: theme.textSecondary }]}>
                        المتوفر: {foundProduct.quantity}
                      </ThemedText>
                    </View>
                  </View>
                  <Pressable
                    onPress={handleAddToCart}
                    style={[styles.addButton, { backgroundColor: Colors.light.success }]}
                  >
                    <Feather name="plus" size={20} color="#fff" />
                    <ThemedText style={[styles.addButtonText, { color: "#fff" }]}>إضافة</ThemedText>
                  </Pressable>
                </View>
              ) : null}
            </View>

            {cart.length > 0 ? (
              <ThemedText style={styles.cartTitle}>سلة المشتريات ({cart.length})</ThemedText>
            ) : null}
          </>
        }
        scrollIndicatorInsets={{ bottom: insets.bottom }}
      />

      {cart.length > 0 ? (
        <View style={[styles.summaryContainer, { backgroundColor: theme.backgroundDefault, paddingBottom: tabBarHeight + Spacing.lg }]}>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>إجمالي العناصر</ThemedText>
            <ThemedText style={styles.summaryValue}>{totalItems}</ThemedText>
          </View>
          <View style={styles.summaryRow}>
            <ThemedText style={styles.summaryLabel}>إجمالي الكميات</ThemedText>
            <ThemedText style={styles.summaryValue}>{totalQuantity}</ThemedText>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <ThemedText type="h4" style={styles.totalLabel}>المجموع النهائي</ThemedText>
            <ThemedText type="h3" style={[styles.totalValue, { color: Colors.light.success }]}>
              {formatPrice(totalAmount)}
            </ThemedText>
          </View>
          <Pressable
            onPress={handleCompleteSale}
            style={[styles.completeButton, { backgroundColor: Colors.light.success }]}
          >
            <Feather name="check-circle" size={22} color="#fff" />
            <ThemedText style={styles.completeButtonText}>إتمام البيع</ThemedText>
          </Pressable>
        </View>
      ) : null}

      <BarcodeScannerModal
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onBarcodeScanned={handleBarcodeScanned}
      />

      <InvoiceModal
        visible={showInvoice}
        onClose={() => setShowInvoice(false)}
        sale={lastSale}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  barcodeSection: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    marginBottom: Spacing.lg,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  barcodeInputRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  barcodeInput: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
    borderWidth: 1,
    textAlign: "right",
  },
  scanButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
    height: 48,
    borderRadius: BorderRadius.xs,
    gap: Spacing.xs,
  },
  scanButtonText: {
    fontWeight: "600",
    fontSize: 14,
  },
  errorBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
  },
  errorText: {
    fontSize: 14,
  },
  productPreview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  productDetails: {
    flexDirection: "row",
    gap: Spacing.lg,
  },
  productDetail: {
    fontSize: 14,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.xs,
    gap: Spacing.xs,
  },
  addButtonText: {
    fontWeight: "600",
  },
  cartTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: Spacing.md,
  },
  cartItem: {
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    marginBottom: Spacing.sm,
  },
  cartItemInfo: {
    marginBottom: Spacing.sm,
  },
  cartItemName: {
    fontSize: 16,
    fontWeight: "500",
  },
  cartItemPrice: {
    fontSize: 14,
    marginTop: Spacing.xs,
  },
  cartItemActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cartItemTotal: {
    fontSize: 16,
    fontWeight: "600",
    minWidth: 80,
  },
  quantityControls: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  quantityButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  quantityText: {
    fontSize: 16,
    fontWeight: "600",
    minWidth: 30,
    textAlign: "center",
  },
  deleteButton: {
    padding: Spacing.sm,
  },
  emptyContainer: {
    alignItems: "center",
    paddingVertical: Spacing["4xl"],
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.lg,
  },
  emptyTitle: {
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    textAlign: "center",
  },
  summaryContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.sm,
  },
  summaryLabel: {
    fontSize: 16,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  totalRow: {
    marginTop: Spacing.sm,
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
    marginBottom: Spacing.lg,
  },
  totalLabel: {},
  totalValue: {
    fontWeight: "700",
  },
  completeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 56,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  completeButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
});
