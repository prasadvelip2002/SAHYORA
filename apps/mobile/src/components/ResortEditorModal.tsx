import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import {
  ChevronLeft,
  ChevronRight,
  Link2,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react-native";
import { Theme } from "../constants/theme";
import { Category, Destination } from "../types";
import { showAlert } from "../lib/crossAlert";
import {
  AdminOrgItem,
  addOwnerUnit,
  createAdminProperty,
  createOwnerProperty,
  getAdminPropertyDetail,
  getOwnerPropertyDetail,
  importPropertyPreviewMobile,
  updateAdminProperty,
  updateOwnerProperty,
  uploadPropertyImageMobile,
} from "../lib/api";

interface ResortEditorModalProps {
  visible: boolean;
  mode: "admin" | "owner";
  propertyId: string | null;
  destinations: Destination[];
  categories: Category[];
  organizations?: AdminOrgItem[];
  onClose: () => void;
  onSaved: () => Promise<void> | void;
}

export function ResortEditorModal({
  visible,
  mode,
  propertyId,
  destinations,
  categories,
  organizations = [],
  onClose,
  onSaved,
}: ResortEditorModalProps) {
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [organizationId, setOrganizationId] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [officialWebsiteUrl, setOfficialWebsiteUrl] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [amenitiesInput, setAmenitiesInput] = useState(
    "WiFi, Homecooked Meals, Campfire, Hot Water"
  );
  const [isInstantBookable, setIsInstantBookable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [unitName, setUnitName] = useState("Deluxe Sanctuary Cottage");
  const [nightlyRate, setNightlyRate] = useState("3500");

  const [importMapsUrl, setImportMapsUrl] = useState("");
  const [importWebsiteUrl, setImportWebsiteUrl] = useState("");
  const [importAuthorized, setImportAuthorized] = useState(true);
  const [photos, setPhotos] = useState<string[]>([]);
  const [manualPhotoUrl, setManualPhotoUrl] = useState("");

  useEffect(() => {
    if (!visible) return;
    setName("");
    setTagline("");
    setDescription("");
    setAddressLine("");
    setLatitude("");
    setLongitude("");
    setOfficialWebsiteUrl("");
    setContactPhone("");
    setAmenitiesInput("WiFi, Homecooked Meals, Campfire, Hot Water");
    setIsInstantBookable(true);
    setIsFeatured(false);
    setUnitName("Deluxe Sanctuary Cottage");
    setNightlyRate("3500");
    setImportMapsUrl("");
    setImportWebsiteUrl("");
    setPhotos([]);
    setManualPhotoUrl("");
    setDestinationId(destinations[0]?.id || "");
    setCategoryId(categories[0]?.id || "");
    setOrganizationId(organizations[0]?.id || "");

    if (!propertyId) return;

    let active = true;
    setLoadingDetail(true);
    (async () => {
      try {
        const detail =
          mode === "admin"
            ? await getAdminPropertyDetail(propertyId)
            : await getOwnerPropertyDetail(propertyId);
        if (!active || !detail) return;
        setName(detail.name || "");
        setTagline(detail.tagline || "");
        setDescription(detail.description || "");
        setAddressLine(detail.addressLine || "");
        setLatitude(detail.latitude ? String(detail.latitude) : "");
        setLongitude(detail.longitude ? String(detail.longitude) : "");
        setOfficialWebsiteUrl(detail.officialWebsiteUrl || "");
        setContactPhone(detail.contactPhone || "");
        setAmenitiesInput((detail.amenities || []).join(", "));
        setIsInstantBookable(Boolean(detail.isInstantBookable));
        setIsFeatured(Boolean(detail.isFeatured));
        if (detail.destinationId) setDestinationId(detail.destinationId);
        if (detail.categoryId) setCategoryId(detail.categoryId);
        if (detail.organizationId) setOrganizationId(detail.organizationId);
        if (Array.isArray(detail.imageUrls)) setPhotos(detail.imageUrls);
      } catch (err: any) {
        if (active) showAlert("Load Failed", err?.message || "Could not load resort details.");
      } finally {
        if (active) setLoadingDetail(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [visible, propertyId, mode, destinations, categories, organizations]);

  const handleImportWebsite = async () => {
    if (!importAuthorized) {
      showAlert("Permission Required", "Confirm owner permission before importing.");
      return;
    }
    if (!importWebsiteUrl.trim() && !importMapsUrl.trim()) {
      showAlert("Missing Link", "Enter an official website URL or location link first.");
      return;
    }
    setImporting(true);
    try {
      const draft = await importPropertyPreviewMobile({
        googleMapsUrl: importMapsUrl.trim() || undefined,
        websiteUrl: importWebsiteUrl.trim() || undefined,
        ownerAuthorized: true,
      });
      if (draft.name) setName(draft.name);
      if (draft.tagline) setTagline(draft.tagline);
      if (draft.description) setDescription(draft.description);
      if (draft.addressLine) setAddressLine(draft.addressLine);
      if (draft.latitude) setLatitude(String(draft.latitude));
      if (draft.longitude) setLongitude(String(draft.longitude));
      if (draft.contactPhone) setContactPhone(draft.contactPhone);
      if (draft.officialWebsiteUrl) setOfficialWebsiteUrl(draft.officialWebsiteUrl);
      if (draft.amenities?.length) setAmenitiesInput(draft.amenities.join(", "));
      if (draft.photos?.length) {
        setPhotos((prev) => {
          const next = [...prev];
          for (const ph of draft.photos) {
            if (ph.imageUrl && !next.includes(ph.imageUrl)) next.push(ph.imageUrl);
          }
          return next;
        });
      }
      if (draft.warnings?.length) {
        showAlert("Import Notes", draft.warnings.join("\n"));
      }
    } catch (err: any) {
      showAlert("Import Failed", err?.message || "Could not fetch website metadata.");
    } finally {
      setImporting(false);
    }
  };

  const handlePickWebFiles = () => {
    if (Platform.OS !== "web" || typeof document === "undefined") {
      showAlert("Photo URL", "Paste a direct resort photo URL below on native mobile, or upload files from the web portal.");
      return;
    }
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";
    input.multiple = true;
    input.onchange = async () => {
      if (!input.files || input.files.length === 0) return;
      setUploading(true);
      try {
        for (const file of Array.from(input.files)) {
          const res = await uploadPropertyImageMobile(file);
          if (res?.imageUrl) {
            setPhotos((prev) => (prev.includes(res.imageUrl) ? prev : [...prev, res.imageUrl]));
          }
        }
      } catch (err: any) {
        showAlert("Upload Failed", err?.message || "Could not upload photo.");
      } finally {
        setUploading(false);
      }
    };
    input.click();
  };

  const handleAddManualUrl = () => {
    const clean = manualPhotoUrl.trim();
    if (!/^https?:\/\//i.test(clean)) {
      showAlert("Invalid URL", "Please enter a valid http:// or https:// image URL.");
      return;
    }
    setPhotos((prev) => (prev.includes(clean) ? prev : [...prev, clean]));
    setManualPhotoUrl("");
  };

  const handleSave = async (publishNow: boolean) => {
    if (!name.trim() || !addressLine.trim()) {
      showAlert("Required Fields", "Please enter Resort Name and Full Address.");
      return;
    }
    setSaving(true);
    try {
      const amenities = amenitiesInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const parsedLat = Number(latitude) || 0;
      const parsedLng = Number(longitude) || 0;
      const rate = Math.max(500, Number(nightlyRate) || 3500);

      if (mode === "admin") {
        const payload = {
          organizationId: organizationId || undefined,
          destinationId: destinationId || undefined,
          categoryId: categoryId || undefined,
          name: name.trim(),
          tagline: tagline.trim(),
          description: description.trim() || name.trim(),
          addressLine: addressLine.trim(),
          latitude: parsedLat,
          longitude: parsedLng,
          isInstantBookable,
          isFeatured,
          publishImmediately: publishNow,
          amenities,
          imageUrls: photos,
          officialWebsiteUrl: officialWebsiteUrl.trim() || undefined,
          contactPhone: contactPhone.trim() || undefined,
          unitName: unitName.trim() || "Deluxe Sanctuary Cottage",
          nightlyRate: rate,
        };
        if (propertyId) {
          await updateAdminProperty(propertyId, payload);
        } else {
          await createAdminProperty(payload);
        }
      } else {
        const payload = {
          destinationId: destinationId || undefined,
          categoryId: categoryId || undefined,
          name: name.trim(),
          tagline: tagline.trim(),
          description: description.trim() || name.trim(),
          addressLine: addressLine.trim(),
          latitude: parsedLat,
          longitude: parsedLng,
          checkInTime: "13:00",
          checkOutTime: "11:00",
          houseRules: "Respect nature, quiet hours after 10 PM.",
          cancellationPolicy: "Free cancellation up to 48 hours before check-in.",
          isInstantBookable,
          amenities,
          imageUrls: photos,
          officialWebsiteUrl: officialWebsiteUrl.trim() || undefined,
          contactPhone: contactPhone.trim() || undefined,
          publishImmediately: publishNow,
        };
        if (propertyId) {
          await updateOwnerProperty(propertyId, payload);
        } else {
          const created = await createOwnerProperty(payload);
          if (created?.id) {
            await addOwnerUnit(created.id, {
              name: unitName.trim() || "Deluxe Sanctuary Cottage",
              unitType: "ExclusiveUnit",
              maxGuests: 2,
              bedConfiguration: "1 King Bed",
              baseNightlyRate: rate,
              totalUnits: 1,
              amenities: ["Private Bathroom", "Linen Included"],
            });
          }
        }
      }

      await onSaved();
      onClose();
    } catch (err: any) {
      showAlert("Save Failed", err?.message || "Could not save resort details.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.sheetTitle}>
                {propertyId ? "Edit Resort Details & Photos" : "Add New Resort Sanctuary"}
              </Text>
              <Text style={styles.sheetSub}>
                {mode === "admin"
                  ? "Super Admin Resort Publisher"
                  : "Manage your own resort photos, website & pricing"}
              </Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={Theme.colors.forestDeep} />
            </Pressable>
          </View>

          {loadingDetail ? (
            <View style={{ padding: 40, alignItems: "center", gap: 10 }}>
              <ActivityIndicator size="large" color={Theme.colors.forestDeep} />
              <Text style={styles.sheetSub}>Loading resort details...</Text>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.formBody} showsVerticalScrollIndicator={false}>
              {/* Official Website & Location Link Auto-Import */}
              <View style={styles.importBox}>
                <Text style={styles.importTitle}>
                  Import Photos &amp; Info from Official Resort Website (Free)
                </Text>
                <TextInput
                  value={importWebsiteUrl}
                  onChangeText={setImportWebsiteUrl}
                  placeholder="Official Resort Website URL (https://...)"
                  placeholderTextColor={Theme.colors.slateMuted}
                  autoCapitalize="none"
                  style={styles.input}
                />
                <TextInput
                  value={importMapsUrl}
                  onChangeText={setImportMapsUrl}
                  placeholder="Location Link for Lat/Lng (Optional)"
                  placeholderTextColor={Theme.colors.slateMuted}
                  autoCapitalize="none"
                  style={styles.input}
                />
                <View style={styles.switchRow}>
                  <Switch value={importAuthorized} onValueChange={setImportAuthorized} />
                  <Text style={[styles.sheetSub, { flex: 1 }]}>
                    Owner-authorized to import public website metadata &amp; photos
                  </Text>
                </View>
                <Pressable
                  onPress={handleImportWebsite}
                  disabled={importing}
                  style={styles.importBtn}
                >
                  {importing ? (
                    <ActivityIndicator size="small" color={Theme.colors.white} />
                  ) : (
                    <Link2 size={14} color={Theme.colors.white} />
                  )}
                  <Text style={styles.importBtnText}>
                    {importing ? "Importing..." : "Import Draft & Photos"}
                  </Text>
                </Pressable>
              </View>

              {mode === "admin" && organizations.length > 0 && (
                <>
                  <Text style={styles.label}>Assign Host Organization</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                    {organizations.map((org) => {
                      const active = organizationId === org.id;
                      return (
                        <Pressable
                          key={org.id}
                          onPress={() => setOrganizationId(org.id)}
                          style={[styles.chip, active && styles.chipActive]}
                        >
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>
                            {org.name}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </ScrollView>
                </>
              )}

              <Text style={styles.label}>Destination Hub *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {destinations.map((d) => {
                  const active = destinationId === d.id;
                  return (
                    <Pressable
                      key={d.id}
                      onPress={() => setDestinationId(d.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {d.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={styles.label}>Category *</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
                {categories.map((c) => {
                  const active = categoryId === c.id;
                  return (
                    <Pressable
                      key={c.id}
                      onPress={() => setCategoryId(c.id)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && styles.chipTextActive]}>
                        {c.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>

              <Text style={styles.label}>Resort Name *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Kali Riverfront Sanctuary"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.label}>Tagline</Text>
              <TextInput
                value={tagline}
                onChangeText={setTagline}
                placeholder="Short highlight for resort cards"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <Text style={styles.label}>Description</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                placeholder="Describe accommodations, nature surroundings, and hospitality..."
                placeholderTextColor={Theme.colors.slateMuted}
                style={[styles.input, { minHeight: 76, textAlignVertical: "top" }]}
              />

              <Text style={styles.label}>Full Address *</Text>
              <TextInput
                value={addressLine}
                onChangeText={setAddressLine}
                placeholder="Village, Taluk, District, PIN"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              <View style={styles.twoCol}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Latitude</Text>
                  <TextInput
                    value={latitude}
                    onChangeText={setLatitude}
                    placeholder="14.8190"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Longitude</Text>
                  <TextInput
                    value={longitude}
                    onChangeText={setLongitude}
                    placeholder="74.0850"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={styles.input}
                  />
                </View>
              </View>

              <View style={styles.twoCol}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Official Website</Text>
                  <TextInput
                    value={officialWebsiteUrl}
                    onChangeText={setOfficialWebsiteUrl}
                    placeholder="https://your-resort.in"
                    autoCapitalize="none"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>Contact Phone</Text>
                  <TextInput
                    value={contactPhone}
                    onChangeText={setContactPhone}
                    placeholder="+91 98..."
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={styles.input}
                  />
                </View>
              </View>

              {!propertyId && (
                <View style={styles.twoCol}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Primary Room / Cottage</Text>
                    <TextInput
                      value={unitName}
                      onChangeText={setUnitName}
                      placeholder="Deluxe Cottage"
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={styles.input}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.label}>Nightly Rate (₹)</Text>
                    <TextInput
                      value={nightlyRate}
                      onChangeText={setNightlyRate}
                      keyboardType="numeric"
                      placeholder="3500"
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={styles.input}
                    />
                  </View>
                </View>
              )}

              <Text style={styles.label}>Amenities (comma-separated)</Text>
              <TextInput
                value={amenitiesInput}
                onChangeText={setAmenitiesInput}
                placeholder="WiFi, Campfire, River View"
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

              {/* Multi-Photo Upload + Cover + Reorder + Delete */}
              <View style={styles.importBox}>
                <View style={styles.photoTop}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.importTitle}>Real Resort Photos ({photos.length})</Text>
                    <Text style={styles.sheetSub}>
                      Photo #1 is the resort card Cover image. Reorder or delete anytime.
                    </Text>
                  </View>
                  <Pressable onPress={handlePickWebFiles} disabled={uploading} style={styles.importBtn}>
                    {uploading ? (
                      <ActivityIndicator size="small" color={Theme.colors.white} />
                    ) : (
                      <Upload size={13} color={Theme.colors.white} />
                    )}
                    <Text style={styles.importBtnText}>
                      {uploading ? "Uploading..." : "Upload Photos"}
                    </Text>
                  </Pressable>
                </View>

                {photos.length > 0 && (
                  <View style={styles.photoGrid}>
                    {photos.map((url, idx) => (
                      <View key={`${url}-${idx}`} style={[styles.photoTile, idx === 0 && styles.photoTileCover]}>
                        <Image source={{ uri: url }} style={styles.photoImg} resizeMode="cover" />
                        <View style={styles.photoControls}>
                          {idx === 0 ? (
                            <View style={styles.coverPill}>
                              <Star size={10} color={Theme.colors.mintFresh} fill={Theme.colors.mintFresh} />
                              <Text style={styles.coverPillText}>Cover</Text>
                            </View>
                          ) : (
                            <Pressable
                              onPress={() =>
                                setPhotos((prev) => [prev[idx], ...prev.filter((_, i) => i !== idx)])
                              }
                              style={styles.miniBtn}
                            >
                              <Text style={styles.miniBtnText}>Set Cover</Text>
                            </Pressable>
                          )}

                          <View style={{ flexDirection: "row", gap: 4 }}>
                            <Pressable
                              disabled={idx === 0}
                              onPress={() =>
                                setPhotos((prev) => {
                                  if (idx <= 0) return prev;
                                  const next = [...prev];
                                  [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                  return next;
                                })
                              }
                              style={[styles.miniBtn, idx === 0 && { opacity: 0.35 }]}
                            >
                              <ChevronLeft size={12} color={Theme.colors.forestDeep} />
                            </Pressable>
                            <Pressable
                              disabled={idx === photos.length - 1}
                              onPress={() =>
                                setPhotos((prev) => {
                                  if (idx >= prev.length - 1) return prev;
                                  const next = [...prev];
                                  [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                  return next;
                                })
                              }
                              style={[styles.miniBtn, idx === photos.length - 1 && { opacity: 0.35 }]}
                            >
                              <ChevronRight size={12} color={Theme.colors.forestDeep} />
                            </Pressable>
                            <Pressable
                              onPress={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                              style={[styles.miniBtn, { backgroundColor: Theme.colors.dangerBg }]}
                            >
                              <Trash2 size={12} color={Theme.colors.danger} />
                            </Pressable>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                <View style={styles.twoCol}>
                  <TextInput
                    value={manualPhotoUrl}
                    onChangeText={setManualPhotoUrl}
                    placeholder="Or paste official photo URL (https://...)"
                    autoCapitalize="none"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={[styles.input, { flex: 1 }]}
                  />
                  <Pressable onPress={handleAddManualUrl} style={styles.addUrlBtn}>
                    <Text style={styles.addUrlText}>Add URL</Text>
                  </Pressable>
                </View>
              </View>

              <View style={styles.switchRow}>
                <Switch value={isInstantBookable} onValueChange={setIsInstantBookable} />
                <Text style={styles.label}>Instant Booking Enabled</Text>
              </View>

              {mode === "admin" && (
                <View style={styles.switchRow}>
                  <Switch value={isFeatured} onValueChange={setIsFeatured} />
                  <Text style={styles.label}>Feature on Home Showcase</Text>
                </View>
              )}

              <View style={styles.footerActions}>
                <Pressable
                  disabled={saving}
                  onPress={() => void handleSave(false)}
                  style={styles.draftBtn}
                >
                  <Text style={styles.draftBtnText}>Save Draft</Text>
                </Pressable>
                <Pressable
                  disabled={saving}
                  onPress={() => void handleSave(true)}
                  style={styles.publishBtn}
                >
                  {saving && <ActivityIndicator size="small" color={Theme.colors.white} />}
                  <Text style={styles.publishBtnText}>
                    {propertyId ? "Save & Publish" : "Create & Publish Resort"}
                  </Text>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(10, 27, 20, 0.55)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  sheet: {
    width: "100%",
    maxWidth: 640,
    maxHeight: "92%",
    backgroundColor: Theme.colors.white,
    borderRadius: Theme.radius.lg,
    overflow: "hidden",
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.warmIvory,
  },
  sheetTitle: { fontSize: 17, fontWeight: "800", color: Theme.colors.forestDeep },
  sheetSub: { fontSize: 11.5, color: Theme.colors.slateMuted, marginTop: 2 },
  closeBtn: { padding: 6, borderRadius: 999, backgroundColor: Theme.colors.mutedSage },
  formBody: { padding: 16, gap: 10 },
  importBox: {
    backgroundColor: "#F3FAF6",
    borderWidth: 1,
    borderColor: "#CBE6D6",
    borderRadius: Theme.radius.md,
    padding: 12,
    gap: 8,
  },
  importTitle: { fontSize: 12.5, fontWeight: "800", color: Theme.colors.forestDeep },
  importBtn: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Theme.radius.full,
  },
  importBtnText: { fontSize: 11.5, fontWeight: "700", color: Theme.colors.white },
  label: { fontSize: 12, fontWeight: "700", color: Theme.colors.charcoal },
  input: {
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    borderRadius: Theme.radius.sm,
    backgroundColor: Theme.colors.white,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 13,
    color: Theme.colors.charcoal,
  },
  twoCol: { flexDirection: "row", gap: 10, alignItems: "center" },
  chipRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
  },
  chipActive: { backgroundColor: Theme.colors.forestDeep, borderColor: Theme.colors.forestDeep },
  chipText: { fontSize: 12, fontWeight: "700", color: Theme.colors.forestDeep },
  chipTextActive: { color: Theme.colors.white },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  photoTop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", gap: 8 },
  photoGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  photoTile: {
    width: 165,
    borderRadius: Theme.radius.sm,
    borderWidth: 1,
    borderColor: Theme.colors.sageBorder,
    backgroundColor: Theme.colors.white,
    overflow: "hidden",
  },
  photoTileCover: { borderColor: Theme.colors.forestDeep, borderWidth: 2 },
  photoImg: { width: "100%", height: 90, backgroundColor: Theme.colors.mutedSage },
  photoControls: {
    padding: 6,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 4,
  },
  coverPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 999,
  },
  coverPillText: { fontSize: 9.5, fontWeight: "800", color: Theme.colors.mintFresh },
  miniBtn: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: Theme.colors.mutedSage,
  },
  miniBtnText: { fontSize: 10, fontWeight: "700", color: Theme.colors.forestDeep },
  addUrlBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: Theme.radius.sm,
    borderWidth: 1,
    borderColor: Theme.colors.forestDeep,
  },
  addUrlText: { fontSize: 12, fontWeight: "800", color: Theme.colors.forestDeep },
  footerActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
    paddingBottom: 8,
  },
  draftBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Theme.radius.full,
    borderWidth: 1,
    borderColor: Theme.colors.forestDeep,
  },
  draftBtnText: { fontSize: 12.5, fontWeight: "700", color: Theme.colors.forestDeep },
  publishBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Theme.colors.forestDeep,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: Theme.radius.full,
  },
  publishBtnText: { fontSize: 12.5, fontWeight: "800", color: Theme.colors.white },
});
