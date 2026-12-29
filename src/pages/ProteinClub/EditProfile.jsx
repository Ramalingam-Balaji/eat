import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Camera, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { useProteinClubAuth } from "../../context/ProteinClubAuthContext";
import { clubImages } from "./data/communities";
import { clubCities, clubInterests } from "./data/joinOptions";

const avatarPresets = [
  { label: "Fitness Member", url: clubImages.hero },
  { label: "Build Muscle", url: clubImages.buildMuscle },
  { label: "Meal Prep", url: clubImages.mealBowl },
  { label: "Wellness", url: clubImages.women },
];

const dietOptions = ["Veg", "Non-Veg", "Eggetarian", "Vegan"];

/** Edit Profile: everything beyond the few details asked when joining. */
export default function EditProfile() {
  const navigate = useNavigate();
  const { user, profile, privateInfo, saveProfile, showToast } = useProteinClubAuth();
  const [saveBusy, setSaveBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [form, setForm] = useState(() => ({
    fullName: profile?.displayName || privateInfo?.fullName || user?.displayName || "",
    mobile: privateInfo?.mobile || user?.phoneNumber || "",
    email: privateInfo?.email || user?.email || "",
    age: String(privateInfo?.age || ""),
    gender: privateInfo?.gender || "",
    location: profile?.location || clubCities[0],
    interest: profile?.interest || "",
    dietPreference: profile?.dietPreference || "",
    photoURL: profile?.photoURL || user?.photoURL || "",
  }));

  // Not a member yet: the join steps come first.
  if (!profile) return <Navigate to="/protein-club/login" replace />;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    if (!form.fullName.trim()) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    setSaveBusy(true);
    try {
      await saveProfile(form);
      showToast("Profile updated!");
      navigate("/protein-club/my-club");
    } catch (err) {
      setErrorMsg(err?.message || "Could not save profile.");
      setSaveBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-protein-surface px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-3xl border border-theme-border bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-protein-dark sm:text-3xl">Edit Your Profile</h1>
        <p className="mt-1 text-sm text-gray-600">
          Your mobile number and email stay private and are never posted publicly.
        </p>
        {errorMsg && (
          <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {errorMsg}
          </div>
        )}
        <form onSubmit={handleSaveProfile} className="mt-5 space-y-5">
          {/* Profile Photo + Presets */}
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-theme-border bg-protein-surface p-4">
            <div className="relative h-16 w-16 overflow-hidden rounded-full border-2 border-protein-green bg-protein-soft">
              {form.photoURL ? (
                <img
                  src={form.photoURL}
                  alt="Profile preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-protein-green">
                  <UserRound size={28} />
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 text-xs font-bold text-gray-700">
                <Camera size={14} className="text-protein-green" /> Choose Profile Avatar
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {avatarPresets.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, photoURL: preset.url }))
                    }
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      form.photoURL === preset.url
                        ? "border-protein-green bg-protein-green text-white"
                        : "border-gray-200 bg-white text-gray-700 hover:border-theme-border-strong"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Full Name & Age */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-gray-800">
                Full Name <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-protein-green">
                <UserRound size={17} className="text-gray-400" />
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, fullName: e.target.value }))
                  }
                  placeholder="Manoj Kumar"
                  className="w-full bg-transparent text-sm outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-gray-800">
                Age
              </label>
              <input
                type="number"
                min={10}
                max={110}
                value={form.age}
                onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
                className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-protein-green"
              />
            </div>
          </div>

          {/* Mobile & Email */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-gray-800">
                Mobile Number
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-protein-green">
                <Phone size={17} className="text-gray-400" />
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, mobile: e.target.value }))
                  }
                  placeholder="+91 98765 43210"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-gray-800">
                Email Address
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-protein-green">
                <Mail size={17} className="text-gray-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, email: e.target.value }))
                  }
                  placeholder="you@example.com"
                  className="w-full bg-transparent text-sm outline-none"
                />
              </div>
            </div>
          </div>

          {/* Gender & Location */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-gray-800">
                Gender
              </label>
              <div className="grid grid-cols-3 gap-2">
                {["Male", "Female", "Other"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, gender: g }))}
                    className={`rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                      form.gender === g
                        ? "border-protein-green bg-protein-soft text-protein-dark"
                        : "border-gray-200 bg-white text-gray-700"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-bold text-gray-800">
                Location
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-gray-300 px-3 py-2.5 focus-within:border-protein-green">
                <MapPin size={17} className="text-gray-400" />
                <select
                  value={form.location}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, location: e.target.value }))
                  }
                  className="w-full bg-transparent text-sm outline-none"
                >
                  {(clubCities.includes(form.location) ? clubCities : [form.location, ...clubCities]).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Primary interest */}
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-800">Primary Interest</label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {clubInterests.map(({ label }) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={form.interest === label}
                  onClick={() => setForm((p) => ({ ...p, interest: label }))}
                  className={`rounded-xl border px-2 py-2.5 text-xs font-bold transition sm:text-sm ${
                    form.interest === label
                      ? "border-protein-green bg-protein-green text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:border-theme-border-strong"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Diet Preference */}
          <div>
            <label className="mb-1.5 block text-sm font-bold text-gray-800">
              Diet Preference
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {dietOptions.map((diet) => (
                <button
                  key={diet}
                  type="button"
                  onClick={() =>
                    setForm((p) => ({ ...p, dietPreference: diet }))
                  }
                  className={`rounded-xl border py-2.5 text-xs font-bold transition sm:text-sm ${
                    form.dietPreference === diet
                      ? "border-protein-green bg-protein-green text-white"
                      : "border-gray-200 bg-white text-gray-700 hover:border-theme-border-strong"
                  }`}
                >
                  {diet}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="submit"
              disabled={saveBusy}
              className="ep-btn ep-btn-teal w-full sm:w-auto"
            >
              {saveBusy ? "Saving..." : "Save Changes"}
                <ArrowRight size={17} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
