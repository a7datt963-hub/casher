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
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { usePOS } from "@/context/POSContext";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface PasswordModalProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function PasswordModal({ visible, onClose, onSuccess }: PasswordModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { verifyPassword } = usePOS();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      setPassword("");
      setError("");
    }
  }, [visible]);

  const handleSubmit = async () => {
    if (!password.trim()) {
      setError("الرجاء إدخال كلمة السر");
      return;
    }

    setIsLoading(true);
    const isValid = await verifyPassword(password);
    setIsLoading(false);

    if (isValid) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onSuccess();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setError("كلمة السر غير صحيحة");
      setPassword("");
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <ThemedView style={[styles.container, { paddingBottom: insets.bottom + Spacing.lg }]}>
          <View style={styles.header}>
            <Feather name="lock" size={48} color={theme.link} />
            <ThemedText type="h4" style={styles.title}>
              لوحة التحكم محمية
            </ThemedText>
            <ThemedText style={[styles.subtitle, { color: theme.textSecondary }]}>
              أدخل كلمة السر للمتابعة
            </ThemedText>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: theme.backgroundSecondary,
                  color: theme.text,
                  borderColor: error ? Colors.light.danger : theme.border,
                },
              ]}
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                setError("");
              }}
              placeholder="كلمة السر"
              placeholderTextColor={theme.textSecondary}
              secureTextEntry
              autoFocus
              keyboardType="number-pad"
            />
            {error ? (
              <ThemedText style={[styles.errorText, { color: Colors.light.danger }]}>
                {error}
              </ThemedText>
            ) : null}
          </View>

          <View style={styles.buttons}>
            <Pressable
              onPress={handleSubmit}
              disabled={isLoading}
              style={[
                styles.submitButton,
                { backgroundColor: theme.link, opacity: isLoading ? 0.7 : 1 },
              ]}
            >
              <ThemedText style={[styles.buttonText, { color: "#fff" }]}>
                {isLoading ? "جاري التحقق..." : "دخول"}
              </ThemedText>
            </Pressable>
            <Pressable
              onPress={onClose}
              style={[styles.cancelButton, { borderColor: theme.border }]}
            >
              <ThemedText style={styles.cancelText}>إلغاء</ThemedText>
            </Pressable>
          </View>
        </ThemedView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  container: {
    width: "100%",
    maxWidth: 360,
    borderRadius: BorderRadius.lg,
    padding: Spacing["2xl"],
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  title: {
    marginTop: Spacing.lg,
    textAlign: "center",
  },
  subtitle: {
    marginTop: Spacing.sm,
    textAlign: "center",
  },
  inputContainer: {
    marginBottom: Spacing.xl,
  },
  input: {
    height: 52,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    fontSize: 18,
    borderWidth: 1,
    textAlign: "center",
    letterSpacing: 8,
  },
  errorText: {
    marginTop: Spacing.sm,
    textAlign: "center",
    fontSize: 14,
  },
  buttons: {
    gap: Spacing.md,
  },
  submitButton: {
    height: 52,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    height: 48,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  cancelText: {
    fontSize: 16,
  },
});
