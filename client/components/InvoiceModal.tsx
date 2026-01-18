import React from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  ScrollView,
  Platform,
} from "react-native";
import * as Print from "expo-print";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { usePOS } from "@/context/POSContext";
import { Sale } from "@/types/pos";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface InvoiceModalProps {
  visible: boolean;
  onClose: () => void;
  sale: Sale | null;
}

export function InvoiceModal({ visible, onClose, sale }: InvoiceModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings } = usePOS();

  if (!sale) return null;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("ar-SA", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatPrice = (price: number) => {
    return `${price.toFixed(2)} ${settings.currency}`;
  };

  const handlePrint = async () => {
    const html = `
      <!DOCTYPE html>
      <html dir="rtl" lang="ar">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body {
            font-family: 'Arial', sans-serif;
            padding: 20px;
            direction: rtl;
          }
          .header {
            text-align: center;
            margin-bottom: 20px;
          }
          .header h1 {
            font-size: 24px;
            margin: 0;
          }
          .date-time {
            text-align: center;
            margin-bottom: 20px;
            color: #666;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }
          th, td {
            padding: 10px;
            text-align: right;
            border-bottom: 1px solid #ddd;
          }
          th {
            background-color: #f5f5f5;
          }
          .summary {
            border-top: 2px solid #333;
            padding-top: 15px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            margin-bottom: 8px;
          }
          .total {
            font-size: 20px;
            font-weight: bold;
          }
          .footer {
            text-align: center;
            margin-top: 30px;
            font-size: 18px;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>فاتورة بيع</h1>
        </div>
        <div class="date-time">
          <p>${formatDate(sale.date)} - ${formatTime(sale.date)}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>المنتج</th>
              <th>الكمية</th>
              <th>السعر</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items
              .map(
                (item) => `
              <tr>
                <td>${item.productName}</td>
                <td>${item.quantity}</td>
                <td>${formatPrice(item.subtotal)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
        <div class="summary">
          <div class="summary-row">
            <span>إجمالي العناصر:</span>
            <span>${sale.totalItems}</span>
          </div>
          <div class="summary-row">
            <span>إجمالي الكميات:</span>
            <span>${sale.totalQuantity}</span>
          </div>
          <div class="summary-row total">
            <span>المجموع:</span>
            <span>${formatPrice(sale.totalAmount)}</span>
          </div>
        </div>
        <div class="footer">
          <p>شكراً لزيارتكم</p>
        </div>
      </body>
      </html>
    `;

    try {
      await Print.printAsync({ html });
    } catch (error) {
      console.error("Print error:", error);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <ThemedText type="h3" style={styles.title}>
            فاتورة بيع
          </ThemedText>
          <Pressable onPress={onClose} style={styles.closeButton}>
            <Feather name="x" size={24} color={theme.text} />
          </Pressable>
        </View>

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.dateTimeBox, { backgroundColor: theme.backgroundSecondary }]}>
            <View style={styles.dateTimeRow}>
              <Feather name="calendar" size={18} color={theme.textSecondary} />
              <ThemedText style={styles.dateTimeText}>
                {formatDate(sale.date)}
              </ThemedText>
            </View>
            <View style={styles.dateTimeRow}>
              <Feather name="clock" size={18} color={theme.textSecondary} />
              <ThemedText style={styles.dateTimeText}>
                {formatTime(sale.date)}
              </ThemedText>
            </View>
          </View>

          <View style={[styles.tableHeader, { backgroundColor: theme.backgroundSecondary }]}>
            <ThemedText style={[styles.tableHeaderText, { flex: 2 }]}>المنتج</ThemedText>
            <ThemedText style={[styles.tableHeaderText, { flex: 1, textAlign: "center" }]}>الكمية</ThemedText>
            <ThemedText style={[styles.tableHeaderText, { flex: 1, textAlign: "left" }]}>السعر</ThemedText>
          </View>

          {sale.items.map((item, index) => (
            <View
              key={index}
              style={[
                styles.tableRow,
                { borderBottomColor: theme.border },
                index === sale.items.length - 1 && styles.lastRow,
              ]}
            >
              <ThemedText style={[styles.tableCell, { flex: 2 }]}>{item.productName}</ThemedText>
              <ThemedText style={[styles.tableCell, { flex: 1, textAlign: "center" }]}>{item.quantity}</ThemedText>
              <ThemedText style={[styles.tableCell, { flex: 1, textAlign: "left" }]}>
                {formatPrice(item.subtotal)}
              </ThemedText>
            </View>
          ))}

          <View style={[styles.summaryBox, { borderColor: theme.border }]}>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>إجمالي العناصر</ThemedText>
              <ThemedText style={styles.summaryValue}>{sale.totalItems}</ThemedText>
            </View>
            <View style={styles.summaryRow}>
              <ThemedText style={styles.summaryLabel}>إجمالي الكميات</ThemedText>
              <ThemedText style={styles.summaryValue}>{sale.totalQuantity}</ThemedText>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <ThemedText type="h4" style={styles.totalLabel}>المجموع</ThemedText>
              <ThemedText type="h4" style={[styles.totalValue, { color: Colors.light.success }]}>
                {formatPrice(sale.totalAmount)}
              </ThemedText>
            </View>
          </View>

          <ThemedText style={styles.thankYou}>شكراً لزيارتكم</ThemedText>
        </ScrollView>

        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <Pressable
            onPress={handlePrint}
            style={[styles.printButton, { backgroundColor: theme.link }]}
          >
            <Feather name="printer" size={20} color="#fff" />
            <ThemedText style={[styles.buttonText, { color: "#fff" }]}>
              طباعة الفاتورة
            </ThemedText>
          </Pressable>
          <Pressable
            onPress={onClose}
            style={[styles.closeButtonSecondary, { borderColor: theme.border }]}
          >
            <ThemedText style={styles.closeButtonText}>إغلاق</ThemedText>
          </Pressable>
        </View>
      </ThemedView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    position: "relative",
  },
  title: {
    textAlign: "center",
  },
  closeButton: {
    position: "absolute",
    left: Spacing.lg,
    padding: Spacing.xs,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
  },
  dateTimeBox: {
    flexDirection: "row",
    justifyContent: "space-around",
    padding: Spacing.lg,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xl,
  },
  dateTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  dateTimeText: {
    fontSize: 14,
  },
  tableHeader: {
    flexDirection: "row",
    padding: Spacing.md,
    borderRadius: BorderRadius.xs,
    marginBottom: Spacing.xs,
  },
  tableHeaderText: {
    fontWeight: "600",
    fontSize: 14,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  tableCell: {
    fontSize: 14,
  },
  summaryBox: {
    marginTop: Spacing.xl,
    paddingTop: Spacing.lg,
    borderTopWidth: 2,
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
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
  },
  totalLabel: {},
  totalValue: {
    fontWeight: "700",
  },
  thankYou: {
    textAlign: "center",
    marginTop: Spacing["2xl"],
    fontSize: 18,
    fontWeight: "500",
  },
  footer: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  printButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 52,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  closeButtonSecondary: {
    height: 48,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    fontSize: 16,
  },
});
