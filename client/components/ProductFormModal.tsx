import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  TextInput,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { BarcodeScannerModal } from "@/components/BarcodeScannerModal";
import { useTheme } from "@/hooks/useTheme";
import { usePOS } from "@/context/POSContext";
import { Product } from "@/types/pos";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface ProductFormModalProps {
  visible: boolean;
  onClose: () => void;
  editProduct?: Product | null;
}

export function ProductFormModal({
  visible,
  onClose,
  editProduct,
}: ProductFormModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { addProduct, updateProduct, settings } = usePOS();
  const [showScanner, setShowScanner] = useState(false);
  
  const [name, setName] = useState("");
  const [barcode, setBarcode] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (visible) {
      if (editProduct) {
        setName(editProduct.name);
        setBarcode(editProduct.barcode);
        setPurchasePrice(editProduct.purchasePrice.toString());
        setSellingPrice(editProduct.sellingPrice.toString());
        setQuantity(editProduct.quantity.toString());
      } else {
        resetForm();
      }
      setErrors({});
    }
  }, [visible, editProduct]);

  const resetForm = () => {
    setName("");
    setBarcode("");
    setPurchasePrice("");
    setSellingPrice("");
    setQuantity("");
  };

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    
    if (!name.trim()) {
      newErrors.name = "اسم المنتج مطلوب";
    }
    if (!barcode.trim()) {
      newErrors.barcode = "رمز الباركود مطلوب";
    }
    if (!purchasePrice || isNaN(Number(purchasePrice)) || Number(purchasePrice) < 0) {
      newErrors.purchasePrice = "سعر الشراء غير صالح";
    }
    if (!sellingPrice || isNaN(Number(sellingPrice)) || Number(sellingPrice) < 0) {
      newErrors.sellingPrice = "سعر البيع غير صالح";
    }
    if (!quantity || isNaN(Number(quantity)) || Number(quantity) < 0 || !Number.isInteger(Number(quantity))) {
      newErrors.quantity = "الكمية غير صالحة";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    const productData: Product = {
      id: editProduct?.id || Date.now().toString(),
      name: name.trim(),
      barcode: barcode.trim(),
      purchasePrice: Number(purchasePrice),
      sellingPrice: Number(sellingPrice),
      quantity: Number(quantity),
      createdAt: editProduct?.createdAt || new Date().toISOString(),
    };

    if (editProduct) {
      await updateProduct(productData);
    } else {
      await addProduct(productData);
    }

    onClose();
  };

  const handleBarcodeScanned = (scannedBarcode: string) => {
    setBarcode(scannedBarcode);
    setShowScanner(false);
  };

  const renderInput = (
    label: string,
    value: string,
    onChange: (text: string) => void,
    placeholder: string,
    keyboardType: "default" | "numeric" = "default",
    error?: string,
    rightElement?: React.ReactNode
  ) => (
    <View style={styles.inputGroup}>
      <ThemedText style={styles.label}>{label}</ThemedText>
      <View style={styles.inputWrapper}>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
              borderColor: error ? Colors.light.danger : theme.border,
            },
            rightElement && styles.inputWithButton,
          ]}
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={theme.textSecondary}
          keyboardType={keyboardType}
        />
        {rightElement}
      </View>
      {error ? (
        <ThemedText style={[styles.errorText, { color: Colors.light.danger }]}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={onClose}
      >
        <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
          <View style={styles.header}>
            <Pressable onPress={onClose} style={styles.headerButton}>
              <ThemedText style={{ color: theme.link }}>إلغاء</ThemedText>
            </Pressable>
            <ThemedText type="h4" style={styles.title}>
              {editProduct ? "تعديل المنتج" : "إضافة منتج"}
            </ThemedText>
            <Pressable onPress={handleSave} style={styles.headerButton}>
              <ThemedText style={{ color: theme.link, fontWeight: "600" }}>
                حفظ
              </ThemedText>
            </Pressable>
          </View>

          <KeyboardAwareScrollViewCompat
            style={styles.content}
            contentContainerStyle={styles.contentContainer}
            showsVerticalScrollIndicator={false}
          >
            {renderInput(
              "اسم المنتج",
              name,
              setName,
              "أدخل اسم المنتج",
              "default",
              errors.name
            )}

            {renderInput(
              "رمز الباركود",
              barcode,
              setBarcode,
              "أدخل رمز الباركود",
              "default",
              errors.barcode,
              <Pressable
                onPress={() => setShowScanner(true)}
                style={[styles.scanButton, { backgroundColor: theme.link }]}
              >
                <Feather name="camera" size={20} color="#fff" />
              </Pressable>
            )}

            {renderInput(
              `سعر الشراء (${settings.currency})`,
              purchasePrice,
              setPurchasePrice,
              "0.00",
              "numeric",
              errors.purchasePrice
            )}

            {renderInput(
              `سعر البيع (${settings.currency})`,
              sellingPrice,
              setSellingPrice,
              "0.00",
              "numeric",
              errors.sellingPrice
            )}

            {renderInput(
              "الكمية",
              quantity,
              setQuantity,
              "0",
              "numeric",
              errors.quantity
            )}
          </KeyboardAwareScrollViewCompat>
        </ThemedView>
      </Modal>

      <BarcodeScannerModal
        visible={showScanner}
        onClose={() => setShowScanner(false)}
        onBarcodeScanned={handleBarcodeScanned}
      />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.1)",
  },
  headerButton: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    minWidth: 60,
  },
  title: {
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: Spacing.lg,
    gap: Spacing.lg,
  },
  inputGroup: {
    gap: Spacing.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: "500",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    flex: 1,
    height: 48,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
    borderWidth: 1,
    textAlign: "right",
  },
  inputWithButton: {
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
  },
  scanButton: {
    height: 48,
    width: 48,
    borderTopRightRadius: BorderRadius.xs,
    borderBottomRightRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    fontSize: 12,
  },
});
