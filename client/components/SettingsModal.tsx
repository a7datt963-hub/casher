import React, { useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  TextInput,
  Alert,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { KeyboardAwareScrollViewCompat } from "@/components/KeyboardAwareScrollViewCompat";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useTheme } from "@/hooks/useTheme";
import { usePOS } from "@/context/POSContext";
import { Currency } from "@/types/pos";
import { Spacing, BorderRadius, Colors } from "@/constants/theme";

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

type SettingsView = "main" | "password" | "currency";

const CURRENCIES: { value: Currency; label: string }[] = [
  { value: "$", label: "دولار أمريكي ($)" },
  { value: "₺", label: "ليرة تركية (₺)" },
  { value: "ل.س", label: "ليرة سورية (ل.س)" },
];

export function SettingsModal({ visible, onClose }: SettingsModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { settings, updatePassword, updateCurrency, resetProfits } = usePOS();
  
  const [currentView, setCurrentView] = useState<SettingsView>("main");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const resetPasswordForm = () => {
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const handleClose = () => {
    setCurrentView("main");
    resetPasswordForm();
    onClose();
  };

  const handlePasswordSubmit = async () => {
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordError("جميع الحقول مطلوبة");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("كلمة السر الجديدة غير متطابقة");
      return;
    }
    if (newPassword.length < 4) {
      setPasswordError("كلمة السر يجب أن تكون 4 أحرف على الأقل");
      return;
    }

    const success = await updatePassword(oldPassword, newPassword);
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setCurrentView("main");
      resetPasswordForm();
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      setPasswordError("كلمة السر القديمة غير صحيحة");
    }
  };

  const handleCurrencySelect = async (currency: Currency) => {
    await updateCurrency(currency);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentView("main");
  };

  const handleResetProfits = () => {
    Alert.alert(
      "تصفير الأرباح",
      "هل أنت متأكد من تصفير الأرباح؟ لا يمكن التراجع عن هذا الإجراء.",
      [
        { text: "إلغاء", style: "cancel" },
        {
          text: "تأكيد",
          style: "destructive",
          onPress: async () => {
            await resetProfits();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          },
        },
      ]
    );
  };

  const renderMainView = () => (
    <>
      <Pressable
        onPress={() => setCurrentView("password")}
        style={[styles.settingsItem, { borderBottomColor: theme.border }]}
      >
        <View style={styles.settingsItemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.light.link + "20" }]}>
            <Feather name="lock" size={20} color={Colors.light.link} />
          </View>
          <ThemedText style={styles.settingsItemText}>تغيير كلمة السر</ThemedText>
        </View>
        <Feather name="chevron-left" size={20} color={theme.textSecondary} />
      </Pressable>

      <Pressable
        onPress={() => setCurrentView("currency")}
        style={[styles.settingsItem, { borderBottomColor: theme.border }]}
      >
        <View style={styles.settingsItemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.light.success + "20" }]}>
            <Feather name="dollar-sign" size={20} color={Colors.light.success} />
          </View>
          <ThemedText style={styles.settingsItemText}>تغيير العملة</ThemedText>
        </View>
        <View style={styles.settingsItemRight}>
          <ThemedText style={[styles.currentValue, { color: theme.textSecondary }]}>
            {settings.currency}
          </ThemedText>
          <Feather name="chevron-left" size={20} color={theme.textSecondary} />
        </View>
      </Pressable>

      <Pressable
        onPress={handleResetProfits}
        style={[styles.settingsItem, { borderBottomColor: theme.border }]}
      >
        <View style={styles.settingsItemLeft}>
          <View style={[styles.iconContainer, { backgroundColor: Colors.light.danger + "20" }]}>
            <Feather name="refresh-cw" size={20} color={Colors.light.danger} />
          </View>
          <ThemedText style={styles.settingsItemText}>تصفير الأرباح</ThemedText>
        </View>
        <Feather name="chevron-left" size={20} color={theme.textSecondary} />
      </Pressable>
    </>
  );

  const renderPasswordView = () => (
    <View style={styles.formContainer}>
      <View style={styles.inputGroup}>
        <ThemedText style={styles.label}>كلمة السر القديمة</ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={oldPassword}
          onChangeText={setOldPassword}
          placeholder="أدخل كلمة السر القديمة"
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          keyboardType="number-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <ThemedText style={styles.label}>كلمة السر الجديدة</ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="أدخل كلمة السر الجديدة"
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          keyboardType="number-pad"
        />
      </View>

      <View style={styles.inputGroup}>
        <ThemedText style={styles.label}>تأكيد كلمة السر الجديدة</ThemedText>
        <TextInput
          style={[
            styles.input,
            {
              backgroundColor: theme.backgroundSecondary,
              color: theme.text,
              borderColor: theme.border,
            },
          ]}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="أعد إدخال كلمة السر الجديدة"
          placeholderTextColor={theme.textSecondary}
          secureTextEntry
          keyboardType="number-pad"
        />
      </View>

      {passwordError ? (
        <ThemedText style={[styles.errorText, { color: Colors.light.danger }]}>
          {passwordError}
        </ThemedText>
      ) : null}

      <Pressable
        onPress={handlePasswordSubmit}
        style={[styles.submitButton, { backgroundColor: theme.link }]}
      >
        <ThemedText style={[styles.buttonText, { color: "#fff" }]}>
          تغيير كلمة السر
        </ThemedText>
      </Pressable>
    </View>
  );

  const renderCurrencyView = () => (
    <View style={styles.currencyList}>
      {CURRENCIES.map((currency) => (
        <Pressable
          key={currency.value}
          onPress={() => handleCurrencySelect(currency.value)}
          style={[
            styles.currencyItem,
            { borderBottomColor: theme.border },
            settings.currency === currency.value && {
              backgroundColor: theme.link + "10",
            },
          ]}
        >
          <ThemedText style={styles.currencyLabel}>{currency.label}</ThemedText>
          {settings.currency === currency.value ? (
            <Feather name="check" size={20} color={theme.link} />
          ) : null}
        </Pressable>
      ))}
    </View>
  );

  const getTitle = () => {
    switch (currentView) {
      case "password":
        return "تغيير كلمة السر";
      case "currency":
        return "تغيير العملة";
      default:
        return "الإعدادات";
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          {currentView !== "main" ? (
            <Pressable
              onPress={() => {
                setCurrentView("main");
                resetPasswordForm();
              }}
              style={styles.headerButton}
            >
              <Feather name="arrow-right" size={24} color={theme.text} />
            </Pressable>
          ) : (
            <View style={styles.headerButton} />
          )}
          <ThemedText type="h4" style={styles.title}>
            {getTitle()}
          </ThemedText>
          <Pressable onPress={handleClose} style={styles.headerButton}>
            <Feather name="x" size={24} color={theme.text} />
          </Pressable>
        </View>

        <KeyboardAwareScrollViewCompat
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        >
          {currentView === "main" && renderMainView()}
          {currentView === "password" && renderPasswordView()}
          {currentView === "currency" && renderCurrencyView()}
        </KeyboardAwareScrollViewCompat>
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
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    textAlign: "center",
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingVertical: Spacing.lg,
  },
  settingsItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
  },
  settingsItemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.xs,
    alignItems: "center",
    justifyContent: "center",
  },
  settingsItemText: {
    fontSize: 16,
  },
  settingsItemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  currentValue: {
    fontSize: 14,
  },
  formContainer: {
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
  input: {
    height: 48,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: Spacing.lg,
    fontSize: 16,
    borderWidth: 1,
    textAlign: "right",
  },
  errorText: {
    fontSize: 14,
    textAlign: "center",
  },
  submitButton: {
    height: 52,
    borderRadius: BorderRadius.sm,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.md,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
  },
  currencyList: {
    paddingTop: Spacing.sm,
  },
  currencyItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderBottomWidth: 1,
  },
  currencyLabel: {
    fontSize: 16,
  },
});
