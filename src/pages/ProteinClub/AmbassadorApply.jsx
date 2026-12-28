import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Briefcase, CalendarClock, Check, Clock, Crown, Mail, MapPin, Phone, UserRound, XCircle } from "lucide-react";
import { useProteinClubAuth } from "../../context/ProteinClubAuthContext";
import { ErrorNote, Progress, Required, SignInStep, StepHeading, fieldBox, fieldInput } from "../../components/ProteinClub/JoinParts";
import { AMBASSADOR_DASHBOARD_URL, fetchAmbassadorStatus, phone10, submitAmbassadorApplication } from "../../services/ambassadorService";
import { clubCities } from "./data/joinOptions";
import { ambassadorInterests, experienceLevels, occupations } from "./data/ambassadorOptions";

/**
 * Applying to become a Protein Ambassador, with the same EatProtein account:
 *   sign in (skipped when signed in) -> basic details (filled in from the
 *   account) -> ambassador details -> submitted, with the ID and status.
 * Coming back to this page always shows the current status.
 */
const MY_CLUB = "/protein-club/my-club";
const OTHER_CITY = "Other";
const MAX_INTERESTS = 3;
const steps = ["Sign In", "Basic Details", "Ambassador Details", "Submitted"];

const textareaClass =
  "w-full rounded-xl border border-gray-300 bg-white px-3.5 py-3 text-base text-gray-900 !outline-none focus:border-protein-green focus:ring-2 focus:ring-protein-green/20";

function initialForm({ user, profile, privateInfo }) {
  const city = profile?.location || "";
  const listed = clubCities.includes(city);
  return {
    fullName: profile?.displayName || privateInfo?.fullName || user.displayName || "",
    mobile: phone10(privateInfo?.mobile || user.phoneNumber),
    email: privateInfo?.email || user.email || "",
    city: listed ? city : city ? OTHER_CITY : "",
    otherCity: listed ? "" : city,
    occupation: "",
    experience: "",
    interests: [],
    plan: "",
    why: "",
  };
}
const cityOf = (form) => (form.city === OTHER_CITY ? form.otherCity : form.city).trim();

function checkBasic(form) {
  const found = {};
  if (form.fullName.trim().length < 2) found.fullName = "Enter your full name.";
  if (!/^[6-9]\d{9}$/.test(form.mobile)) found.mobile = "Enter a valid 10-digit mobile number.";
  if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Enter a valid email, or leave it empty.";
  if (!form.city) found.city = "Select your city.";
  else if (cityOf(form).length < 2) found.otherCity = "Enter your city.";
  return found;
}
function checkAmbassador(form) {
  const found = {};
  if (!form.occupation) found.occupation = "Select your occupation.";
  if (!form.experience) found.experience = "Select your experience.";
  if (!form.interests.length) found.interests = "Select at least one area of interest.";
  if (form.plan.trim().length < 10) found.plan = "Tell us in a sentence how you will build your community.";
  if (form.why.trim().length < 10) found.why = "Tell us in a sentence why you want to become an ambassador.";
  return found;
}

