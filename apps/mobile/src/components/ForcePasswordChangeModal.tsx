import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Check, Eye, EyeOff, Lock, LogOut, ShieldCheck, X } from "lucide-react-native";
import { Theme } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { showAlert } from "../lib/crossAlert";

export function ForcePasswordChangeModal() {
  const { user, changeUserPassword, logout } = useAuth();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const visible = Boolean(user?.mustChangePassword);

  const checks = [
    { key: "len", label: "8+ characters", passed: newPassword.length >= 8 },
    { key: "upper", label: "Uppercase (A-Z)", passed: /[A-Z]/.test(newPassword) },
    { key: "lower", label: "Lowercase (a-z)", passed: /[a-z]/.test(newPassword) },
    { key: "num", label: "Number (0-9)", passed: /[0-9]/.test(newPassword) },
    { key: "sym", label: "Special (!@#$...)", passed: /[^A-Za-z0-9]/.test(newPassword) },
  ];
  const isStrong = checks.every((c) => c.passed);

  const handleSave = async () => {
    setErrorMsg(null);
    if (!isStrong) {
      setErrorMsg("Please choose a strong password satisfying all 5 rules.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSaving(true);
    try {
      await changeUserPassword({ newPassword });
      setNewPassword("");
      setConfirmPassword("");
      showAlert(
        "Password Updated",
        "Your personal password is now active. Your temporary password has been invalidated."
      );
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not update password. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={() => {}}>
      <View style={styles.backdrop}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <View style={styles.badge}>
              <ShieldCheck size={14} color={Theme.colors.forestDeep} />
              <Text style={styles.badgeText}>FIRST-LOGIN SECURITY REQUIREMENT</Text>
            </View>

            <View style={styles.titleRow}>
              <Lock size={20} color={Theme.colors.forestDeep} />
              <Text style={styles.title}>Change Temporary Password</Text>
            </View>

            <Text style={styles.subtitle}>
              Welcome, {user?.fullName}. For account security, please replace your temporary
              password with your own private password before accessing your portal.
            </Text>

            <Text style={styles.label}>New Personal Password *</Text>
            <View style={styles.inputRow}>
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNew}
                autoCapitalize="none"
                placeholder="Create a strong private password"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.passwordInput}
                editable={!saving}
              />
              <Pressable onPress={() => setShowNew((v) => !v)} hitSlop={8}>
                {showNew ? (
                  <EyeOff size={18} color={Theme.colors.slateMuted} />
                ) : (
                  <Eye size={18} color={Theme.colors.slateMuted} />
                )}
              </Pressable>
            </View>

            <View style={styles.rulesWrap}>
              {checks.map((rule) => (
                <View key={rule.key} style={styles.ruleItem}>
                  <View style={[styles.ruleDot, rule.passed && styles.ruleDotPassed]}>
                    {rule.passed ? (
                      <Check size={10} color={Theme.colors.white} strokeWidth={3} />
                    ) : (
                      <X size={9} color={Theme.colors.slateMuted} strokeWidth={2.5} />
                    )}
                  </View>
                  <Text style={[styles.ruleText, rule.passed && styles.ruleTextPassed]}>
                    {rule.label}
                  </Text>
                </View>
              ))}
            </View>

            <Text style={styles.label}>Confirm New Password *</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showNew}
              autoCapitalize="none"
              placeholder="Re-enter your new password"
              placeholderTextColor={Theme.colors.slateMuted}
              style={styles.input}
              editable={!saving}
            />

            {errorMsg && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMsg}</Text>
              </View>
            )}

            <Pressable
              disabled={saving}
              onPress={() => void handleSave()}
              style={[styles.primaryBtn, saving && { opacity: 0.7 }]}
            >
              {saving ? (
                <ActivityIndicator color={Theme.colors.white} />
              ) : (
                <Text style={styles.primaryBtnText}>Set Password &amp; Continue</Text>
              )}
            </Pressable>

            <Pressable
              disabled={saving}
              onPress={() => void logout()}
              style={styles.logoutBtn}
            >
              <LogOut size={14} color={Theme.colors.slateMuted} />
              <Text style={styles.logoutText}>Sign Out Instead</Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(9, 25, 19, 0.72)",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    padding: 22,
    gap: 10,
  },
  badge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E5F4EC",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
    letterSpacing: 0.5,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  title: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 19,
    color: Theme.colors.slateMuted,
  },
  label: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.charcoal,
    marginTop: 4,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 12,
    backgroundColor: Theme.colors.warmIvory,
  },
  passwordInput: {
    flex: 1,
    paddingVertical: 11,
    fontSize: 14,
    color: Theme.colors.charcoal,
  },
  input: {
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 14,
    color: Theme.colors.charcoal,
    backgroundColor: Theme.colors.warmIvory,
  },
  rulesWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    paddingVertical: 4,
  },
  ruleItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  ruleDot: {
    width: 15,
    height: 15,
    borderRadius: 8,
    backgroundColor: Theme.colors.sandLight,
    alignItems: "center",
    justifyContent: "center",
  },
  ruleDotPassed: {
    backgroundColor: Theme.colors.forestDeep,
  },
  ruleText: {
    fontSize: 11,
    color: Theme.colors.slateMuted,
    fontWeight: "600",
  },
  ruleTextPassed: {
    color: Theme.colors.forestDeep,
  },
  errorBox: {
    backgroundColor: Theme.colors.dangerBg,
    borderRadius: Theme.radius.md,
    padding: 10,
  },
  errorText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.danger,
  },
  primaryBtn: {
    backgroundColor: Theme.colors.forestDeep,
    paddingVertical: 13,
    borderRadius: Theme.radius.full,
    alignItems: "center",
    marginTop: 6,
  },
  primaryBtnText: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
  },
  logoutText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.slateMuted,
  },
});
