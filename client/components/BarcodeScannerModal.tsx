import React, { useState, useEffect } from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  Platform,
  Text,
} from "react-native";
import { CameraView, useCameraPermissions, BarcodeScanningResult } from "expo-camera";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemedText } from "@/components/ThemedText";
import { useTheme } from "@/hooks/useTheme";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface BarcodeScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onBarcodeScanned: (barcode: string) => void;
}

export function BarcodeScannerModal({
  visible,
  onClose,
  onBarcodeScanned,
}: BarcodeScannerModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const [hasScanned, setHasScanned] = useState(false);

  useEffect(() => {
    if (visible) {
      setHasScanned(false);
    }
  }, [visible]);

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    if (hasScanned) return;
    
    const supportedTypes = [
      "ean13",
      "ean8",
      "upc_a",
      "upc_e",
      "code128",
      "code39",
      "itf14",
      "codabar",
    ];

    if (supportedTypes.includes(result.type.toLowerCase()) || result.data) {
      setHasScanned(true);
      onBarcodeScanned(result.data);
      onClose();
    }
  };

  const renderContent = () => {
    if (!permission) {
      return (
        <View style={styles.centeredContent}>
          <ThemedText style={styles.messageText}>جاري التحميل...</ThemedText>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <View style={styles.centeredContent}>
          <Feather name="camera-off" size={64} color={Colors.light.textSecondary} />
          <ThemedText style={styles.messageText}>
            يجب السماح بالوصول للكاميرا
          </ThemedText>
          <Pressable
            onPress={requestPermission}
            style={[styles.permissionButton, { backgroundColor: theme.link }]}
          >
            <ThemedText style={[styles.buttonText, { color: theme.buttonText }]}>
              السماح بالوصول
            </ThemedText>
          </Pressable>
        </View>
      );
    }

    if (Platform.OS === "web") {
      return (
        <View style={styles.centeredContent}>
          <Feather name="smartphone" size={64} color={Colors.light.textSecondary} />
          <ThemedText style={styles.messageText}>
            لاستخدام ماسح الباركود، قم بتشغيل التطبيق على جهازك المحمول
          </ThemedText>
        </View>
      );
    }

    return (
      <CameraView
        style={styles.camera}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: [
            "ean13",
            "ean8",
            "upc_a",
            "upc_e",
            "code128",
            "code39",
            "itf14",
            "codabar",
          ],
        }}
        onBarcodeScanned={hasScanned ? undefined : handleBarcodeScanned}
      >
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <ThemedText style={styles.scanText}>
            وجّه الكاميرا نحو الباركود
          </ThemedText>
        </View>
      </CameraView>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: "#000" }]}>
        <Pressable
          onPress={onClose}
          style={[
            styles.closeButton,
            { top: insets.top + Spacing.md, backgroundColor: "rgba(0,0,0,0.5)" },
          ]}
        >
          <Feather name="x" size={24} color="#fff" />
        </Pressable>
        {renderContent()}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  closeButton: {
    position: "absolute",
    right: Spacing.lg,
    zIndex: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  scanArea: {
    width: 280,
    height: 180,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 40,
    height: 40,
    borderColor: "#fff",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 8,
  },
  scanText: {
    color: "#fff",
    marginTop: Spacing["2xl"],
    fontSize: 16,
    textAlign: "center",
  },
  centeredContent: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing["2xl"],
    backgroundColor: "#000",
  },
  messageText: {
    color: "#fff",
    fontSize: 18,
    textAlign: "center",
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  permissionButton: {
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["2xl"],
    borderRadius: BorderRadius.sm,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
});
