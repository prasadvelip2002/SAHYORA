import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowLeft,
  Bell,
  Building2,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  Globe,
  LogIn,
  LogOut,
  MessageSquare,
  Pencil,
  Shield,
  ShieldCheck,
  Trash2,
  User as UserIcon,
  Wallet,
} from "lucide-react-native";
import { Theme } from "../../src/constants/theme";
import { useAuth } from "../../src/context/AuthContext";
import { useLanguage } from "../../src/context/LanguageContext";
import { useResponsiveLayout } from "../../src/components/ResponsiveWrap";

export default function ProfileScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, logout, updateUserProfile } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const { containerStyle } = useResponsiveLayout();
  const isKn = language === "kn";
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [editGender, setEditGender] = useState("");
  const [editLanguagesSpoken, setEditLanguagesSpoken] = useState("English");
  const [editCity, setEditCity] = useState("");
  const [editLang, setEditLang] = useState<"en" | "kn">(language);
  const [showPhotoUrlInput, setShowPhotoUrlInput] = useState(false);
  const [pickerType, setPickerType] = useState<"gender" | "lang" | null>(null);
  const [editError, setEditError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [avatarImgFailed, setAvatarImgFailed] = useState(false);
  const [modalAvatarFailed, setModalAvatarFailed] = useState(false);

  const GENDER_OPTIONS = [
    { value: "Female", en: "Female", kn: "ಮಹಿಳೆ" },
    { value: "Male", en: "Male", kn: "ಪುರುಷ" },
    { value: "Non-binary", en: "Non-binary", kn: "ನಾನ್-ಬೈನರಿ" },
    { value: "Prefer not to say", en: "Prefer not to say", kn: "ಹೇಳಲು ಇಚ್ಛಿಸುವುದಿಲ್ಲ" },
  ];

  const SPOKEN_LANGUAGE_OPTIONS = [
    { value: "English", en: "English", kn: "ಇಂಗ್ಲಿಷ್", appLang: "en" as const },
    { value: "Kannada", en: "Kannada (ಕನ್ನಡ)", kn: "ಕನ್ನಡ", appLang: "kn" as const },
    { value: "English & Kannada", en: "English & Kannada", kn: "ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ", appLang: "kn" as const },
    { value: "English, Kannada & Hindi", en: "English, Kannada & Hindi", kn: "ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ ಮತ್ತು ಹಿಂದಿ", appLang: "en" as const },
    { value: "Konkani / Tulu / Kannada", en: "Konkani / Tulu / Kannada", kn: "ಕೊಂಕಣಿ / ತುಳು / ಕನ್ನಡ", appLang: "en" as const },
  ];

  useEffect(() => {
    setAvatarImgFailed(false);
  }, [user?.avatarUrl]);

  const roleLabel = (role?: string) => {
    if (!isKn) return `Karavali Go ${role || "Customer"}`;
    if (role === "PlatformAdmin" || role === "Admin") return "ಕರಾವಳಿ ಗೋ ಸೂಪರ್ ಆಡ್ಮಿನ್";
    if (role === "OrgMember") return "ಕರಾವಳಿ ಗೋ ರೆಸಾರ್ಟ್ ಮಾಲೀಕರು";
    return "ಕರಾವಳಿ ಗೋ ಗ್ರಾಹಕ";
  };

  const handleLanguageSwitch = async (nextLang: "en" | "kn") => {
    setEditLang(nextLang);
    await setLanguage(nextLang);
    if (user) {
      updateUserProfile({
        fullName: user.fullName,
        phoneNumber: user.phoneNumber,
        preferredLanguage: nextLang,
        avatarUrl: user.avatarUrl,
        gender: user.gender,
        languagesSpoken: user.languagesSpoken,
        city: user.city,
      }).catch(() => {});
    }
  };

  const openEditModal = () => {
    if (!user) return;
    setEditName(user.fullName || "");
    setEditPhone(user.phoneNumber || "");
    setEditAvatarUrl(user.avatarUrl || "");
    setEditGender(user.gender || "");
    setEditLanguagesSpoken(
      user.languagesSpoken || (language === "kn" ? "Kannada" : "English")
    );
    setEditCity(user.city || "");
    setEditLang(language);
    setShowPhotoUrlInput(false);
    setPickerType(null);
    setModalAvatarFailed(false);
    setEditError("");
    setEditOpen(true);
  };

  const handlePickWebAvatar = () => {
    if (Platform.OS !== "web" || typeof document === "undefined") {
      setShowPhotoUrlInput(true);
      return;
    }

    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp,image/*";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : "";
        if (!result) return;
        const imgEl = new window.Image();
        imgEl.onload = () => {
          const maxSize = 256;
          const scale = Math.min(1, maxSize / Math.max(imgEl.width || 1, imgEl.height || 1));
          const w = Math.max(1, Math.round((imgEl.width || maxSize) * scale));
          const h = Math.max(1, Math.round((imgEl.height || maxSize) * scale));
          const canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(imgEl, 0, 0, w, h);
            const compressed = canvas.toDataURL("image/jpeg", 0.82);
            setModalAvatarFailed(false);
            setEditAvatarUrl(compressed);
          } else {
            setModalAvatarFailed(false);
            setEditAvatarUrl(result);
          }
        };
        imgEl.onerror = () => {
          setEditError(isKn ? "ಚಿತ್ರವನ್ನು ಓದಲಾಗಲಿಲ್ಲ." : "Could not read selected image.");
        };
        imgEl.src = result;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleSaveProfile = async () => {
    const trimmedName = editName.trim();
    if (!trimmedName) {
      setEditError(isKn ? "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರನ್ನು ನಮೂದಿಸಿ." : "Please enter your full name.");
      return;
    }
    setSavingProfile(true);
    setEditError("");
    try {
      await updateUserProfile({
        fullName: trimmedName,
        phoneNumber: editPhone.trim() || undefined,
        preferredLanguage: editLang,
        avatarUrl: editAvatarUrl.trim(),
        gender: editGender.trim() || undefined,
        languagesSpoken: editLanguagesSpoken.trim() || undefined,
        city: editCity.trim() || undefined,
      });
      await setLanguage(editLang);
      setEditOpen(false);
    } catch (err: any) {
      setEditError(
        err?.message || (isKn ? "ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ." : "Unable to update profile right now.")
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleLogout = async () => {
    if (Platform.OS === "web") {
      const confirmed =
        typeof window !== "undefined" && typeof window.confirm === "function"
          ? window.confirm("Are you sure you want to sign out of Karavali Go?")
          : true;
      if (confirmed) {
        await logout();
      }
      return;
    }

    Alert.alert("Sign Out", "Are you sure you want to sign out of Karavali Go?", [
      { text: "Cancel", style: "cancel" },
      { text: "Sign Out", style: "destructive", onPress: () => void logout() },
    ]);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={{ paddingBottom: 36 }}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <View style={styles.avatar}>
          {user?.avatarUrl && !avatarImgFailed ? (
            <Image
              source={{ uri: user.avatarUrl }}
              style={styles.avatarImg}
              onError={() => setAvatarImgFailed(true)}
            />
          ) : (
            <UserIcon size={28} color={Theme.colors.forestDeep} />
          )}
        </View>
        {user ? (
          <>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.name} numberOfLines={1}>
                {user.fullName}
              </Text>
              <Text style={styles.email} numberOfLines={1}>
                {user.email}
              </Text>
              {user.phoneNumber ? (
                <Text style={styles.phone} numberOfLines={1}>
                  {user.phoneNumber}
                </Text>
              ) : null}
              <View style={styles.rolePill}>
                <Text style={styles.roleText}>{roleLabel(user.role)}</Text>
              </View>
            </View>
            <Pressable
              onPress={openEditModal}
              style={styles.editHeaderBtn}
              hitSlop={8}
              accessibilityLabel={isKn ? "ಪ್ರೊಫೈಲ್ ತಿದ್ದು" : "Edit Profile"}
            >
              <Pencil size={13} color={Theme.colors.forestDeep} />
              <Text style={styles.editHeaderBtnText}>{isKn ? "ತಿದ್ದು" : "Edit"}</Text>
            </Pressable>
          </>
        ) : (
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{isKn ? "ಅತಿಥಿ ಪ್ರವಾಸಿ" : "Guest Explorer"}</Text>
            <Text style={styles.email}>
              {isKn
                ? "ಬುಕಿಂಗ್, ವಿಚಾರಣೆ ಮತ್ತು ಇಷ್ಟಪಟ್ಟ ತಾಣಗಳನ್ನು ಉಳಿಸಲು ಸೈನ್ ಇನ್ ಮಾಡಿ"
                : "Sign in to sync bookings, enquiries & wishlist"}
            </Text>
            <Pressable onPress={() => router.push("/auth")} style={styles.signInBtn}>
              <LogIn size={14} color={Theme.colors.forestDeep} />
              <Text style={styles.signInBtnText}>{t.nav.signIn}</Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Language Switcher */}
      <View style={containerStyle}>
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <View style={styles.rowLeft}>
            <Globe size={18} color={Theme.colors.forestDeep} style={{ flexShrink: 0 }} />
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.rowTitle}>
                {isKn ? "ಭಾಷೆ / App Language" : "App Language / ಭಾಷೆ"}
              </Text>
              <Text style={styles.rowSub}>
                {isKn
                  ? "ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡದ ನಡುವೆ ಬದಲಿಸಿ"
                  : "Switch between English & Kannada"}
              </Text>
            </View>
          </View>
          <View style={styles.langToggle}>
            <Pressable
              onPress={() => void handleLanguageSwitch("en")}
              style={[styles.langBtn, language === "en" && styles.langBtnActive]}
            >
              <Text style={[styles.langBtnText, language === "en" && styles.langBtnTextActive]}>
                EN
              </Text>
            </Pressable>
            <Pressable
              onPress={() => void handleLanguageSwitch("kn")}
              style={[styles.langBtn, language === "kn" && styles.langBtnActive]}
            >
              <Text style={[styles.langBtnText, language === "kn" && styles.langBtnTextActive]}>
                ಕನ್ನಡ
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Super Admin Portal Shortcut */}
      {user && (user.role === "PlatformAdmin" || (user.role as string) === "Admin") && (
        <>
          <Text style={styles.sectionLabel}>
            {isKn ? "ನಿರ್ವಹಣೆ" : "Administration"}
          </Text>
          <View style={styles.card}>
            <Pressable onPress={() => router.push("/admin")} style={styles.menuItem}>
              <View style={styles.rowLeft}>
                <ShieldCheck size={18} color={Theme.colors.forestDeep} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>
                    {isKn ? "ಸೂಪರ್ ಆಡ್ಮಿನ್ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ" : "Open Super Admin Portal"}
                  </Text>
                  <Text style={styles.rowSub}>
                    {isKn
                      ? "ತಾಣಗಳು, ಬುಕಿಂಗ್, ಮಾಲೀಕರ ಪರಿಶೀಲನೆ ಮತ್ತು ಲಾಗ್‌ಗಳನ್ನು ನಿರ್ವಹಿಸಿ"
                      : "Moderate properties, manage bookings, verify hosts & inspect audit logs"}
                  </Text>
                </View>
              </View>
              <ChevronRight size={18} color={Theme.colors.forestDeep} />
            </Pressable>
          </View>
        </>
      )}

      {/* Resort Owner Portal Shortcut (ONLY visible to Resort Owners) */}
      {user &&
        user.role !== "PlatformAdmin" &&
        (user.role as string) !== "Admin" &&
        (user.role === "OrgMember" || (user.memberships && user.memberships.length > 0)) && (
          <>
            <Text style={styles.sectionLabel}>
              {isKn ? "ರೆಸಾರ್ಟ್ ಮಾಲೀಕರ ಪೋರ್ಟಲ್" : "Resort Host Portal"}
            </Text>
            <View style={styles.card}>
              <Pressable onPress={() => router.push("/owner")} style={styles.menuItem}>
                <View style={styles.rowLeft}>
                  <Building2 size={18} color={Theme.colors.forestDeep} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>
                      {isKn ? "ರೆಸಾರ್ಟ್ ಮಾಲೀಕರ ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ" : "Open Resort Owner Portal"}
                    </Text>
                    <Text style={styles.rowSub}>
                      {isKn
                        ? "ನಿಮ್ಮ ರೆಸಾರ್ಟ್, ಫೋಟೋಗಳು, ಬುಕಿಂಗ್ ಮತ್ತು ಆದಾಯವನ್ನು ನಿರ್ವಹಿಸಿ"
                        : "Manage your resorts, photos, guest bookings & private revenue"}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color={Theme.colors.forestDeep} />
              </Pressable>
            </View>
          </>
        )}

      {/* Traveler Tools */}
      <Text style={styles.sectionLabel}>
        {isKn ? "ಪ್ರವಾಸಿ ಸೇವೆಗಳು" : "Traveler Services"}
      </Text>
      <View style={styles.card}>
        <Pressable onPress={() => router.push("/wallet")} style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <Wallet size={18} color={Theme.colors.forestEvergreen} />
            <Text style={styles.rowTitle}>
              {isKn ? "ಕರಾವಳಿ ಗೋ ಟ್ರಾವೆಲ್ ವಾಲೆಟ್" : "KaravaliGo Travel Wallet"}
            </Text>
          </View>
          <ChevronRight size={18} color={Theme.colors.slateMuted} />
        </Pressable>

        <View style={styles.divider} />

        <Pressable onPress={() => router.push("/enquiries")} style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <MessageSquare size={18} color={Theme.colors.forestEvergreen} />
            <Text style={styles.rowTitle}>{t.nav.enquiries}</Text>
          </View>
          <ChevronRight size={18} color={Theme.colors.slateMuted} />
        </Pressable>

        <View style={styles.divider} />

        <Pressable onPress={() => router.push("/notifications")} style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <Bell size={18} color={Theme.colors.forestEvergreen} />
            <Text style={styles.rowTitle}>{t.nav.notifications}</Text>
          </View>
          <ChevronRight size={18} color={Theme.colors.slateMuted} />
        </Pressable>
      </View>

      {/* About & Policies */}
      <Text style={styles.sectionLabel}>
        {isKn ? "ವೇದಿಕೆ ಮಾಹಿತಿ" : "Platform Info"}
      </Text>
      <View style={styles.card}>
        <View style={styles.menuItem}>
          <View style={styles.rowLeft}>
            <Shield size={18} color={Theme.colors.forestEvergreen} />
            <View style={{ flex: 1 }}>
              <Text style={styles.rowTitle}>
                {isKn ? "ಕರಾವಳಿ ಗೋ ನೇರ ಆತಿಥೇಯ ಭರವಸೆ" : "KaravaliGo Direct Host Guarantee"}
              </Text>
              <Text style={styles.rowSub}>
                {isKn
                  ? "ಜೋಯಿಡಾ, ದಾಂಡೇಲಿ, ಶಿರಸಿ, ಗೋಕರ್ಣ ಮತ್ತು ಕಾರವಾರದ ಪರಿಶೀಲಿತ ತಾಣಗಳು · ಸಹಾಯವಾಣಿ: +91 (08283) 244 890"
                  : "100% verified eco-stays in Joida, Dandeli, Sirsi, Gokarna & Karwar · Helpline: +91 (08283) 244 890"}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {user && (
        <Pressable onPress={handleLogout} style={styles.logoutBtn}>
          <LogOut size={16} color={Theme.colors.danger} />
          <Text style={styles.logoutText}>{t.nav.signOut}</Text>
        </Pressable>
      )}
      </View>

      <Modal
        visible={editOpen}
        animationType="slide"
        onRequestClose={() => {
          if (!savingProfile) setEditOpen(false);
        }}
      >
        <View style={[styles.editPageRoot, { paddingTop: insets.top }]}>
          <View style={styles.editTopBar}>
            <Pressable
              onPress={() => {
                if (!savingProfile) setEditOpen(false);
              }}
              hitSlop={10}
              style={styles.editBackBtn}
            >
              <ArrowLeft size={20} color={Theme.colors.forestDeep} />
            </Pressable>
            <Text style={styles.editTopTitle}>
              {isKn ? "ಪ್ರೊಫೈಲ್ ಮಾಹಿತಿ ಸಂಪಾದಿಸಿ" : "EDIT PROFILE INFORMATION"}
            </Text>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={styles.editScrollBody}
            showsVerticalScrollIndicator={false}
          >
            {/* Centered Circular Avatar + ADD PICTURE (matches reference layout) */}
            <View style={styles.editAvatarCenter}>
              <Pressable onPress={handlePickWebAvatar} style={styles.editAvatarCircle}>
                {editAvatarUrl.trim() && !modalAvatarFailed ? (
                  <Image
                    source={{ uri: editAvatarUrl.trim() }}
                    style={styles.avatarImg}
                    onError={() => setModalAvatarFailed(true)}
                  />
                ) : (
                  <UserIcon size={40} color={Theme.colors.forestEvergreen} />
                )}
              </Pressable>

              <View style={styles.editPicLinksRow}>
                <Pressable onPress={handlePickWebAvatar} style={styles.addPicBtn}>
                  <Camera size={14} color={Theme.colors.forestDeep} />
                  <Text style={styles.addPicBtnText}>
                    {editAvatarUrl.trim()
                      ? isKn
                        ? "ಚಿತ್ರ ಬದಲಿಸಿ"
                        : "CHANGE PICTURE"
                      : isKn
                      ? "ಚಿತ್ರ ಸೇರಿಸಿ"
                      : "ADD PICTURE"}
                  </Text>
                </Pressable>

                {editAvatarUrl.trim() ? (
                  <Pressable
                    onPress={() => {
                      setEditAvatarUrl("");
                      setModalAvatarFailed(false);
                    }}
                    style={styles.removePicLink}
                  >
                    <Trash2 size={13} color={Theme.colors.danger} />
                    <Text style={styles.removePicText}>
                      {isKn ? "ತೆಗೆದುಹಾಕಿ" : "Remove"}
                    </Text>
                  </Pressable>
                ) : null}
              </View>

              {(showPhotoUrlInput || Platform.OS !== "web") && (
                <TextInput
                  value={editAvatarUrl}
                  onChangeText={(val) => {
                    setModalAvatarFailed(false);
                    setEditAvatarUrl(val);
                  }}
                  placeholder={isKn ? "ಚಿತ್ರದ URL ಅಂಟಿಸಿ (ಐಚ್ಛಿಕ)" : "Paste photo URL (optional)"}
                  placeholderTextColor={Theme.colors.slateMuted}
                  autoCapitalize="none"
                  style={styles.urlInlineInput}
                />
              )}
            </View>

            {/* Underlined Clean Form Fields */}
            <View style={styles.underlineFieldGroup}>
              <Text style={styles.underlineLabel}>
                {isKn ? "ಪೂರ್ಣ ಹೆಸರು *" : "Full Name *"}
              </Text>
              <TextInput
                value={editName}
                onChangeText={setEditName}
                placeholder={isKn ? "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು" : "Enter full name"}
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.underlineInput}
              />
            </View>

            <View style={styles.underlineFieldGroup}>
              <Text style={styles.underlineLabel}>
                {isKn ? "ಫೋನ್ ಸಂಖ್ಯೆ *" : "Phone Number *"}
              </Text>
              <TextInput
                value={editPhone}
                onChangeText={setEditPhone}
                placeholder="+91 98765 43210"
                placeholderTextColor={Theme.colors.slateMuted}
                keyboardType="phone-pad"
                style={styles.underlineInput}
              />
            </View>

            <View style={styles.underlineFieldGroup}>
              <Text style={styles.underlineLabel}>
                {isKn ? "ಇಮೇಲ್ ಐಡಿ *" : "Email ID *"}
              </Text>
              <View style={styles.underlineReadOnly}>
                <Text style={styles.underlineReadOnlyText} numberOfLines={1}>
                  {user?.email || ""}
                </Text>
              </View>
            </View>

            <Pressable
              onPress={() => setPickerType(pickerType === "gender" ? null : "gender")}
              style={styles.underlineFieldGroup}
            >
              <Text style={styles.underlineLabel}>
                {isKn ? "ಲಿಂಗ" : "Gender"}
              </Text>
              <View style={styles.underlineSelectRow}>
                <Text
                  style={[
                    styles.underlineSelectVal,
                    !editGender && { color: Theme.colors.slateMuted },
                  ]}
                >
                  {editGender
                    ? isKn
                      ? GENDER_OPTIONS.find((g) => g.value === editGender)?.kn || editGender
                      : editGender
                    : isKn
                    ? "ಆಯ್ಕೆಮಾಡಿ"
                    : "Select gender"}
                </Text>
                <ChevronDown size={18} color={Theme.colors.forestDeep} />
              </View>
            </Pressable>

            {pickerType === "gender" && (
              <View style={styles.inlineDropdownBox}>
                {GENDER_OPTIONS.map((opt) => {
                  const selected = editGender === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => {
                        setEditGender(opt.value);
                        setPickerType(null);
                      }}
                      style={[styles.inlineOption, selected && styles.inlineOptionActive]}
                    >
                      <Text
                        style={[
                          styles.inlineOptionText,
                          selected && styles.inlineOptionTextActive,
                        ]}
                      >
                        {isKn ? opt.kn : opt.en}
                      </Text>
                      {selected && <Check size={15} color={Theme.colors.forestDeep} />}
                    </Pressable>
                  );
                })}
              </View>
            )}

            <Pressable
              onPress={() => setPickerType(pickerType === "lang" ? null : "lang")}
              style={styles.underlineFieldGroup}
            >
              <Text style={styles.underlineLabel}>
                {isKn ? "ಮಾತನಾಡುವ ಭಾಷೆಗಳು *" : "Languages Spoken *"}
              </Text>
              <View style={styles.underlineSelectRow}>
                <Text style={styles.underlineSelectVal}>
                  {isKn
                    ? SPOKEN_LANGUAGE_OPTIONS.find((l) => l.value === editLanguagesSpoken)?.kn ||
                      editLanguagesSpoken
                    : SPOKEN_LANGUAGE_OPTIONS.find((l) => l.value === editLanguagesSpoken)?.en ||
                      editLanguagesSpoken}
                </Text>
                <ChevronDown size={18} color={Theme.colors.forestDeep} />
              </View>
            </Pressable>

            {pickerType === "lang" && (
              <View style={styles.inlineDropdownBox}>
                {SPOKEN_LANGUAGE_OPTIONS.map((opt) => {
                  const selected = editLanguagesSpoken === opt.value;
                  return (
                    <Pressable
                      key={opt.value}
                      onPress={() => {
                        setEditLanguagesSpoken(opt.value);
                        void handleLanguageSwitch(opt.appLang);
                        setPickerType(null);
                      }}
                      style={[styles.inlineOption, selected && styles.inlineOptionActive]}
                    >
                      <Text
                        style={[
                          styles.inlineOptionText,
                          selected && styles.inlineOptionTextActive,
                        ]}
                      >
                        {isKn ? opt.kn : opt.en}
                      </Text>
                      {selected && <Check size={15} color={Theme.colors.forestDeep} />}
                    </Pressable>
                  );
                })}
              </View>
            )}

            <View style={styles.underlineFieldGroup}>
              <Text style={styles.underlineLabel}>
                {isKn ? "ನಗರ / ಊರು (ಐಚ್ಛಿಕ)" : "City / Hometown"}
              </Text>
              <TextInput
                value={editCity}
                onChangeText={setEditCity}
                placeholder={isKn ? "ಉದಾ. ಕಾರವಾರ, ದಾಂಡೇಲಿ, ಶಿರಸಿ" : "e.g. Karwar, Dandeli, Sirsi"}
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.underlineInput}
              />
            </View>

            {editError ? <Text style={styles.errorText}>{editError}</Text> : null}
          </ScrollView>

          <View style={[styles.editFooterBar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
            <Pressable
              onPress={handleSaveProfile}
              disabled={savingProfile}
              style={styles.fullWidthSaveBtn}
            >
              {savingProfile ? (
                <ActivityIndicator size="small" color={Theme.colors.white} />
              ) : (
                <Text style={styles.fullWidthSaveText}>
                  {isKn ? "ಉಳಿಸಿ" : "Save"}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Theme.colors.warmIvory,
  },
  header: {
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 20,
    paddingBottom: 22,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  avatar: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: Theme.colors.mintFresh,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    borderRadius: 999,
  },
  avatarEditRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 4,
  },
  modalAvatarPreview: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarActionBtns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  avatarUploadBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
  },
  avatarUploadText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.white,
  },
  avatarRemoveBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.dangerBg,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  avatarRemoveText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.danger,
  },
  smallUrlInput: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 12,
    color: Theme.colors.charcoal,
  },
  name: {
    fontSize: 19,
    fontWeight: "800",
    color: Theme.colors.white,
  },
  email: {
    fontSize: 12,
    color: Theme.colors.mutedSage,
    marginTop: 2,
  },
  phone: {
    fontSize: 11.5,
    color: Theme.colors.mintMuted,
    marginTop: 2,
  },
  editHeaderBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
    flexShrink: 0,
  },
  editHeaderBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  rolePill: {
    alignSelf: "flex-start",
    marginTop: 6,
    backgroundColor: Theme.colors.forestEvergreen,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Theme.radius.full,
  },
  roleText: {
    color: Theme.colors.mintFresh,
    fontSize: 10,
    fontWeight: "800",
  },
  signInBtn: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
    backgroundColor: Theme.colors.mintFresh,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
  },
  signInBtnText: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: Theme.colors.slateMuted,
    textTransform: "uppercase",
    letterSpacing: 0.7,
    marginHorizontal: 18,
    marginTop: 18,
    marginBottom: 8,
  },
  card: {
    backgroundColor: Theme.colors.white,
    marginHorizontal: 16,
    marginTop: 14,
    borderRadius: Theme.radius.lg,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  cardRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    gap: 10,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    minWidth: 0,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: Theme.colors.charcoal,
  },
  rowSub: {
    fontSize: 12,
    color: Theme.colors.slateMuted,
    marginTop: 2,
    lineHeight: 17,
  },
  divider: {
    height: 1,
    backgroundColor: Theme.colors.sandLight,
  },
  langToggle: {
    flexDirection: "row",
    flexShrink: 0,
    backgroundColor: Theme.colors.mutedSage,
    borderRadius: Theme.radius.sm,
    padding: 3,
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  langBtnActive: {
    backgroundColor: Theme.colors.forestDeep,
  },
  langBtnText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.forestDeep,
  },
  langBtnTextActive: {
    color: Theme.colors.white,
  },
  logoutBtn: {
    marginHorizontal: 16,
    marginTop: 22,
    backgroundColor: Theme.colors.dangerBg,
    borderRadius: Theme.radius.md,
    paddingVertical: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "800",
    color: Theme.colors.danger,
  },
  editPageRoot: {
    flex: 1,
    backgroundColor: Theme.colors.white,
  },
  editTopBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
  },
  editBackBtn: {
    padding: 4,
  },
  editTopTitle: {
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.7,
    color: Theme.colors.charcoal,
  },
  editScrollBody: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 28,
  },
  editAvatarCenter: {
    alignItems: "center",
    marginBottom: 22,
  },
  editAvatarCircle: {
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: Theme.colors.mutedSage,
    borderWidth: 1.5,
    borderColor: Theme.colors.sageBorder,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  editPicLinksRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
  },
  addPicBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Theme.colors.mutedSage,
  },
  addPicBtnText: {
    fontSize: 12.5,
    fontWeight: "800",
    letterSpacing: 0.6,
    color: Theme.colors.forestDeep,
  },
  removePicLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: Theme.colors.dangerBg,
  },
  removePicText: {
    fontSize: 12,
    fontWeight: "700",
    color: Theme.colors.danger,
  },
  urlInlineInput: {
    width: "100%",
    marginTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    paddingVertical: 8,
    fontSize: 13.5,
    color: Theme.colors.charcoal,
  },
  underlineFieldGroup: {
    marginBottom: 18,
  },
  underlineLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: Theme.colors.slateMuted,
    marginBottom: 4,
  },
  underlineInput: {
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    paddingVertical: 8,
    fontSize: 15,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  underlineReadOnly: {
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    paddingVertical: 9,
  },
  underlineReadOnlyText: {
    fontSize: 15,
    fontWeight: "500",
    color: Theme.colors.slateMuted,
  },
  underlineSelectRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    paddingVertical: 9,
  },
  underlineSelectVal: {
    fontSize: 15,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  inlineDropdownBox: {
    backgroundColor: Theme.colors.warmIvory,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: 12,
    padding: 6,
    marginTop: -10,
    marginBottom: 16,
    gap: 2,
  },
  inlineOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  inlineOptionActive: {
    backgroundColor: Theme.colors.mutedSage,
  },
  inlineOptionText: {
    fontSize: 14,
    fontWeight: "600",
    color: Theme.colors.charcoal,
  },
  inlineOptionTextActive: {
    fontWeight: "800",
    color: Theme.colors.forestDeep,
  },
  errorText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: Theme.colors.danger,
    marginTop: 4,
  },
  editFooterBar: {
    width: "100%",
    maxWidth: 560,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
  },
  fullWidthSaveBtn: {
    width: "100%",
    backgroundColor: Theme.colors.forestDeep,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  fullWidthSaveText: {
    fontSize: 15,
    fontWeight: "800",
    color: Theme.colors.white,
  },
});
