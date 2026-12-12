"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import {
  getOwnerProperties,
  getOwnerPropertyDetail,
  createOwnerProperty,
  updateOwnerProperty,
  uploadOwnerPropertyImage,
  importOwnerPropertyPreview,
  publishOwnerProperty,
  addOwnerUnit,
  getDestinations,
  getCategories
} from "@/lib/api";
import { PropertySummary, Destination, Category, ImportedPhotoDraft } from "@/types";
import { buildGoogleMapsUrl, sanitizeWebsiteUrl } from "@/lib/externalLinks";
import {
  Building2,
  Plus,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Loader2,
  X,
  BedDouble,
  IndianRupee,
  Calendar,
  ExternalLink,
  Sparkles,
  Globe,
  Link2,
  AlertTriangle,
  Trash2,
  Clock,
  Pencil,
  Upload,
  Star,
  Camera,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

export default function OwnerPropertiesPage() {
  const { user } = useAuth();
  const { formatPrice } = useLanguage();

  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Property Create / Edit Modal + Owner Auto-Import State
  const [isAddPropertyOpen, setIsAddPropertyOpen] = useState(false);
  const [editingPropertyId, setEditingPropertyId] = useState<string | null>(null);
  const [loadingEditDetail, setLoadingEditDetail] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [officialWebsiteUrl, setOfficialWebsiteUrl] = useState("");
  const [googlePlaceId, setGooglePlaceId] = useState("");
  const [googleMapsUri, setGoogleMapsUri] = useState("");
  const [checkInTime, setCheckInTime] = useState("13:00");
  const [checkOutTime, setCheckOutTime] = useState("11:00");
  const [houseRules, setHouseRules] = useState("Respect nature, quiet hours after 10 PM.");
  const [cancellationPolicy, setCancellationPolicy] = useState("Free cancellation up to 48 hours before check-in.");
  const [destinationId, setDestinationId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isInstantBookable, setIsInstantBookable] = useState(true);
  const [manualPhotoUrl, setManualPhotoUrl] = useState("");
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [importedPhotos, setImportedPhotos] = useState<ImportedPhotoDraft[]>([]);
  const [amenitiesInput, setAmenitiesInput] = useState("WiFi, Homecooked Meals, Campfire, Hot Water");
  const [isCreatingProperty, setIsCreatingProperty] = useState(false);
  const [reviewApproved, setReviewApproved] = useState(false);

  // Import source fields
  const [importMapsUrl, setImportMapsUrl] = useState("");
  const [importWebsiteUrl, setImportWebsiteUrl] = useState("");
  const [importAuthorized, setImportAuthorized] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importWarnings, setImportWarnings] = useState<string[]>([]);
  const [importAttributionNote, setImportAttributionNote] = useState<string | null>(null);
  const [publishingId, setPublishingId] = useState<string | null>(null);

  // Add Unit Modal
  const [isAddUnitOpen, setIsAddUnitOpen] = useState(false);
  const [targetPropertyId, setTargetPropertyId] = useState<string>("");
  const [unitName, setUnitName] = useState("");
  const [unitType, setUnitType] = useState("ExclusiveUnit");
  const [maxGuests, setMaxGuests] = useState(2);
  const [bedConfig, setBedConfig] = useState("1 Queen Bed");
  const [baseRate, setBaseRate] = useState(2500);
  const [isCreatingUnit, setIsCreatingUnit] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  async function loadData() {
    setLoading(true);
    try {
      const [propsData, destsData, catsData] = await Promise.all([
        getOwnerProperties(),
        getDestinations(),
        getCategories(),
      ]);
      setProperties(propsData);
      setDestinations(destsData);
      setCategories(catsData);
      if (destsData.length > 0) setDestinationId(destsData[0].id);
      if (catsData.length > 0) setCategoryId(catsData[0].id);
    } catch (err) {
      console.error("Failed to load owner properties", err);
    } finally {
      setLoading(false);
    }
  }

  const resetPropertyForm = () => {
    setEditingPropertyId(null);
    setName("");
    setTagline("");
    setDescription("");
    setAddressLine("");
    setLatitude("");
    setLongitude("");
    setContactPhone("");
    setOfficialWebsiteUrl("");
    setGooglePlaceId("");
    setGoogleMapsUri("");
    setCheckInTime("13:00");
    setCheckOutTime("11:00");
    setHouseRules("Respect nature, quiet hours after 10 PM.");
    setCancellationPolicy("Free cancellation up to 48 hours before check-in.");
    setManualPhotoUrl("");
    setImportedPhotos([]);
    setReviewApproved(false);
    setImportMapsUrl("");
    setImportWebsiteUrl("");
    setImportAuthorized(false);
    setImportWarnings([]);
    setImportAttributionNote(null);
  };

  const openNewPropertyModal = () => {
    resetPropertyForm();
    if (destinations.length > 0 && !destinationId) setDestinationId(destinations[0].id);
    if (categories.length > 0 && !categoryId) setCategoryId(categories[0].id);
    setIsAddPropertyOpen(true);
  };

  const openEditPropertyModal = async (summary: PropertySummary) => {
    resetPropertyForm();
    setEditingPropertyId(summary.id);
    setIsAddPropertyOpen(true);
    setLoadingEditDetail(true);

    // Pre-fill from summary first so UI is immediate even if network lags
    setName(summary.name || "");
    setTagline(summary.tagline || "");
    setAddressLine(summary.addressLine || "");
    setLatitude(summary.latitude ? String(summary.latitude) : "");
    setLongitude(summary.longitude ? String(summary.longitude) : "");
    setOfficialWebsiteUrl(summary.officialWebsiteUrl || "");
    setContactPhone(summary.contactPhone || "");
    setGoogleMapsUri(summary.googleMapsUri || "");
    setIsInstantBookable(summary.isInstantBookable);
    setAmenitiesInput((summary.amenities || []).join(", "));
    if (summary.primaryImageUrl) {
      setImportedPhotos([{ imageUrl: summary.primaryImageUrl, caption: "Current Primary Photo", source: "OwnerUpload" }]);
    }
    setReviewApproved(Boolean(summary.isPublished));

    try {
      const detail = await getOwnerPropertyDetail(summary.id);
      if (detail) {
        setName(detail.name || summary.name);
        setTagline(detail.tagline || "");
        setDescription(detail.description || "");
        setAddressLine(detail.addressLine || summary.addressLine);
        setLatitude(detail.latitude ? String(detail.latitude) : "");
        setLongitude(detail.longitude ? String(detail.longitude) : "");
        setDestinationId(detail.destinationId || destinationId);
        setCategoryId(detail.categoryId || categoryId);
        setCheckInTime(detail.checkInTime || "13:00");
        setCheckOutTime(detail.checkOutTime || "11:00");
        setHouseRules(detail.houseRules || "");
        setCancellationPolicy(detail.cancellationPolicy || "");
        setIsInstantBookable(detail.isInstantBookable);
        setAmenitiesInput((detail.amenities || []).join(", "));
        setOfficialWebsiteUrl(detail.officialWebsiteUrl || "");
        setContactPhone(detail.contactPhone || "");
        setGoogleMapsUri(detail.googleMapsUri || "");
        setReviewApproved(Boolean(detail.isPublished));
        if (Array.isArray(detail.imageUrls)) {
          setImportedPhotos(
            detail.imageUrls.map((url, idx) => ({
              imageUrl: url,
              caption: idx === 0 ? "Primary Cover Photo" : `Property Photo ${idx + 1}`,
              source: "OwnerUpload",
            }))
          );
        }
      }
    } catch {
      // Keep summary-backed pre-fill cleanly
    } finally {
      setLoadingEditDetail(false);
    }
  };

  const handlePhotoFilesUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingPhotos(true);
    try {
      for (const file of Array.from(files)) {
        const res = await uploadOwnerPropertyImage(file);
        if (res?.imageUrl) {
          setImportedPhotos((prev) => {
            if (prev.some((p) => p.imageUrl === res.imageUrl)) return prev;
            return [
              ...prev,
              {
                imageUrl: res.imageUrl,
                caption: file.name.replace(/\.[^.]+$/, ""),
                source: "OwnerUpload",
                attribution: "Uploaded by Resort Owner",
              },
            ];
          });
        }
      }
    } catch (err: any) {
      alert(err?.message || "Failed to upload one or more photos.");
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleAddManualPhotoUrl = () => {
    const trimmed = manualPhotoUrl.trim();
    if (!trimmed) return;
    if (!/^https?:\/\//i.test(trimmed)) {
      alert("Please enter a valid http:// or https:// image URL.");
      return;
    }
    setImportedPhotos((prev) => {
      if (prev.some((p) => p.imageUrl === trimmed)) return prev;
      return [
        ...prev,
        {
          imageUrl: trimmed,
          caption: "Resort Photo",
          source: "OwnerUpload",
        },
      ];
    });
    setManualPhotoUrl("");
  };

  const handleImportPreview = async () => {
    if (!importAuthorized) {
      setImportWarnings(["Please confirm owner permission before importing external links."]);
      return;
    }
    if (!importMapsUrl.trim() && !importWebsiteUrl.trim()) {
      setImportWarnings(["Paste a Google Maps link or Official Website URL first."]);
      return;
    }

    setIsImporting(true);
    setImportWarnings([]);
    try {
      const draft = await importOwnerPropertyPreview({
        googleMapsUrl: importMapsUrl.trim() || undefined,
        websiteUrl: importWebsiteUrl.trim() || undefined,
        ownerAuthorized: importAuthorized,
      });

      if (draft.name) setName(draft.name);
      if (draft.tagline) setTagline(draft.tagline);
      if (draft.description) setDescription(draft.description);
      if (draft.addressLine) setAddressLine(draft.addressLine);
      if (typeof draft.latitude === "number" && draft.latitude !== 0) {
        setLatitude(String(draft.latitude));
      }
      if (typeof draft.longitude === "number" && draft.longitude !== 0) {
        setLongitude(String(draft.longitude));
      }
      if (draft.contactPhone) setContactPhone(draft.contactPhone);
      if (draft.officialWebsiteUrl) setOfficialWebsiteUrl(draft.officialWebsiteUrl);
      if (draft.googlePlaceId) setGooglePlaceId(draft.googlePlaceId);
      if (draft.googleMapsUri) setGoogleMapsUri(draft.googleMapsUri);
      setImportAttributionNote(draft.sourceAttributionText || null);
      if (draft.amenities?.length > 0) {
        setAmenitiesInput(draft.amenities.join(", "));
      }
      if (draft.photos?.length > 0) {
        setImportedPhotos((prev) => {
          const existingUrls = new Set(prev.map((x) => x.imageUrl));
          const merged = [...prev];
          for (const ph of draft.photos) {
            if (!existingUrls.has(ph.imageUrl)) merged.push(ph);
          }
          return merged;
        });
      }
      setImportWarnings(draft.warnings || []);
    } catch (err: any) {
      setImportWarnings([err?.message || "Failed to fetch metadata from provided link."]);
    } finally {
      setIsImporting(false);
    }
  };

  const handleSaveProperty = async (e: React.FormEvent, publishNow: boolean) => {
    e.preventDefault();
    if (publishNow && !reviewApproved) {
      alert("Please review the details and check the approval box before publishing.");
      return;
    }

    setIsCreatingProperty(true);
    try {
      const amenitiesList = amenitiesInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const collectedImages = importedPhotos
        .map((p) => p.imageUrl)
        .filter((url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx);

      const parsedLat = Number(latitude);
      const parsedLng = Number(longitude);

      const payload = {
        name,
        tagline,
        description,
        addressLine,
        latitude: Number.isFinite(parsedLat) ? parsedLat : 0,
        longitude: Number.isFinite(parsedLng) ? parsedLng : 0,
        checkInTime: checkInTime.trim() || "13:00",
        checkOutTime: checkOutTime.trim() || "11:00",
        houseRules: houseRules.trim() || "Respect nature, quiet hours after 10 PM.",
        cancellationPolicy: cancellationPolicy.trim() || "Free cancellation up to 48 hours before check-in.",
        destinationId: destinationId || undefined,
        categoryId: categoryId || undefined,
        isInstantBookable,
        amenities: amenitiesList,
        imageUrls: collectedImages,
        officialWebsiteUrl: sanitizeWebsiteUrl(officialWebsiteUrl) || undefined,
        contactPhone: contactPhone.trim() || undefined,
        googlePlaceId: googlePlaceId.trim() || undefined,
        googleMapsUri: googleMapsUri.trim() || undefined,
        googleAttributionRequired: false,
        publishImmediately: publishNow,
      };

      if (editingPropertyId) {
        await updateOwnerProperty(editingPropertyId, payload);
      } else {
        await createOwnerProperty(payload);
      }

      setIsAddPropertyOpen(false);
      resetPropertyForm();
      await loadData();
    } catch (err: any) {
      alert(err.message || "Failed to save property.");
    } finally {
      setIsCreatingProperty(false);
    }
  };

  const handleApproveAndPublish = async (id: string) => {
    setPublishingId(id);
    try {
      await publishOwnerProperty(id);
      await loadData();
    } catch (err: any) {
      alert(err.message || "Failed to publish listing.");
    } finally {
      setPublishingId(null);
    }
  };

  const handleAddUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetPropertyId) return;

    setIsCreatingUnit(true);
    try {
      await addOwnerUnit(targetPropertyId, {
        name: unitName,
        unitType,
        maxGuests,
        bedConfiguration: bedConfig,
        baseNightlyRate: baseRate,
        totalUnits: 1,
        amenities: ["Private Bathroom", "Linen Included"],
      });

      setIsAddUnitOpen(false);
      setUnitName("");
      setBedConfig("1 Queen Bed");
      setBaseRate(2500);
      alert("Unit successfully added!");
    } catch (err: any) {
      alert(err.message || "Failed to add unit.");
    } finally {
      setIsCreatingUnit(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-ivory py-10 px-4 sm:px-6 lg:px-8 w-full space-y-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-sage-border/60">
          <div>
            <Link
              href="/owner"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-muted hover:text-forest-green mb-3 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Host Portal</span>
            </Link>
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-forest-green tracking-tight">
              Manage Accommodation Listings
            </h1>
            <p className="text-xs sm:text-sm text-slate-muted mt-1 font-light">
              Add new wilderness stays, manage room/cottage inventory, and configure nightly pricing.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewPropertyModal}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-forest-green hover:bg-forest-dark text-white text-xs font-bold shadow-md transition shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Property</span>
          </button>
        </div>

        {/* Property List */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map((i) => (
              <div key={i} className="h-52 rounded-[32px] bg-warm-sand/50 animate-pulse border border-sage-border/40" />
            ))}
          </div>
        ) : properties.length === 0 ? (
          <div className="glass-panel rounded-[32px] border border-white/80 p-16 text-center max-w-lg mx-auto space-y-3">
            <Building2 className="w-12 h-12 text-slate-muted mx-auto opacity-40" />
            <h3 className="text-xl font-serif font-bold text-forest-green">No Properties Listed Yet</h3>
            <p className="text-xs text-slate-muted max-w-sm mx-auto">
              Get started by adding your first homestay, cottage, or river sanctuary in Joida or Karnataka.
            </p>
            <button
              type="button"
              onClick={openNewPropertyModal}
              className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold shadow-md hover:bg-forest-dark transition mt-2"
            >
              Create First Listing
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {properties.map((p) => (
              <div
                key={p.id}
                className="glass-panel p-6 sm:p-7 rounded-[32px] border border-white/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-5"
              >
                <div className="flex items-start gap-5">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-warm-sand shrink-0 shadow-inner flex items-center justify-center">
                    {p.primaryImageUrl ? (
                      <img
                        src={p.primaryImageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <Camera className="w-7 h-7 text-forest-green/40" />
                    )}
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-forest-green/10 text-forest-green border border-forest-green/20">
                        {p.categoryName}
                      </span>
                      {p.status === "Draft" || p.isPublished === false ? (
                        <span className="text-xs text-amber-800 bg-amber-100 border border-amber-200 px-2.5 py-0.5 rounded-full font-semibold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-700" /> Draft · Needs Review
                        </span>
                      ) : (
                        <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Published
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-serif font-black text-forest-green">{p.name}</h3>
                    <p className="text-xs text-slate-muted flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>{p.addressLine}</span>
                    </p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <p className="text-xs font-serif font-bold text-forest-green">
                        Starting: {formatPrice(p.startingPrice)} / night
                      </p>
                      {(() => {
                        const mUrl = buildGoogleMapsUrl(p.latitude, p.longitude, p.googleMapsUri);
                        const wUrl = sanitizeWebsiteUrl(p.officialWebsiteUrl);
                        return (
                          <>
                            {mUrl && (
                              <a
                                href={mUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 hover:underline"
                              >
                                <MapPin className="w-3 h-3" /> Maps
                              </a>
                            )}
                            {wUrl && (
                              <a
                                href={wUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-forest-green hover:underline"
                              >
                                <Globe className="w-3 h-3" /> Website
                              </a>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-sage-border/60">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTargetPropertyId(p.id);
                        setIsAddUnitOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-forest-green hover:underline"
                    >
                      <Plus className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Add Room / Cottage Unit</span>
                    </button>

                    {(p.status === "Draft" || p.isPublished === false) && (
                      <button
                        type="button"
                        disabled={publishingId === p.id}
                        onClick={() => handleApproveAndPublish(p.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800 transition"
                      >
                        {publishingId === p.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        <span>Approve &amp; Publish</span>
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditPropertyModal(p)}
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border border-forest-green/30 bg-emerald-50/70 text-xs font-bold text-forest-green hover:bg-emerald-100/80 transition shadow-2xs"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit Details &amp; Photos</span>
                    </button>
                    <Link
                      href="/owner/calendar"
                      className="px-3.5 py-1.5 rounded-full border border-sage-border bg-white text-xs font-bold text-forest-green hover:bg-forest-green/5 transition shadow-2xs"
                    >
                      Calendar
                    </Link>
                    <Link
                      href={`/stays/${p.slug}`}
                      target="_blank"
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition shadow-xs"
                    >
                      <span>Preview</span>
                      <ExternalLink className="w-3 h-3 text-emerald-300" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Create / Edit Property Modal */}
        {isAddPropertyOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/40 backdrop-blur-md">
            <div className="glass-panel bg-white/95 rounded-[32px] p-7 sm:p-8 max-w-xl w-full shadow-2xl border border-white/80 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-sage-border/60 mb-5">
                <div>
                  <h2 className="text-xl font-serif font-black text-forest-green">
                    {editingPropertyId ? "Edit Sanctuary Details & Photos" : "List New Sanctuary"}
                  </h2>
                  <p className="text-xs text-slate-muted">
                    {editingPropertyId
                      ? "Update photos, official website, contact details, address, and map coordinates."
                      : "Import coordinates/metadata from a link or enter details & upload real photos."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddPropertyOpen(false);
                    resetPropertyForm();
                  }}
                  className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {loadingEditDetail ? (
                <div className="py-12 flex flex-col items-center justify-center gap-2 text-xs text-slate-muted">
                  <Loader2 className="w-6 h-6 animate-spin text-forest-green" />
                  <span>Loading sanctuary details...</span>
                </div>
              ) : (
                <>
                  {/* Free Website & Location Link Importer */}
                  <div className="mb-6 p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-forest-green">
                      <Sparkles className="w-4 h-4 text-emerald-700" />
                      <span>Free Auto-Fill from Location Link &amp; Official Website</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <input
                        type="text"
                        placeholder="Google Maps Location Link (for Lat/Lng)"
                        value={importMapsUrl}
                        onChange={(e) => setImportMapsUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                      />
                      <input
                        type="url"
                        placeholder="Official Resort Website (https://...)"
                        value={importWebsiteUrl}
                        onChange={(e) => setImportWebsiteUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                      />
                    </div>
                    <label className="flex items-start gap-2 text-[11px] text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={importAuthorized}
                        onChange={(e) => setImportAuthorized(e.target.checked)}
                        className="mt-0.5 rounded border-sage-border"
                      />
                      <span>
                        I am authorized by the resort owner to import public metadata &amp; photos from the official website.
                      </span>
                    </label>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={isImporting}
                        onClick={handleImportPreview}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark transition"
                      >
                        {isImporting ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Link2 className="w-3.5 h-3.5" />
                        )}
                        <span>{isImporting ? "Importing..." : "Extract Coordinates & Website Info"}</span>
                      </button>
                      {importAttributionNote && (
                        <span className="text-[11px] font-semibold text-emerald-800">
                          {importAttributionNote}
                        </span>
                      )}
                    </div>
                    {importWarnings.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 space-y-1">
                        {importWarnings.map((w, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-[11px] text-amber-900">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0 mt-0.5" />
                            <span>{w}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <form onSubmit={(e) => handleSaveProperty(e, true)} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-charcoal mb-1">Property Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Supa Valley Wooden Cottage"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-charcoal mb-1">Tagline</label>
                      <input
                        type="text"
                        placeholder="e.g. Riverside timber retreat in the heart of Joida"
                        value={tagline}
                        onChange={(e) => setTagline(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-charcoal mb-1">Destination</label>
                        <select
                          value={destinationId}
                          onChange={(e) => setDestinationId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-forest-green font-bold bg-white"
                        >
                          {destinations.map((d) => (
                            <option key={d.id} value={d.id}>{d.name} ({d.district})</option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-charcoal mb-1">Category</label>
                        <select
                          value={categoryId}
                          onChange={(e) => setCategoryId(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-forest-green font-bold bg-white"
                        >
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-charcoal mb-1">Description</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Describe your surroundings, hospitality, meals, and nearby wilderness..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-charcoal mb-1">Address &amp; Location</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Gund Road, Joida Taluk, Karnataka 581186"
                        value={addressLine}
                        onChange={(e) => setAddressLine(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-charcoal mb-1">Latitude</label>
                          <input
                            type="text"
                            placeholder="e.g. 14.8190"
                            value={latitude}
                            onChange={(e) => setLatitude(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-charcoal mb-1">Longitude</label>
                          <input
                            type="text"
                            placeholder="e.g. 74.0850"
                            value={longitude}
                            onChange={(e) => setLongitude(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                          />
                        </div>
                      </div>
                      {(() => {
                        const previewMapUrl = buildGoogleMapsUrl(
                          latitude ? Number(latitude) : undefined,
                          longitude ? Number(longitude) : undefined,
                          googleMapsUri
                        );
                        if (!previewMapUrl) return null;
                        return (
                          <a
                            href={previewMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 hover:underline"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                            <span>Test Pin in Google Maps</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        );
                      })()}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-charcoal mb-1">Official Resort Website (Optional)</label>
                        <input
                          type="url"
                          placeholder="https://your-resort.in"
                          value={officialWebsiteUrl}
                          onChange={(e) => setOfficialWebsiteUrl(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-charcoal mb-1">Resort Contact Phone (Optional)</label>
                        <input
                          type="text"
                          placeholder="+91 98..."
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                        />
                      </div>
                    </div>

                    {/* Real Property Photos Upload & Gallery Manager */}
                    <div className="p-4 rounded-2xl bg-warm-sand/50 border border-sage-border space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <label className="block text-xs font-bold text-forest-green">
                            Property Photos ({importedPhotos.length})
                          </label>
                          <p className="text-[11px] text-slate-muted">
                            Upload real resort photos (JPG, PNG, WebP). First photo is the main cover image.
                          </p>
                        </div>
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-dark cursor-pointer transition">
                          {uploadingPhotos ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Upload className="w-3.5 h-3.5" />
                          )}
                          <span>{uploadingPhotos ? "Uploading..." : "Upload Photos"}</span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            multiple
                            disabled={uploadingPhotos}
                            onChange={(e) => {
                              void handlePhotoFilesUpload(e.target.files);
                              e.target.value = "";
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {importedPhotos.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                          {importedPhotos.map((ph, idx) => (
                            <div
                              key={`${ph.imageUrl}-${idx}`}
                              className={`relative rounded-xl overflow-hidden border bg-white ${
                                idx === 0 ? "border-forest-green ring-2 ring-forest-green/25" : "border-sage-border"
                              }`}
                            >
                              <img src={ph.imageUrl} alt={ph.caption || "Property photo"} className="w-full h-24 object-cover" />
                              <div className="absolute top-1 left-1">
                                {idx === 0 ? (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-forest-green text-[#65E6B5] text-[9px] font-bold">
                                    <Star className="w-2.5 h-2.5 fill-current" /> Cover
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setImportedPhotos((prev) => {
                                        const selected = prev[idx];
                                        if (!selected) return prev;
                                        return [selected, ...prev.filter((_, i) => i !== idx)];
                                      })
                                    }
                                    className="px-2 py-0.5 rounded-full bg-black/65 text-white text-[9px] font-bold hover:bg-forest-green"
                                  >
                                    Set Cover
                                  </button>
                                )}
                              </div>
                              <button
                                type="button"
                                onClick={() =>
                                  setImportedPhotos((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="absolute top-1 right-1 p-1 rounded-full bg-black/65 text-white hover:bg-red-600"
                                title="Remove photo"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                              <div className="flex items-center justify-between px-1.5 py-1 bg-white border-t border-sage-border/50 text-[10px] font-bold text-slate-muted">
                                <span>#{idx + 1}</span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    disabled={idx === 0}
                                    onClick={() =>
                                      setImportedPhotos((prev) => {
                                        if (idx <= 0) return prev;
                                        const next = [...prev];
                                        [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                                        return next;
                                      })
                                    }
                                    className="p-0.5 rounded bg-warm-sand hover:bg-forest-green hover:text-white disabled:opacity-35"
                                    title="Move earlier"
                                  >
                                    <ChevronLeft className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={idx === importedPhotos.length - 1}
                                    onClick={() =>
                                      setImportedPhotos((prev) => {
                                        if (idx >= prev.length - 1) return prev;
                                        const next = [...prev];
                                        [next[idx], next[idx + 1]] = [next[idx + 1], next[idx]];
                                        return next;
                                      })
                                    }
                                    className="p-0.5 rounded bg-warm-sand hover:bg-forest-green hover:text-white disabled:opacity-35"
                                    title="Move later"
                                  >
                                    <ChevronRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <input
                          type="url"
                          placeholder="Or add direct image URL (https://your-resort.in/photo.jpg)"
                          value={manualPhotoUrl}
                          onChange={(e) => setManualPhotoUrl(e.target.value)}
                          className="flex-1 px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                        />
                        <button
                          type="button"
                          onClick={handleAddManualPhotoUrl}
                          className="px-3.5 py-2 rounded-xl border border-forest-green text-forest-green text-xs font-bold hover:bg-forest-green/5 shrink-0"
                        >
                          Add URL
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-charcoal mb-1">Amenities (Comma-separated)</label>
                      <input
                        type="text"
                        value={amenitiesInput}
                        onChange={(e) => setAmenitiesInput(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                      />
                    </div>

                    <label className="flex items-start gap-2 p-3 rounded-xl bg-warm-sand/60 border border-sage-border text-xs text-charcoal cursor-pointer">
                      <input
                        type="checkbox"
                        checked={reviewApproved}
                        onChange={(e) => setReviewApproved(e.target.checked)}
                        className="mt-0.5 rounded border-sage-border"
                      />
                      <span>
                        I have reviewed all property details, coordinates, official website, and actual photos and approve publishing.
                      </span>
                    </label>

                    <div className="pt-3 flex flex-wrap justify-end gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAddPropertyOpen(false);
                          resetPropertyForm();
                        }}
                        className="px-4 py-2 rounded-full border border-sage-border text-xs font-bold text-slate-muted hover:bg-forest-green/5"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        disabled={isCreatingProperty}
                        onClick={(e) => handleSaveProperty(e as any, false)}
                        className="px-5 py-2.5 rounded-full border border-forest-green text-forest-green text-xs font-bold hover:bg-forest-green/5 transition"
                      >
                        Save as Draft
                      </button>
                      <button
                        type="submit"
                        disabled={isCreatingProperty || !reviewApproved}
                        className="px-6 py-2.5 bg-forest-green text-white text-xs font-bold rounded-full shadow-md hover:bg-forest-dark disabled:opacity-50 transition flex items-center gap-1.5"
                      >
                        {isCreatingProperty && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                        <span>{editingPropertyId ? "Save & Publish Updates" : "Approve & Publish Listing"}</span>
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        )}

        {/* Add Unit Modal */}
        {isAddUnitOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/40 backdrop-blur-md">
            <div className="glass-panel bg-white/95 rounded-[32px] p-7 sm:p-8 max-w-md w-full shadow-2xl border border-white/80 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-sage-border/60 mb-4">
                <div>
                  <h2 className="text-lg font-serif font-black text-forest-green">Add Accommodation Unit</h2>
                  <p className="text-xs text-slate-muted">Room, private cottage, or suite.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddUnitOpen(false)}
                  className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleAddUnit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Unit Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Deluxe Riverside Cottage"
                    value={unitName}
                    onChange={(e) => setUnitName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Max Guests</label>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={maxGuests}
                      onChange={(e) => setMaxGuests(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Base Rate (INR ₹)</label>
                    <input
                      type="number"
                      min={500}
                      step={100}
                      value={baseRate}
                      onChange={(e) => setBaseRate(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs font-serif font-bold text-forest-green bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Bed Configuration</label>
                  <input
                    type="text"
                    value={bedConfig}
                    onChange={(e) => setBedConfig(e.target.value)}
                    placeholder="e.g. 1 King Bed + 1 Single Bed"
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white"
                  />
                </div>

                <div className="pt-3 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsAddUnitOpen(false)}
                    className="px-4 py-2 rounded-full border border-sage-border text-xs font-bold text-slate-muted hover:bg-forest-green/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingUnit}
                    className="px-6 py-2.5 bg-forest-green text-white text-xs font-bold rounded-full shadow-md hover:bg-forest-dark transition flex items-center gap-1.5"
                  >
                    {isCreatingUnit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Unit</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
