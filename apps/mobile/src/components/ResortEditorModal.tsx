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
  Plus,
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
  addAdminDestination,
  addOwnerUnit,
  createAdminProperty,
  createOwnerProperty,
  getAdminPropertyDetail,
  getOwnerPropertyDetail,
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
  onDestinationAdded?: (dest: Destination) => void;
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
  onDestinationAdded,
  onClose,
  onSaved,
}: ResortEditorModalProps) {
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [saving, setSaving] = useState(false);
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
  const [contactPhone, setContactPhone] = useState("");
  const [amenitiesInput, setAmenitiesInput] = useState(
    "WiFi, Homecooked Meals, Campfire, Hot Water"
  );
  const [isInstantBookable, setIsInstantBookable] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);
  const [unitName, setUnitName] = useState("Deluxe Sanctuary Cottage");
  const [nightlyRate, setNightlyRate] = useState("3500");

  const [photos, setPhotos] = useState<string[]>([]);
  const [manualPhotoUrl, setManualPhotoUrl] = useState("");
  const [activities, setActivities] = useState<
    { title: string; duration: string; pricePerPerson: number; description?: string; isActive: boolean }[]
  >([]);
  const [newActTitle, setNewActTitle] = useState("");
  const [newActDuration, setNewActDuration] = useState("2 Hours");
  const [newActPrice, setNewActPrice] = useState("650");
  const [newActDesc, setNewActDesc] = useState("");

  // Inline Add Destination Hub state (Super Admin)
  const [showNewDestBox, setShowNewDestBox] = useState(false);
  const [newDestName, setNewDestName] = useState("");
  const [newDestDistrict, setNewDestDistrict] = useState("Uttara Kannada");
  const [newDestDesc, setNewDestDesc] = useState("");
  const [addingDest, setAddingDest] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setDestinationId((prev) => prev || destinations[0]?.id || "");
    setCategoryId((prev) => prev || categories[0]?.id || "");
    setOrganizationId((prev) => prev || organizations[0]?.id || "");
  }, [visible, destinations, categories, organizations]);

  useEffect(() => {
    if (!visible) return;
    setName("");
    setTagline("");
    setDescription("");
    setAddressLine("");
    setLatitude("");
    setLongitude("");
    setContactPhone("");
    setAmenitiesInput("WiFi, Homecooked Meals, Campfire, Hot Water");
    setIsInstantBookable(true);
    setIsFeatured(false);
    setUnitName("Deluxe Sanctuary Cottage");
    setNightlyRate("3500");
    setPhotos([]);
    setManualPhotoUrl("");
    setActivities([]);
    setNewActTitle("");
    setNewActDuration("2 Hours");
    setNewActPrice("650");
    setNewActDesc("");
    setShowNewDestBox(false);
    setNewDestName("");
    setNewDestDistrict("Uttara Kannada");
    setNewDestDesc("");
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
        setContactPhone(detail.contactPhone || "");
        if (detail.unitName) setUnitName(detail.unitName);
        if (detail.nightlyRate) setNightlyRate(String(detail.nightlyRate));
        setAmenitiesInput((detail.amenities || []).join(", "));
        setIsInstantBookable(Boolean(detail.isInstantBookable));
        setIsFeatured(Boolean(detail.isFeatured));
        if (detail.destinationId) setDestinationId(detail.destinationId);
        if (detail.categoryId) setCategoryId(detail.categoryId);
        if (detail.organizationId) setOrganizationId(detail.organizationId);
        if (Array.isArray(detail.imageUrls)) setPhotos(detail.imageUrls);
        if (Array.isArray(detail.activities)) {
          setActivities(
            detail.activities.map((a: any) => ({
              title: String(a.title || ""),
              duration: String(a.duration || "2 Hours"),
              pricePerPerson: Number(a.pricePerPerson || 0),
              description: a.description ? String(a.description) : "",
              isActive: a.isActive !== false,
            }))
          );
        }
      } catch (err: any) {
        if (active) showAlert("Load Failed", err?.message || "Could not load resort details.");
      } finally {
        if (active) setLoadingDetail(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [visible, propertyId, mode]);

  const handleAddDestinationHub = async () => {
    if (!newDestName.trim()) {
      showAlert("Required", "Enter a Destination Hub name (e.g. Kumta, Sirsi, Yellapur).");
      return;
    }
    setAddingDest(true);
    try {
      const created = await addAdminDestination({
        name: newDestName.trim(),
        district: newDestDistrict.trim() || "Uttara Kannada",
        state: "Karnataka",
        description: newDestDesc.trim() || `${newDestName.trim()} nature stays and sanctuaries.`,
      });
      onDestinationAdded?.(created);
      setDestinationId(created.id);
      setShowNewDestBox(false);
      setNewDestName("");
      setNewDestDesc("");
    } catch (err: any) {
      showAlert("Failed", err?.message || "Could not create Destination Hub.");
    } finally {
      setAddingDest(false);
    }
  };

  const handlePickWebFiles = () => {
    if (Platform.OS !== "web" || typeof document === "undefined") {
      showAlert(
        "Photo URL",
        "Paste direct resort photo URLs below on native mobile, or upload multiple photos from the web portal."
      );
      return;
    }
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/jpeg,image/png,image/webp";
    input.multiple = true;
    input.onchange = async () => {
      if (!input.files || input.files.length === 0) return;
      const fileList = Array.from(input.files);
      setUploading(true);
      const uploadedUrls: string[] = [];
      const errors: string[] = [];

      for (const file of fileList) {
        try {
          const res = await uploadPropertyImageMobile(file);
          if (res?.imageUrl) uploadedUrls.push(res.imageUrl);
        } catch (err: any) {
          errors.push(`${file.name}: ${err?.message || "Upload error"}`);
        }
      }

      if (uploadedUrls.length > 0) {
        setPhotos((prev) => {
          const next = [...prev];
          for (const url of uploadedUrls) {
            if (!next.includes(url)) next.push(url);
          }
          return next;
        });
      }
      setUploading(false);

      if (errors.length > 0) {
        showAlert(
          uploadedUrls.length > 0 ? "Partial Upload" : "Upload Failed",
          errors[0]
        );
      }
    };
    input.click();
  };

  const handleAddManualUrl = () => {
    const entries = manualPhotoUrl
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (entries.length === 0) return;

    const validUrls = entries.filter((u) => /^https?:\/\//i.test(u));
    if (validUrls.length === 0) {
      showAlert("Invalid URL", "Please enter valid http:// or https:// image URLs (comma or newline separated for multiple).");
      return;
    }
    setPhotos((prev) => {
      const next = [...prev];
      for (const u of validUrls) {
        if (!next.includes(u)) next.push(u);
      }
      return next;
    });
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
          contactPhone: contactPhone.trim() || undefined,
          unitName: unitName.trim() || "Deluxe Sanctuary Cottage",
          nightlyRate: rate,
          activities,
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
          contactPhone: contactPhone.trim() || undefined,
          publishImmediately: publishNow,
          unitName: unitName.trim() || "Deluxe Sanctuary Cottage",
          nightlyRate: rate,
          activities,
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
                  : "Manage your own resort photos, contact & pricing"}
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

              <View style={styles.labelRow}>
                <Text style={styles.label}>Destination Hub *</Text>
                {mode === "admin" && (
                  <Pressable
                    onPress={() => setShowNewDestBox((v) => !v)}
                    style={styles.inlineAddBtn}
                  >
                    <Plus size={12} color={Theme.colors.forestDeep} />
                    <Text style={styles.inlineAddText}>
                      {showNewDestBox ? "Cancel" : "Add Destination Hub"}
                    </Text>
                  </Pressable>
                )}
              </View>

              {mode === "admin" && showNewDestBox && (
                <View style={styles.importBox}>
                  <Text style={styles.importTitle}>Create New Destination Hub</Text>
                  <View style={styles.twoCol}>
                    <TextInput
                      value={newDestName}
                      onChangeText={setNewDestName}
                      placeholder="Hub Name (e.g. Sirsi, Kumta)"
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={[styles.input, { flex: 1 }]}
                    />
                    <TextInput
                      value={newDestDistrict}
                      onChangeText={setNewDestDistrict}
                      placeholder="District"
                      placeholderTextColor={Theme.colors.slateMuted}
                      style={[styles.input, { flex: 1 }]}
                    />
                  </View>
                  <TextInput
                    value={newDestDesc}
                    onChangeText={setNewDestDesc}
                    placeholder="Short description (optional)"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={styles.input}
                  />
                  <Pressable
                    onPress={handleAddDestinationHub}
                    disabled={addingDest}
                    style={styles.importBtn}
                  >
                    {addingDest ? (
                      <ActivityIndicator size="small" color={Theme.colors.white} />
                    ) : (
                      <Plus size={13} color={Theme.colors.white} />
                    )}
                    <Text style={styles.importBtnText}>
                      {addingDest ? "Creating..." : "Create & Select Hub"}
                    </Text>
                  </Pressable>
                </View>
              )}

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

              <Text style={styles.label}>Contact Phone</Text>
              <TextInput
                value={contactPhone}
                onChangeText={setContactPhone}
                placeholder="+91 98..."
                placeholderTextColor={Theme.colors.slateMuted}
                style={styles.input}
              />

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
                      Select multiple photos at once. Photo #1 is the resort card Cover image.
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
                    placeholder="Or paste photo URLs (comma-separated for multiple)"
                    autoCapitalize="none"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={[styles.input, { flex: 1 }]}
                  />
                  <Pressable onPress={handleAddManualUrl} style={styles.addUrlBtn}>
                    <Text style={styles.addUrlText}>Add URLs</Text>
                  </Pressable>
                </View>
              </View>

              {/* Resort Activities Offered with This Stay */}
              <View style={styles.importBox}>
                <Text style={styles.importTitle}>Resort Activities Offered ({activities.length})</Text>
                <Text style={styles.sheetSub}>
                  Guests booking this resort can add these activities directly during checkout.
                </Text>

                {activities.map((act, idx) => (
                  <View
                    key={`${act.title}-${idx}`}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      backgroundColor: Theme.colors.white,
                      borderRadius: Theme.radius.sm,
                      borderWidth: 1,
                      borderColor: Theme.colors.sageBorder,
                      padding: 10,
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.label}>{act.title}</Text>
                      <Text style={styles.sheetSub}>
                        ₹{act.pricePerPerson}/person · {act.duration}
                        {act.description ? ` · ${act.description}` : ""}
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setActivities((prev) => prev.filter((_, i) => i !== idx))}
                      style={[styles.miniBtn, { backgroundColor: Theme.colors.dangerBg }]}
                    >
                      <Trash2 size={13} color={Theme.colors.danger} />
                    </Pressable>
                  </View>
                ))}

                <View style={styles.twoCol}>
                  <TextInput
                    value={newActTitle}
                    onChangeText={setNewActTitle}
                    placeholder="Activity (e.g. River Kayaking)"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={[styles.input, { flex: 1.5 }]}
                  />
                  <TextInput
                    value={newActPrice}
                    onChangeText={setNewActPrice}
                    keyboardType="numeric"
                    placeholder="₹ / person"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={[styles.input, { flex: 0.7 }]}
                  />
                </View>
                <View style={styles.twoCol}>
                  <TextInput
                    value={newActDuration}
                    onChangeText={setNewActDuration}
                    placeholder="Duration (e.g. 2 Hours)"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={[styles.input, { flex: 1 }]}
                  />
                  <TextInput
                    value={newActDesc}
                    onChangeText={setNewActDesc}
                    placeholder="Short note (optional)"
                    placeholderTextColor={Theme.colors.slateMuted}
                    style={[styles.input, { flex: 1.3 }]}
                  />
                  <Pressable
                    onPress={() => {
                      if (!newActTitle.trim()) {
                        showAlert("Activity Name Required", "Enter an activity name.");
                        return;
                      }
                      const p = Math.max(0, Number(newActPrice) || 0);
                      setActivities((prev) => [
                        ...prev,
                        {
                          title: newActTitle.trim(),
                          duration: newActDuration.trim() || "2 Hours",
                          pricePerPerson: p,
                          description: newActDesc.trim() || undefined,
                          isActive: true,
                        },
                      ]);
                      setNewActTitle("");
                      setNewActDesc("");
                    }}
                    style={styles.inlineAddBtn}
                  >
                    <Plus size={12} color={Theme.colors.forestDeep} />
                    <Text style={styles.inlineAddText}>Add Activity</Text>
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
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  inlineAddBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: Theme.colors.mutedSage,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Theme.radius.full,
  },
  inlineAddText: { fontSize: 11, fontWeight: "800", color: Theme.colors.forestDeep },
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
