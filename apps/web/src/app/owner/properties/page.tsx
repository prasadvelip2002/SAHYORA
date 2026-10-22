"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { getOwnerProperties, createOwnerProperty, addOwnerUnit, getDestinations, getCategories } from "@/lib/api";
import { PropertySummary, Destination, Category } from "@/types";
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
  Sparkles
} from "lucide-react";

export default function OwnerPropertiesPage() {
  const { user } = useAuth();
  const { formatPrice } = useLanguage();

  const [properties, setProperties] = useState<PropertySummary[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // New Property Modal
  const [isAddPropertyOpen, setIsAddPropertyOpen] = useState(false);
  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [destinationId, setDestinationId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isInstantBookable, setIsInstantBookable] = useState(true);
  const [imageUrl, setImageUrl] = useState("");
  const [amenitiesInput, setAmenitiesInput] = useState("WiFi, Homecooked Meals, Campfire, Hot Water");
  const [isCreatingProperty, setIsCreatingProperty] = useState(false);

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

  const handleCreateProperty = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingProperty(true);
    try {
      const amenitiesList = amenitiesInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      await createOwnerProperty({
        name,
        tagline,
        description,
        addressLine,
        destinationId: destinationId || undefined,
        categoryId: categoryId || undefined,
        isInstantBookable,
        amenities: amenitiesList,
        imageUrls: imageUrl ? [imageUrl] : [],
      });

      setIsAddPropertyOpen(false);
      setName("");
      setTagline("");
      setDescription("");
      setAddressLine("");
      setImageUrl("");
      await loadData();
    } catch (err: any) {
      alert(err.message || "Failed to create property.");
    } finally {
      setIsCreatingProperty(false);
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
            onClick={() => setIsAddPropertyOpen(true)}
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
              onClick={() => setIsAddPropertyOpen(true)}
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
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-warm-sand shrink-0 shadow-inner">
                    <img
                      src={p.primaryImageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=400&q=80"}
                      alt={p.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-forest-green/10 text-forest-green border border-forest-green/20">
                        {p.categoryName}
                      </span>
                      <span className="text-xs text-emerald-800 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Published
                      </span>
                    </div>
                    <h3 className="text-lg font-serif font-black text-forest-green">{p.name}</h3>
                    <p className="text-xs text-slate-muted flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                      <span>{p.addressLine}</span>
                    </p>
                    <p className="text-xs font-serif font-bold text-forest-green pt-1">
                      Starting: {formatPrice(p.startingPrice)} / night
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-sage-border/60">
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

                  <div className="flex items-center gap-2">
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

        {/* Add Property Modal */}
        {isAddPropertyOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-forest-dark/40 backdrop-blur-md">
            <div className="glass-panel bg-white/95 rounded-[32px] p-7 sm:p-8 max-w-xl w-full shadow-2xl border border-white/80 max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-4 border-b border-sage-border/60 mb-5">
                <div>
                  <h2 className="text-xl font-serif font-black text-forest-green">List New Sanctuary</h2>
                  <p className="text-xs text-slate-muted">Add accommodation in Joida or Karnataka.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAddPropertyOpen(false)}
                  className="p-1.5 rounded-full text-slate-muted hover:bg-forest-green/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateProperty} className="space-y-4">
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
                  <label className="block text-xs font-bold text-charcoal mb-1">Address & Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Gund Road, Joida Taluk, Karnataka 581186"
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Primary Image URL</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sage-border text-xs text-charcoal bg-white focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  />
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

                <div className="pt-3 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsAddPropertyOpen(false)}
                    className="px-4 py-2 rounded-full border border-sage-border text-xs font-bold text-slate-muted hover:bg-forest-green/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isCreatingProperty}
                    className="px-6 py-2.5 bg-forest-green text-white text-xs font-bold rounded-full shadow-md hover:bg-forest-dark transition flex items-center gap-1.5"
                  >
                    {isCreatingProperty && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Publish Listing</span>
                  </button>
                </div>
              </form>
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
