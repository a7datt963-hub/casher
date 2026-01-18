import React, { useState, useCallback, useMemo } from "react";
import {
  View,
  StyleSheet,
  Pressable,
  FlatList,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { PasswordModal } from "@/components/PasswordModal";
import { SettingsModal } from "@/components/SettingsModal";
import { useTheme } from "@/hooks/useTheme";
import { usePOS } from "@/context/POSContext";
import { StatsPeriod, SoldProductInfo } from "@/types/pos";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

const PERIOD_OPTIONS: { value: StatsPeriod; label: string }[] = [
  { value: "daily", label: "يومي" },
  { value: "weekly", label: "أسبوعي" },
  { value: "monthly", label: "شهري" },
];

export default function DashboardScreen() {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const { settings, getStats, isDashboardUnlocked, unlockDashboard, lockDashboard } = usePOS();

  const [showPasswordModal, setShowPasswordModal] = useState(!isDashboardUnlocked);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState<StatsPeriod>("daily");

  const stats = useMemo(() => getStats(selectedPeriod), [getStats, selectedPeriod]);

  const formatPrice = useCallback(
    (price: number) => `${price.toFixed(2)} ${settings.currency}`,
    [settings.currency]
  );

  const handlePasswordSuccess = () => {
    unlockDashboard();
    setShowPasswordModal(false);
  };

  const handlePasswordClose = () => {
    setShowPasswordModal(false);
  };

  const renderStatCard = (
    icon: keyof typeof Feather.glyphMap,
    label: string,
    value: string | number,
    color: string
  ) => (
    <View style={[styles.statCard, { backgroundColor: theme.backgroundDefault, borderColor: theme.border }]}>
      <View style={[styles.statIconContainer, { backgroundColor: color + "15" }]}>
        <Feather name={icon} size={24} color={color} />
      </View>
      <ThemedText style={[styles.statLabel, { color: theme.textSecondary }]}>
        {label}
      </ThemedText>
      <ThemedText type="h4" style={[styles.statValue, { color }]}>
        {value}
      </ThemedText>
    </View>
  );

  const renderSoldProduct = ({ item }: { item: SoldProductInfo }) => (
    <View style={[styles.soldProductItem, { borderBottomColor: theme.border }]}>
      <View style={styles.soldProductInfo}>
        <ThemedText style={styles.soldProductName}>{item.name}</ThemedText>
        <ThemedText style={[styles.soldProductBarcode, { color: theme.textSecondary }]}>
          {item.barcode}
        </ThemedText>
      </View>
      <View style={styles.soldProductQuantity}>
        <ThemedText style={styles.quantityValue}>{item.quantitySold}</ThemedText>
        <ThemedText style={[styles.quantityLabel, { color: theme.textSecondary }]}>
          مباع
        </ThemedText>
      </View>
    </View>
  );

  const renderEmptySoldProducts = () => (
    <View style={styles.emptyProductsContainer}>
      <Feather name="bar-chart-2" size={40} color={theme.textSecondary} />
      <ThemedText style={[styles.emptyProductsText, { color: theme.textSecondary }]}>
        لا توجد مبيعات في هذه الفترة
      </ThemedText>
    </View>
  );

  if (!isDashboardUnlocked) {
    return (
      <ThemedView style={styles.container}>
        <View style={[styles.lockedContainer, { paddingTop: headerHeight }]}>
          <View style={[styles.lockedIconContainer, { backgroundColor: theme.backgroundSecondary }]}>
            <Feather name="lock" size={64} color={theme.textSecondary} />
          </View>
          <ThemedText type="h4" style={styles.lockedTitle}>
            لوحة التحكم محمية
          </ThemedText>
          <ThemedText style={[styles.lockedSubtitle, { color: theme.textSecondary }]}>
            أدخل كلمة السر للوصول إلى الإحصائيات والإعدادات
          </ThemedText>
          <Pressable
            onPress={() => setShowPasswordModal(true)}
            style={[styles.unlockButton, { backgroundColor: theme.link }]}
          >
            <Feather name="unlock" size={20} color="#fff" />
            <ThemedText style={[styles.unlockButtonText, { color: "#fff" }]}>
              فتح القفل
            </ThemedText>
          </Pressable>
        </View>

        <PasswordModal
          visible={showPasswordModal}
          onClose={handlePasswordClose}
          onSuccess={handlePasswordSuccess}
        />
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <FlatList
        data={stats.soldProducts}
        keyExtractor={(item) => item.barcode}
        renderItem={renderSoldProduct}
        ListEmptyComponent={renderEmptySoldProducts}
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: headerHeight + Spacing.lg,
            paddingBottom: tabBarHeight + Spacing.xl,
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <View style={styles.periodSelector}>
              {PERIOD_OPTIONS.map((option) => (
                <Pressable
                  key={option.value}
                  onPress={() => setSelectedPeriod(option.value)}
                  style={[
                    styles.periodButton,
                    {
                      backgroundColor:
                        selectedPeriod === option.value
                          ? theme.link
                          : theme.backgroundSecondary,
                    },
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.periodButtonText,
                      {
                        color:
                          selectedPeriod === option.value
                            ? "#fff"
                            : theme.text,
                      },
                    ]}
                  >
                    {option.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>

            <View style={styles.statsGrid}>
              {renderStatCard(
                "trending-up",
                "إجمالي المبيعات",
                formatPrice(stats.totalSales),
                Colors.light.link
              )}
              {renderStatCard(
                "package",
                "المنتجات المباعة",
                stats.productsSold,
                Colors.light.warning
              )}
              {renderStatCard(
                "dollar-sign",
                "الربح الصافي",
                formatPrice(stats.netProfit),
                Colors.light.success
              )}
            </View>

            <View style={styles.soldProductsHeader}>
              <ThemedText type="h4" style={styles.soldProductsTitle}>
                المنتجات المباعة
              </ThemedText>
              <ThemedText style={[styles.soldProductsCount, { color: theme.textSecondary }]}>
                {stats.soldProducts.length} منتج
              </ThemedText>
            </View>
          </>
        }
      />

      <Pressable
        onPress={() => setShowSettingsModal(true)}
        style={[
          styles.settingsButton,
          {
            backgroundColor: theme.backgroundDefault,
            borderColor: theme.border,
            top: headerHeight + Spacing.lg,
          },
        ]}
      >
        <Feather name="settings" size={20} color={theme.text} />
      </Pressable>

      <SettingsModal
        visible={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  lockedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["2xl"],
  },
  lockedIconContainer: {
    width: 140,
    height: 140,
    borderRadius: 70,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.xl,
  },
  lockedTitle: {
    textAlign: "center",
    marginBottom: Spacing.sm,
  },
  lockedSubtitle: {
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  unlockButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing["2xl"],
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  unlockButtonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  periodSelector: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.xl,
  },
  periodButton: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: "600",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  statCard: {
    flex: 1,
    minWidth: "30%",
    padding: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    alignItems: "center",
  },
  statIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.sm,
  },
  statLabel: {
    fontSize: 12,
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  statValue: {
    fontWeight: "700",
    textAlign: "center",
  },
  soldProductsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: Spacing.md,
  },
  soldProductsTitle: {},
  soldProductsCount: {
    fontSize: 14,
  },
  soldProductItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  soldProductInfo: {
    flex: 1,
  },
  soldProductName: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: Spacing.xs,
  },
  soldProductBarcode: {
    fontSize: 12,
    fontFamily: "monospace",
  },
  soldProductQuantity: {
    alignItems: "center",
  },
  quantityValue: {
    fontSize: 20,
    fontWeight: "700",
  },
  quantityLabel: {
    fontSize: 12,
  },
  emptyProductsContainer: {
    alignItems: "center",
    paddingVertical: Spacing["3xl"],
  },
  emptyProductsText: {
    marginTop: Spacing.md,
    textAlign: "center",
  },
  settingsButton: {
    position: "absolute",
    left: Spacing.lg,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
});
