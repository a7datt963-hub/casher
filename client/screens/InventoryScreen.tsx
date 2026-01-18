import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  FlatList,
  Alert,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { ProductFormModal } from "@/components/ProductFormModal";
import { useTheme } from "@/hooks/useTheme";
import { usePOS } from "@/context/POSContext";
import { Product } from "@/types/pos";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

export default function InventoryScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { products, settings, loadProducts, deleteProduct, isLoading } = usePOS();

  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const formatPrice = (price: number) => `${price.toFixed(2)} ${settings.currency}`;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadProducts();
    setRefreshing(false);
  }, [loadProducts]);

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductForm(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleDeleteProduct = (product: Product) => {
    Alert.alert(
      "حذف المنتج",
      `هل أنت متأكد من حذف "${product.name}"؟`,
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "حذف",
          style: "destructive",
          onPress: async () => {
            await deleteProduct(product.id);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const renderProductCard = ({ item }: { item: Product }) => (
    <View style={[styles.productCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
      <View style={styles.productHeader}>
        <ThemedText style={styles.productName}>{item.name}</ThemedText>
        <View style={styles.productActions}>
          <Pressable
            onPress={() => handleEditProduct(item)}
            style={[styles.actionButton, { backgroundColor: theme.link + "15" }]}
          >
            <Feather name="edit-2" size={16} color={theme.link} />
          </Pressable>
          <Pressable
            onPress={() => handleDeleteProduct(item)}
            style={[styles.actionButton, { backgroundColor: Colors.light.danger + "15" }]}
          >
            <Feather name="trash-2" size={16} color={Colors.light.danger} />
          </Pressable>
        </View>
      </View>

      <View style={[styles.barcodeRow, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="package" size={16} color={theme.textSecondary} />
        <ThemedText style={[styles.barcodeText, { color: theme.textSecondary }]}>
          {item.barcode}
        </ThemedText>
      </View>

      <View style={styles.priceRow}>
        <View style={styles.priceItem}>
          <ThemedText style={[styles.priceLabel, { color: theme.textSecondary }]}>
            سعر الشراء
          </ThemedText>
          <ThemedText style={styles.priceValue}>{formatPrice(item.purchasePrice)}</ThemedText>
        </View>
        <View style={styles.priceItem}>
          <ThemedText style={[styles.priceLabel, { color: theme.textSecondary }]}>
            سعر البيع
          </ThemedText>
          <ThemedText style={[styles.priceValue, { color: Colors.light.success }]}>
            {formatPrice(item.sellingPrice)}
          </ThemedText>
        </View>
        <View style={styles.priceItem}>
          <ThemedText style={[styles.priceLabel, { color: theme.textSecondary }]}>
            الكمية
          </ThemedText>
          <ThemedText
            style={[
              styles.priceValue,
              item.quantity <= 5 && { color: Colors.light.danger },
            ]}
          >
            {item.quantity}
          </ThemedText>
        </View>
      </View>

      <View style={styles.profitRow}>
        <ThemedText style={[styles.profitLabel, { color: theme.textSecondary }]}>
          الربح للقطعة
        </ThemedText>
        <ThemedText style={[styles.profitValue, { color: Colors.light.success }]}>
          {formatPrice(item.sellingPrice - item.purchasePrice)}
        </ThemedText>
      </View>
    </View>
  );

  const renderEmptyList = () => (
    <View style={styles.emptyContainer}>
      <View style={[styles.emptyIconContainer, { backgroundColor: theme.backgroundSecondary }]}>
        <Feather name="package" size={48} color={theme.textSecondary} />
      </View>
      <ThemedText type="h4" style={styles.emptyTitle}>لا توجد منتجات</ThemedText>
      <ThemedText style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        اضغط على زر الإضافة لإضافة منتج جديد
      </ThemedText>
    </View>
  );

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id}
        renderItem={renderProductCard}
        ListEmptyComponent={renderEmptyList}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
          products.length === 0 && styles.emptyListContent,
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={theme.link}
          />
        }
        showsVerticalScrollIndicator={false}
      />

      <Pressable
        onPress={handleAddProduct}
        style={[
          styles.fab,
          {
            backgroundColor: theme.link,
            bottom: tabBarHeight + Spacing.lg,
          },
        ]}
      >
        <Feather name="plus" size={24} color="#fff" />
      </Pressable>

      <ProductFormModal
        visible={showProductForm}
        onClose={() => {
          setShowProductForm(false);
          setEditingProduct(null);
        }}
        editProduct={editingProduct}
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
    gap: Spacing.md,
  },
  emptyListContent: {
    flex: 1,
    justifyContent: "center",
  },
  productCard: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  productHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  productName: {
    fontSize: 18,
    fontWeight: "600",
    flex: 1,
  },
  productActions: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  barcodeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.md,
  },
  barcodeText: {
    fontSize: 14,
    fontFamily: "monospace",
  },
  priceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.md,
  },
  priceItem: {
    alignItems: "center",
  },
  priceLabel: {
    fontSize: 12,
    marginBottom: Spacing.xs,
  },
  priceValue: {
    fontSize: 16,
    fontWeight: "600",
  },
  profitRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: Spacing.md,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.1)",
  },
  profitLabel: {
    fontSize: 14,
  },
  profitValue: {
    fontSize: 16,
    fontWeight: "600",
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
  fab: {
    position: "absolute",
    left: Spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});
