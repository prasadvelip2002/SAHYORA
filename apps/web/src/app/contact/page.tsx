"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Phone, MapPin, MessageSquare, CheckCircle2, Clock, ShieldCheck, ArrowRight } from "lucide-react";

export default function ContactPage() {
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
            Help & Concierge
          </span>
          <h1 className="text-3xl sm:text-5xl font-serif font-black text-forest-green">
            We&apos;re Here to Help
          </h1>
          <p className="text-sm text-slate-muted">
            Have questions about a reservation, planning your Western Ghats route, or interested in listing your homestay? Get in touch with our local team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Details & Info */}
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-black/5 space-y-6">
              <h2 className="text-lg font-serif font-bold text-forest-green">Local Operations Desk</h2>

              <div className="space-y-4 text-xs text-charcoal">
                <div className="flex items-start space-x-3">
                  <MapPin className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Regional Office</div>
                    <div className="text-slate-muted">Kali Valley Road, Joida Town, Uttara Kannada, Karnataka — 581186</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Phone className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Traveler Helpline</div>
                    <div className="text-slate-muted">+91 (08283) 244 890 (9 AM – 8 PM IST)</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Mail className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Support & Enquiries</div>
                    <div className="text-slate-muted">support@aavora.in</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold">Host Partnerships</div>
                    <div className="text-slate-muted">hosts@aavora.in</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-muted-sage/30 p-6 rounded-3xl border border-black/5 text-xs text-charcoal space-y-2">
              <div className="font-bold text-forest-green flex items-center">
                <Clock className="w-4 h-4 mr-1.5" /> Rapid Response Guarantee
              </div>
              <p className="text-slate-muted leading-relaxed">
                Direct enquiries submitted through your customer dashboard are routed immediately to verified stay operators via in-app notifications.
              </p>
            </div>
          </div>

          {/* Interactive Contact Form */}
          <div className="lg:col-span-2 bg-white p-8 rounded-3xl shadow-sm border border-black/5">
            {submitted ? (
              <div className="py-16 text-center space-y-4">
                <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
                <h3 className="text-2xl font-serif font-bold text-forest-green">Message Received</h3>
                <p className="text-xs text-slate-muted max-w-md mx-auto">
                  Thank you for reaching out, {name}. A member of our Western Ghats concierge desk will reply to <span className="font-bold text-charcoal">{email}</span> within 4 business hours.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-6 py-2.5 rounded-full bg-forest-green text-white text-xs font-bold hover:bg-forest-green/90 transition"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <h2 className="text-xl font-serif font-bold text-forest-green">Send Us a Direct Message</h2>
                  <p className="text-xs text-slate-muted mt-1">
                    Fill out the form below and we will get back to you promptly.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Your Full Name</label>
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
                    <label className="block text-xs font-bold text-charcoal mb-1">Email Address</label>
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
                  <label className="block text-xs font-bold text-charcoal mb-1">Inquiry Category</label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full border border-black/10 rounded-2xl p-3 text-xs bg-warm-ivory text-charcoal font-medium"
                  >
                    <option value="traveler_support">Existing Booking or Itinerary Assistance</option>
                    <option value="host_partner">List My Homestay or Resort on AAVORA</option>
                    <option value="press_media">Media, Photography, or Conservation Queries</option>
                    <option value="general">General Information</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">How can we assist you?</label>
                  <textarea
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Provide details about your requested dates, stay requirements, or host property..."
                    className="w-full border border-black/10 rounded-2xl p-3 text-xs bg-warm-ivory text-charcoal focus:outline-none focus:ring-2 focus:ring-forest-green/20"
                  ></textarea>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-8 py-3 bg-forest-green text-white rounded-full text-xs font-bold hover:bg-forest-green/90 transition shadow-sm"
                  >
                    Send Message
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
