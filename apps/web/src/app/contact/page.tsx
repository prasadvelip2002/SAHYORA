"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, MessageSquare, CheckCircle2, Clock, ShieldCheck, ArrowRight } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export default function ContactPage() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("traveler_support");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-warm-ivory py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-forest-green/10 px-3 py-1 rounded-full">
            {t.contactPage.badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green">
            {t.contactPage.heroTitle}
          </h1>
          <p className="text-sm text-slate-muted">
            {t.contactPage.heroSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Details & Info */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-6">
              <h2 className="text-lg font-serif font-bold text-forest-green">{t.contactPage.deskTitle}</h2>

              <div className="space-y-4 text-xs text-charcoal">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{t.contactPage.regionalOfficeTitle}</div>
                    <div className="text-slate-muted">{t.contactPage.regionalOfficeAddress}</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Phone className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{t.contactPage.helplineTitle}</div>
                    <div className="text-slate-muted">{t.contactPage.helplineHours}</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Mail className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{t.contactPage.supportEmailTitle}</div>
                    <div className="text-slate-muted">{t.contactPage.supportEmail}</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">{t.contactPage.hostPartnershipsTitle}</div>
                    <div className="text-slate-muted">{t.contactPage.hostPartnershipsEmail}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-muted-sage/30 p-6 rounded-3xl border border-black/5 text-xs text-charcoal space-y-2">
              <div className="font-bold text-forest-green flex items-center">
                <Clock className="w-4 h-4 mr-1.5" /> {t.contactPage.guaranteeTitle}
              </div>
              <p className="text-slate-muted leading-relaxed">
                {t.contactPage.guaranteeDesc}
              </p>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            {submitted ? (
              <div className="py-16 text-center space-y-4">
                <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
                <h3 className="text-2xl font-serif font-bold text-forest-green">{t.contactPage.formReceivedTitle}</h3>
                <p className="text-xs text-slate-muted max-w-md mx-auto">
                  {t.contactPage.formReceivedDesc(name, email)}
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-green/90 transition"
                >
                  {t.contactPage.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-forest-green">{t.enquiry.title}</h2>
                  <p className="text-xs text-slate-muted mt-1">
                    {t.contactPage.heroSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">{t.contactPage.fullNameLabel}</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ananya Sharma"
                      className="w-full border border-black/10 rounded-2xl p-3 text-xs bg-warm-ivory text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">{t.contactPage.emailLabel}</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ananya@example.com"
                      className="w-full border border-black/10 rounded-2xl p-3 text-xs bg-warm-ivory text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">{t.contactPage.topicLabel}</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full border border-black/10 rounded-2xl p-3 text-xs bg-warm-ivory text-charcoal font-medium"
                  >
                    <option value="traveler_support">{t.contactPage.topicTravelerSupport}</option>
                    <option value="host_partner">{t.contactPage.topicHostListing}</option>
                    <option value="press_media">{t.contactPage.topicPartnership}</option>
                    <option value="general">{t.contactPage.topicOther}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">{t.contactPage.messageLabel}</label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.contactPage.messagePlaceholder}
                    className="w-full border border-black/10 rounded-2xl p-3 text-xs bg-warm-ivory text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  ></textarea>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-8 py-3 bg-forest-green text-white rounded-full text-xs font-bold hover:bg-forest-green/90 transition shadow-sm"
                  >
                    {t.contactPage.sendMessageButton}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