/* ---------------------------------- Form --------------------------------- */
function ApplicationForm({ onSubmitted }) {
  const { user, profile, privateInfo, joinClub, saveProfile, logout } = useProteinClubAuth();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(() => initialForm({ user, profile, privateInfo }));
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [busy, setBusy] = useState(false);
  // The number they sign in with is also their dashboard login, so it stays as it is.
  const mobileKnown = Boolean(privateInfo?.mobile || user.phoneNumber);
  // ?step=2 lets the browser's Back button return to step 1.
  const second = params.get("step") === "2" && Object.keys(checkBasic(form)).length === 0;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [second]);

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };
  const toggleInterest = (name) =>
    set("interests", form.interests.includes(name) ? form.interests.filter((x) => x !== name) : [...form.interests, name].slice(0, MAX_INTERESTS));

  const showErrors = (found) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    if (!first) return false;
    const field = document.getElementById(`apply-${first}`);
    field?.focus({ preventScroll: true });
    field?.closest("div, fieldset")?.scrollIntoView({ block: "center" });
    return true;
  };

  const next = (e) => {
    e.preventDefault();
    if (!showErrors(checkBasic(form))) setParams({ step: "2" });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (showErrors(checkAmbassador(form))) return;
    const details = { fullName: form.fullName.trim(), mobile: `+91${form.mobile}`, email: form.email.trim(), city: cityOf(form) };
    setSaveError("");
    setBusy(true);
    try {
      if (!profile) {
        // Applying also makes them a Protein Club member: one account for every role.
        await joinClub({ ...details, interest: ambassadorInterests.find((x) => x.label === form.interests[0]).clubInterest });
      } else if (details.fullName !== profile.displayName || details.city !== profile.location || details.email !== (privateInfo?.email || "")) {
        await saveProfile({ ...profile, ...privateInfo, ...details, location: details.city });
      }
      const application = await submitAmbassadorApplication({
        user,
        profile,
        data: {
          name: details.fullName, phone: form.mobile, email: details.email, city: details.city,
          occupation: form.occupation, experience: form.experience, interests: form.interests, plan: form.plan.trim(), why: form.why.trim(),
        },
      });
      onSubmitted(application);
    } catch (err) {
      setSaveError(err?.message || "Could not submit your application. Please try again.");
      setBusy(false);
    }
  };

  const label = (key, text, required = true) => (
    <label htmlFor={`apply-${key}`} className="mb-1.5 block text-sm font-bold text-gray-800">
      {text}
      {required ? <Required /> : <span className="font-medium text-gray-600"> (optional)</span>}
    </label>
  );
  const fieldError = (key) =>
    errors[key] ? <p id={`apply-${key}-error`} className="mt-1.5 text-sm font-medium text-red-700">{errors[key]}</p> : null;
  const aria = (key) => ({
    id: `apply-${key}`,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `apply-${key}-error` : undefined,
  });
  const select = (key, text, icon, placeholder, options) => {
    const Icon = icon;
    return (
      <div>
        {label(key, text)}
        <div className={fieldBox}>
          <Icon size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
          <select {...aria(key)} value={form[key]} onChange={(e) => set(key, e.target.value)} className={fieldInput}>
            <option value="" disabled>{placeholder}</option>
            {options.map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
        </div>
        {fieldError(key)}
      </div>
    );
  };

  if (!second) {
    return (
      <div>
        <StepHeading badge="Step 1 of 2" title="Your Basic Details" text="Confirm or update your profile details." />
        <p className="mt-3 text-sm text-gray-600">
          Signed in with <strong className="text-gray-900">{user.phoneNumber || user.email || "Google"}</strong>.{" "}
          <button type="button" onClick={logout} className="font-bold text-protein-green underline underline-offset-2">Not you?</button>
        </p>
        <form noValidate onSubmit={next} className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
          <div>
            {label("fullName", "Full Name")}
            <div className={fieldBox}>
              <UserRound size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
              <input {...aria("fullName")} type="text" autoComplete="name" maxLength={80} value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)} placeholder="Your full name" className={fieldInput} />
            </div>
            {fieldError("fullName")}
          </div>
          <div>
            {label("mobile", "Mobile Number")}
            <div className={`${fieldBox} ${mobileKnown ? "bg-gray-50" : ""}`}>
              <Phone size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
              <span className="border-r border-gray-200 pr-2.5 font-semibold text-gray-700">+91</span>
              <input {...aria("mobile")} type="tel" autoComplete="tel-national" readOnly={mobileKnown} value={form.mobile}
                onChange={(e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile number" className={fieldInput} />
              {mobileKnown && <Check size={18} aria-label="From your account" className="shrink-0 text-protein-green" />}
            </div>
            {fieldError("mobile")}
          </div>
          <div>
            {label("email", "Email", false)}
            <div className={fieldBox}>
              <Mail size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
              <input {...aria("email")} type="email" autoComplete="email" maxLength={160} value={form.email}
                onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" className={fieldInput} />
            </div>
            {fieldError("email")}
          </div>
          <div>
            {label("city", "City")}
            <div className={fieldBox}>
              <MapPin size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
              <select {...aria("city")} value={form.city} onChange={(e) => set("city", e.target.value)} className={fieldInput}>
                <option value="" disabled>Select your city</option>
                {[...clubCities, OTHER_CITY].map((city) => <option key={city} value={city}>{city}</option>)}
              </select>
            </div>
            {fieldError("city")}
            {form.city === OTHER_CITY && (
              <>
                <div className={`${fieldBox} mt-2.5`}>
                  <input {...aria("otherCity")} type="text" aria-label="Your city" maxLength={60} value={form.otherCity}
                    onChange={(e) => set("otherCity", e.target.value)} placeholder="Type your city" className={fieldInput} />
                </div>
                {fieldError("otherCity")}
              </>
            )}
          </div>
          <button type="submit" className="ep-btn ep-btn-teal col-span-full w-full">Continue <ArrowRight size={19} /></button>
        </form>
      </div>
    );
  }

  return (
    <div>
      <StepHeading badge="Step 2 of 2" title="Ambassador Details" text="Tell us a bit about yourself and your community." />
      <ErrorNote>{saveError}</ErrorNote>
      <form noValidate onSubmit={submit} className="mt-5 grid gap-x-5 gap-y-4 sm:grid-cols-2">
        {select("occupation", "Occupation / Profession", Briefcase, "Select your occupation", occupations)}
        {select("experience", "Experience", CalendarClock, "Select your experience", experienceLevels)}

        <fieldset className="col-span-full min-w-0" aria-describedby={errors.interests ? "apply-interests-error" : undefined}>
          <legend className="mb-1.5 text-sm font-bold text-gray-800">
            Areas of Interest <span className="font-medium text-gray-600">(Select up to {MAX_INTERESTS})</span><Required />
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ambassadorInterests.map(({ label: name, icon: Icon }, index) => {
              const on = form.interests.includes(name);
              const full = !on && form.interests.length >= MAX_INTERESTS;
              return (
                <label
                  key={name}
                  className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-protein-green/40 ${
                    on ? "border-protein-green bg-theme-surface-alt text-protein-dark" : "border-gray-300 bg-white text-gray-800"
                  } ${full ? "cursor-not-allowed opacity-55" : "cursor-pointer hover:border-theme-border-strong"}`}
                >
                  <input type="checkbox" id={index === 0 ? "apply-interests" : undefined} checked={on} disabled={full} onChange={() => toggleInterest(name)} className="sr-only" />
                  <Icon size={20} aria-hidden="true" className="shrink-0 text-protein-green" />
                  <span className="flex-1">{name}</span>
                  {on && <Check size={18} aria-hidden="true" className="text-protein-green" />}
                </label>
              );
            })}
          </div>
          {fieldError("interests")}
        </fieldset>

        <div>
          {label("plan", "Your Community Plan")}
          <textarea {...aria("plan")} rows={3} maxLength={1000} value={form.plan} onChange={(e) => set("plan", e.target.value)}
            placeholder="Who will you bring together, and how many members do you expect?" className={textareaClass} />
          {fieldError("plan")}
        </div>
        <div>
          {label("why", "Why do you want to become an Ambassador?")}
          <textarea {...aria("why")} rows={3} maxLength={1000} value={form.why} onChange={(e) => set("why", e.target.value)}
            placeholder="Share what motivates you" className={textareaClass} />
          {fieldError("why")}
        </div>

        <p className="col-span-full text-sm text-gray-600">
          By submitting you agree to the <Link to="/terms" className="font-semibold text-protein-green underline">Community Guidelines</Link> and{" "}
          <Link to="/privacy" className="font-semibold text-protein-green underline">Privacy Policy</Link>.
        </p>
        <div className="col-span-full flex flex-col-reverse gap-3 sm:flex-row">
          <button type="button" disabled={busy} onClick={() => setParams({})} className="ep-btn ep-btn-outline sm:w-1/3"><ArrowLeft size={19} /> Back</button>
          <button type="submit" disabled={busy} className="ep-btn ep-btn-primary flex-1">{busy ? "Submitting..." : "Submit Application"} <ArrowRight size={19} /></button>
        </div>
      </form>
    </div>
  );
}

/* --------------------------------- Status -------------------------------- */
const formatDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

function StatusTable({ application, status, tone }) {
  return (
    <dl className="mx-auto mt-5 max-w-md divide-y divide-theme-border rounded-2xl border border-theme-border bg-theme-surface px-4 text-left text-base">
      <div className="flex justify-between gap-3 py-3"><dt className="text-gray-600">Application ID</dt><dd className="font-bold text-protein-dark">{application.id}</dd></div>
      <div className="flex justify-between gap-3 py-3"><dt className="text-gray-600">Status</dt><dd className={`rounded-full px-3 py-0.5 text-sm font-bold ${tone}`}>{status}</dd></div>
      <div className="flex justify-between gap-3 py-3"><dt className="text-gray-600">Submitted on</dt><dd className="font-semibold text-gray-900">{formatDate(application.createdAt)}</dd></div>
    </dl>
  );
}

const Emblem = ({ icon, className }) => {
  const Icon = icon;
  return (
    <span className={`mx-auto grid h-20 w-20 place-items-center rounded-full shadow-lg ring-8 ring-theme-surface-alt ${className}`}>
      <Icon size={42} strokeWidth={2.5} aria-hidden="true" />
    </span>
  );
};

function UnderReview({ application }) {
  return (
    <div className="text-center">
      <Emblem icon={Check} className="bg-protein-green text-white" />
      <h1 className="mt-6 text-2xl font-bold text-protein-dark sm:text-3xl">Application Submitted!</h1>
      <p className="mx-auto mt-2 max-w-md text-base text-gray-600">Thank you for applying to become an EatProtein Protein Ambassador.</p>
      <StatusTable application={application} status="Under Review" tone="bg-theme-accent-soft text-theme-accent" />
      <p className="mt-4 flex items-start justify-center gap-2 text-sm text-gray-700"><Clock size={18} aria-hidden="true" className="shrink-0 text-protein-green" /> We’ll review and update you within 3–5 working days.</p>
      <Link to={MY_CLUB} className="ep-btn ep-btn-teal mt-5 w-full">Go to My Profile <ArrowRight size={19} /></Link>
    </div>
  );
}

function Rejected({ application, onApplyAgain }) {
  return (
    <div className="text-center">
      <Emblem icon={XCircle} className="bg-gray-500 text-white" />
      <h1 className="mt-6 text-2xl font-bold text-protein-dark sm:text-3xl">Application Not Approved</h1>
      <p className="mx-auto mt-2 max-w-md text-base text-gray-600">We couldn’t approve this application. You are still a Protein Club member and can apply again.</p>
      <StatusTable application={application} status="Not Approved" tone="bg-red-50 text-red-700" />
      {application.adminNote && <p className="mx-auto mt-4 max-w-md rounded-xl bg-gray-50 px-4 py-3 text-left text-sm text-gray-800"><strong>Note from our team:</strong> {application.adminNote}</p>}
      <button type="button" onClick={onApplyAgain} className="ep-btn ep-btn-primary mt-5 w-full">Apply Again <ArrowRight size={19} /></button>
    </div>
  );
}

function Approved({ ambassador }) {
  const names = ambassador.communities.map((c) => c.title).join(", ");
  return (
    <div className="text-center">
      <Emblem icon={Crown} className="bg-theme-accent text-white" />
      <h1 className="mt-6 text-2xl font-bold text-protein-dark sm:text-3xl">You’re a {ambassador.title}!</h1>
      <p className="mx-auto mt-2 max-w-md text-base text-gray-600">
        {names ? <>Your community: <strong className="text-gray-900">{names}</strong>.</> : "Our team will assign your community soon."}
      </p>
      <p className="mx-auto mt-4 max-w-md rounded-xl bg-theme-surface-alt px-4 py-3 text-base text-protein-dark">
        Sign in to your Ambassador Dashboard with the same mobile number: <strong className="whitespace-nowrap">+91 {ambassador.phone}</strong>
      </p>
      {AMBASSADOR_DASHBOARD_URL && <a href={AMBASSADOR_DASHBOARD_URL} target="_blank" rel="noreferrer" className="ep-btn ep-btn-primary mt-5 w-full">Open Ambassador Dashboard <ArrowRight size={19} /></a>}
      <Link to={MY_CLUB} className="ep-btn ep-btn-outline mt-3 w-full">Go to My Profile</Link>
    </div>
  );
}

/* ---------------------------------- Page --------------------------------- */
export default function AmbassadorApply() {
  const { user, profile, privateInfo } = useProteinClubAuth();
  const uid = user?.uid;
  const [status, setStatus] = useState(null); // { uid, application, ambassador } | { uid, error }
  const [again, setAgain] = useState(false);

  const load = useCallback(async () => {
    if (!uid) return;
    try {
      setStatus({ uid, ...(await fetchAmbassadorStatus({ user, profile, privateInfo })) });
    } catch (err) {
      setStatus({ uid, error: err.message });
    }
    // Only when the account changes; saving the profile while submitting must not reload the form.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);
  useEffect(() => {
    load();
  }, [load]);

  const current = status?.uid === uid ? status : null;
  const application = again ? null : current?.application;
  // An approved application without an active role means the role has ended: they may apply again.
  const waiting = application?.status === "pending";
  const rejected = application?.status === "rejected";
  const filling = user && current && !current.error && !current.ambassador && !waiting && !rejected;
  const [params, setParams] = useSearchParams();
  const step = !user ? 0 : filling ? (params.get("step") === "2" ? 2 : 1) : 3;

  let body;
  if (!user) body = <SignInStep badge="Protein Ambassador" title="Sign In / Register to Apply" text="Use your EatProtein account. New here? We create one with your mobile number or Google." />;
  else if (!current) body = <p role="status" className="py-10 text-center text-gray-600">Loading your application…</p>;
  else if (current.error) {
    body = (
      <div className="text-center">
        <h1 className="text-2xl font-bold text-protein-dark">Please try again</h1>
        <ErrorNote>{current.error}</ErrorNote>
        <button type="button" onClick={() => { setStatus(null); load(); }} className="ep-btn ep-btn-teal mt-5 w-full">Try Again</button>
      </div>
    );
  } else if (current.ambassador) body = <Approved ambassador={current.ambassador} />;
  else if (waiting) body = <UnderReview application={application} />;
  else if (rejected) body = <Rejected application={application} onApplyAgain={() => { setParams({}, { replace: true }); setAgain(true); }} />;
  else body = <ApplicationForm key={uid} onSubmitted={(record) => { setParams({}, { replace: true }); setAgain(false); setStatus({ uid, application: record, ambassador: null }); }} />;

  return (
    <div className="flex min-h-[calc(100vh/var(--app-zoom,1)-90px)] flex-col justify-center bg-protein-surface px-4 py-6 sm:px-6 lg:px-8">
      {!current?.error && (!user || current) && <Progress label="Application steps" steps={steps} current={step} />}
      <section className={`mx-auto w-full rounded-3xl border border-theme-border bg-white p-5 shadow-card sm:p-7 ${filling ? "max-w-4xl" : "max-w-xl"}`}>
        {body}
      </section>
      <p className="mt-4 text-center text-sm">
        <Link to="/protein-club/ambassador" className="font-bold text-protein-green underline underline-offset-2">About the Protein Ambassador program</Link>
      </p>
    </div>
  );
}
