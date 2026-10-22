"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getOwnerTeam, inviteTeamMember } from "@/lib/api";
import {
  Users,
  UserPlus,
  ShieldCheck,
  Mail,
  Phone,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  X,
  Building,
  FileText
} from "lucide-react";

export const dynamic = "force-dynamic";

export default function OwnerTeamPage() {
  const router = useRouter();
  const { user, isHost, isAdmin, isLoading: authLoading } = useAuth();

  const [teamData, setTeamData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState("Staff");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && !isHost && !isAdmin) {
      router.push("/");
    }
  }, [user, isHost, isAdmin, authLoading, router]);

  const fetchTeam = async () => {
    try {
      setLoading(true);
      const data = await getOwnerTeam();
      setTeamData(data);
    } catch (err: any) {
      console.error("Failed to load team data", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && (isHost || isAdmin)) {
      fetchTeam();
    }
  }, [user, isHost, isAdmin]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    try {
      setSubmitting(true);
      setError(null);
      await inviteTeamMember(inviteEmail, inviteRole);
      setMessage(`Invitation sent to ${inviteEmail} with role ${inviteRole}.`);
      setIsInviteModalOpen(false);
      setInviteEmail("");
      fetchTeam();
    } catch (err: any) {
      setError(err.message || "Failed to invite team member.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-ivory py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation & Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              href="/owner"
              className="inline-flex items-center text-xs font-semibold text-slate-muted hover:text-forest-green mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Dashboard
            </Link>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-forest-green">
              Organization & Team Management
            </h1>
            <p className="text-sm text-slate-muted">
              Manage organization business profile, staff members, and property operations permissions.
            </p>
          </div>

          <button
            onClick={() => setIsInviteModalOpen(true)}
            className="inline-flex items-center px-4 py-2.5 bg-forest-green text-white rounded-xl text-sm font-semibold hover:bg-forest-green/90 transition shadow-sm"
          >
            <UserPlus className="w-4 h-4 mr-2" /> Invite Member
          </button>
        </div>

        {/* Alerts */}
        {message && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-sm flex items-center justify-between">
            <div className="flex items-center">
              <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-600 flex-shrink-0" />
              <span>{message}</span>
            </div>
            <button onClick={() => setMessage(null)} className="text-emerald-600 hover:text-emerald-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm flex items-center justify-between">
            <div className="flex items-center">
              <AlertCircle className="w-4 h-4 mr-2 text-red-600 flex-shrink-0" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-red-600 hover:text-red-800">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading ? (
          <div className="p-16 text-center bg-white rounded-2xl border border-black/5">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-forest-green border-t-transparent"></div>
            <p className="mt-3 text-sm text-slate-muted">Loading organization data...</p>
          </div>
        ) : !teamData ? (
          <div className="p-12 text-center bg-white rounded-2xl border border-black/5">
            <p className="text-sm text-slate-muted">No organization record found.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Organization Overview Card */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Building className="w-6 h-6 text-forest-green" />
                  <h2 className="text-xl font-bold text-forest-green">{teamData.organizationName}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 flex items-center">
                    <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Verified Host
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-muted">
                  <span className="flex items-center">
                    <Mail className="w-3.5 h-3.5 mr-1" /> {teamData.contactEmail}
                  </span>
                  <span className="flex items-center">
                    <Phone className="w-3.5 h-3.5 mr-1" /> {teamData.contactPhone}
                  </span>
                  {teamData.taxId && (
                    <span className="flex items-center">
                      <FileText className="w-3.5 h-3.5 mr-1" /> GSTIN: {teamData.taxId}
                    </span>
                  )}
                </div>
              </div>

              <div className="px-4 py-3 bg-muted-sage/30 rounded-xl text-xs text-charcoal space-y-1">
                <p className="font-bold text-forest-green">Multi-Tenant Isolation Active</p>
                <p className="text-slate-muted">
                  Private business data is cryptographically and transactionally isolated.
                </p>
              </div>
            </div>

            {/* Team Members List */}
            <div className="bg-white rounded-2xl shadow-sm border border-black/5 overflow-hidden">
              <div className="p-5 border-b border-black/5 flex items-center justify-between">
                <h3 className="text-base font-serif font-bold text-forest-green flex items-center">
                  <Users className="w-5 h-5 mr-2 text-forest-green" /> Authorized Team Members
                </h3>
                <span className="text-xs font-semibold text-slate-muted">
                  {teamData.members.length} members
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-muted-sage/30 text-xs font-bold text-slate-muted uppercase border-b border-black/5">
                    <tr>
                      <th className="py-3 px-5">Name & Email</th>
                      <th className="py-3 px-5 text-center">Assigned Role</th>
                      <th className="py-3 px-5 text-center">Joined On</th>
                      <th className="py-3 px-5 text-right">Access Level</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/5 text-charcoal">
                    {teamData.members.map((member: any) => (
                      <tr key={member.membershipId} className="hover:bg-warm-ivory/50 transition">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-forest-green">{member.fullName}</div>
                          <div className="text-xs text-slate-muted">{member.email}</div>
                        </td>
                        <td className="py-3.5 px-5 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                              member.role === "Owner"
                                ? "bg-purple-100 text-purple-800"
                                : member.role === "Admin"
                                ? "bg-blue-100 text-blue-800"
                                : member.role === "Manager"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-forest-green/10 text-forest-green"
                            }`}
                          >
                            {member.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-5 text-center text-xs text-slate-muted">
                          {new Date(member.joinedAtUtc).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 px-5 text-right text-xs font-medium text-slate-muted">
                          {member.role === "Owner"
                            ? "Full Organization Control"
                            : member.role === "Admin"
                            ? "Properties, Rates, Staff"
                            : member.role === "Manager"
                            ? "Bookings & Inquiries"
                            : "Operational Staff"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Modal: Invite Member */}
        {isInviteModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
            <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-black/5 animate-in fade-in zoom-in-95">
              <div className="flex items-center justify-between pb-3 border-b border-black/5">
                <h3 className="text-lg font-serif font-bold text-forest-green flex items-center">
                  <UserPlus className="w-5 h-5 mr-2" /> Invite Team Member
                </h3>
                <button
                  onClick={() => setIsInviteModalOpen(false)}
                  className="p-1 rounded-full text-slate-muted hover:bg-black/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleInvite} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="colleague@yourproperty.com"
                    className="w-full border border-black/10 rounded-lg p-2.5 text-sm bg-warm-ivory text-charcoal"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Operational Role</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value)}
                    className="w-full border border-black/10 rounded-lg p-2.5 text-sm bg-warm-ivory text-charcoal font-medium"
                  >
                    <option value="Admin">Admin (Can manage properties, pricing, and view revenue)</option>
                    <option value="Manager">Manager (Can manage bookings and enquiries)</option>
                    <option value="Staff">Staff (Can view arrivals and departures)</option>
                  </select>
                </div>

                <p className="text-[11px] text-slate-muted">
                  An account access invitation will be granted to this email with default credentials for the team member.
                </p>

                <div className="pt-2 flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setIsInviteModalOpen(false)}
                    className="px-4 py-2 border border-black/10 rounded-lg text-sm font-semibold text-charcoal hover:bg-black/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 bg-forest-green text-white rounded-lg text-sm font-semibold hover:bg-forest-green/90 transition"
                  >
                    {submitting ? "Inviting..." : "Grant Membership"}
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
