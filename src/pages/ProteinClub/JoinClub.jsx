import React, { useEffect, useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Check,
  Mail,
  MapPin,
  Phone,
  UserPlus,
  UserRound,
  UserRoundCheck,
  Users,
} from "lucide-react";
import { useProteinClubAuth } from "../../context/ProteinClubAuthContext";
import { ErrorNote, Progress, Required, SignInStep, StepHeading, fieldBox, fieldInput } from "../../components/ProteinClub/JoinParts";
import { rememberReferral } from "../../services/ambassadorService";
import { clubCities, clubInterests } from "./data/joinOptions";

/**
 * Joining the Protein Club, one short page per step:
 *   start   /protein-club/join            Join button
 *   signin  /protein-club/login|register  Mobile OTP or Google
 *   details /protein-club/join/details    city + interest (name only if new)
 *   welcome /protein-club/join/welcome    done
 * Age, weight, goals and health details are never asked here.
 *
 * `location.state.from` (set by pages that need an account, e.g. the kit
 * checkout) is carried through every step so the member returns there.
 */
const MY_CLUB = "/protein-club/my-club";
const OTHER_CITY = "Other";

const stepNames = ["Sign In", "Your Details", "Member"];
const stepIndex = { start: -1, signin: 0, details: 1, welcome: 2 };

/* ------------------------------- Step: Join ------------------------------ */
const flows = [
  { title: "Existing User", icon: UserRoundCheck, steps: ["Sign in", "Select interest & Join"], count: "1 step" },
  { title: "New User", icon: UserPlus, steps: ["Register (OTP/Google)", "Select interest & Join"], count: "2 steps" },
];

function TwoFlows() {
  return (
    <section className="mx-auto mt-5 grid w-full max-w-6xl gap-4 rounded-3xl border border-theme-border bg-white px-5 py-4 sm:px-6 lg:grid-cols-[auto_1fr_1fr] lg:items-center lg:divide-x lg:divide-theme-border-strong">
      <h2 className="flex items-center gap-3 text-xl font-bold text-protein-dark">
        <Users size={30} aria-hidden="true" className="text-protein-green" /> Two Simple Flows
      </h2>
      {flows.map(({ title, icon: Icon, steps, count }) => (
        <div key={title} className="flex items-start gap-3 lg:pl-5">
          <Icon size={28} aria-hidden="true" className="mt-0.5 shrink-0 text-protein-green" />
          <div>
            <h3 className="flex flex-wrap items-center gap-2 text-base font-bold text-protein-green">
              {title}
              <span className="rounded-full bg-theme-surface-alt px-2.5 py-0.5 text-xs font-bold">{count}</span>
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-gray-700">
              {steps[0]} <ArrowRight size={14} aria-hidden="true" /> {steps[1]}
            </p>
          </div>
        </div>
      ))}
    </section>
  );
}

function StartStep({ state }) {
  return (
    <div className="text-center">
      <h1 className="text-2xl font-bold text-protein-dark sm:text-3xl">Join Protein Club</h1>
      <p className="mt-1.5 text-base text-gray-600">Free to join. Start your health journey with EatProtein.</p>
      <span className="mx-auto my-4 grid h-20 w-20 place-items-center rounded-full bg-theme-surface-alt text-protein-green">
        <Users size={44} aria-hidden="true" />
      </span>
      <Link to="/protein-club/register" state={state} className="ep-btn ep-btn-primary w-full">
        Join Protein Club <ArrowRight size={19} />
      </Link>
      <p className="mt-4 text-base text-gray-700">
        Already a member?{" "}
        <Link to="/protein-club/login" state={state} className="font-bold text-protein-green underline underline-offset-2">
          Sign In
        </Link>
      </p>
    </div>
  );
}

/* ------------------------------ Step: Details ---------------------------- */
function DetailsStep() {
  const { user, privateInfo, joinClub, logout } = useProteinClubAuth();
  // An existing EatProtein account already has a name; only ask new users.
  const askName = user.isNewUser !== false || !user.displayName;
  const knownMobile = privateInfo?.mobile || user.phoneNumber || "";
  const knownEmail = privateInfo?.email || user.email || "";

  const [form, setForm] = useState({
    fullName: "",
    mobile: "",
    email: "",
    city: "",
    otherCity: "",
    interest: "",
  });
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const city = (form.city === OTHER_CITY ? form.otherCity : form.city).trim();
    const found = {};
    if (askName && form.fullName.trim().length < 2) found.fullName = "Enter your full name.";
    if (!knownMobile && !/^[6-9]\d{9}$/.test(form.mobile)) found.mobile = "Enter a valid 10-digit mobile number.";
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = "Enter a valid email, or leave it empty.";
    if (!form.city) found.city = "Select your city.";
    else if (city.length < 2) found.otherCity = "Enter your city.";
    if (!form.interest) found.interest = "Select one interest.";
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      const field = document.getElementById(`join-${first}`);
      field?.focus({ preventScroll: true });
      field?.closest("div, fieldset")?.scrollIntoView({ block: "center" });
      return;
    }

    setSaveError("");
    setBusy(true);
    try {
      // JoinClub shows the welcome page as soon as the profile exists.
      await joinClub({
        fullName: askName ? form.fullName : user.displayName,
        mobile: knownMobile || `+91${form.mobile}`,
        email: form.email.trim() || knownEmail,
        city,
        interest: form.interest,
      });
    } catch (err) {
      setSaveError(err?.message || "Could not complete your registration. Please try again.");
      setBusy(false);
    }
  };

  const label = (key, text, required) => (
    <label htmlFor={`join-${key}`} className="mb-1.5 block text-sm font-bold text-gray-800">
      {text}
      {required ? <Required /> : <span className="font-medium text-gray-600"> (optional)</span>}
    </label>
  );
  const fieldError = (key) =>
    errors[key] ? <p id={`join-${key}-error`} className="mt-1.5 text-sm font-medium text-red-700">{errors[key]}</p> : null;
  const aria = (key) => ({
    id: `join-${key}`,
    "aria-invalid": Boolean(errors[key]),
    "aria-describedby": errors[key] ? `join-${key}-error` : undefined,
  });

  return (
    <div>
      <StepHeading
        badge="Step 2"
        title="Complete & Join"
        text={
          askName
            ? "Just a few details to personalize your community experience."
            : `Welcome back, ${user.displayName}! Choose your city and interest to join.`
        }
      />
      <p className="mt-3 text-sm text-gray-600">
        Signed in with <strong className="text-gray-900">{user.phoneNumber || user.email || "Google"}</strong>.{" "}
        <button type="button" onClick={logout} className="font-bold text-protein-green underline underline-offset-2">
          Not you?
        </button>
      </p>
      <ErrorNote>{saveError}</ErrorNote>

      <form noValidate onSubmit={submit} className={`mt-5 grid gap-x-5 gap-y-4 ${askName ? "sm:grid-cols-2 lg:grid-cols-3" : ""}`}>
        {askName && (
          <div>
            {label("fullName", "Full Name", true)}
            <div className={fieldBox}>
              <UserRound size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
              <input {...aria("fullName")} type="text" autoComplete="name" maxLength={80} value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)} placeholder="Your full name" className={fieldInput} />
            </div>
            {fieldError("fullName")}
          </div>
        )}

        {!knownMobile && (
          <div>
            {label("mobile", "Mobile Number", true)}
            <div className={fieldBox}>
              <Phone size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
              <span className="border-r border-gray-200 pr-2.5 font-semibold text-gray-700">+91</span>
              <input {...aria("mobile")} type="tel" autoComplete="tel-national" value={form.mobile}
                onChange={(e) => set("mobile", e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="10-digit mobile number" className={fieldInput} />
            </div>
            {fieldError("mobile")}
          </div>
        )}

        {askName && !knownEmail && (
          <div>
            {label("email", "Email", false)}
            <div className={fieldBox}>
              <Mail size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
              <input {...aria("email")} type="email" autoComplete="email" maxLength={160} value={form.email}
                onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" className={fieldInput} />
            </div>
            {fieldError("email")}
          </div>
        )}

        <div className={askName ? "sm:col-span-2 lg:col-span-1" : ""}>
          {label("city", "City", true)}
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

        <fieldset className="col-span-full min-w-0" aria-describedby={errors.interest ? "join-interest-error" : undefined}>
          <legend className="mb-1.5 text-sm font-bold text-gray-800">
            Primary Interest <span className="font-medium text-gray-600">(Select one)</span><Required />
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {clubInterests.map(({ label: name, icon: Icon }, index) => (
              <label
                key={name}
                className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-3 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-protein-green/40 ${
                  form.interest === name
                    ? "border-protein-green bg-theme-surface-alt text-protein-dark"
                    : "border-gray-300 bg-white text-gray-800 hover:border-theme-border-strong"
                }`}
              >
                <input
                  type="radio"
                  name="interest"
                  id={index === 0 ? "join-interest" : undefined}
                  value={name}
                  checked={form.interest === name}
                  onChange={() => set("interest", name)}
                  className="sr-only"
                />
                <Icon size={20} aria-hidden="true" className="shrink-0 text-protein-green" />
                <span className="flex-1">{name}</span>
                {form.interest === name && <Check size={18} aria-hidden="true" className="text-protein-green" />}
              </label>
            ))}
          </div>
          {fieldError("interest")}
        </fieldset>

        <button type="submit" disabled={busy} className="ep-btn ep-btn-teal col-span-full w-full">
          {busy ? "Joining..." : "Join Protein Club"} <ArrowRight size={19} />
        </button>
      </form>
    </div>
  );
}

/* ------------------------------ Step: Welcome ---------------------------- */
function WelcomeStep({ returnTo }) {
  return (
    <div className="text-center">
      <span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-protein-green text-white shadow-lg ring-8 ring-theme-surface-alt">
        <Check size={54} strokeWidth={3} aria-hidden="true" />
      </span>
      <h1 className="mt-6 text-2xl font-bold text-protein-dark sm:text-3xl">You’re a Protein Club Member!</h1>
      <p className="mx-auto mt-2 max-w-md text-base text-gray-600">
        Welcome to the EatProtein community. Explore challenges, track your progress and earn Protein Coins.
      </p>
      {returnTo && (
        <Link to={returnTo} className="ep-btn ep-btn-primary mt-6 w-full">
          Continue Where You Left Off <ArrowRight size={19} />
        </Link>
      )}
      <Link to={MY_CLUB} className={`ep-btn w-full ${returnTo ? "ep-btn-outline mt-3" : "ep-btn-teal mt-6"}`}>
        Go to My Club <ArrowRight size={19} />
      </Link>
    </div>
  );
}

/* ---------------------------------- Page --------------------------------- */
export default function JoinClub({ step = "start" }) {
  const { user, profile } = useProteinClubAuth();
  const { state, search } = useLocation();
  // Invite links of ambassadors end in ?ref=EPA-10428.
  useEffect(() => rememberReferral(new URLSearchParams(search).get("ref")), [search]);
  const from = state?.from;
  const returnTo = from?.pathname ? `${from.pathname}${from.search || ""}` : "";

  // Send each visitor to the step they are really on.
  let redirect = "";
  if (step === "start" && profile) redirect = MY_CLUB;
  if (step === "signin" && user) redirect = profile ? returnTo || MY_CLUB : "/protein-club/join/details";
  if (step === "details" && !user) redirect = "/protein-club/login";
  if (step === "details" && profile) redirect = "/protein-club/join/welcome";
  if (step === "welcome" && !profile) redirect = user ? "/protein-club/join/details" : "/protein-club/join";
  if (redirect) return <Navigate to={redirect} replace state={state} />;

  return (
    <div className="flex min-h-[calc(100vh/var(--app-zoom,1)-90px)] flex-col justify-center bg-protein-surface px-4 py-6 sm:px-6 lg:px-8">
      <Progress label="Joining steps" steps={stepNames} current={stepIndex[step]} />
      <section
        className={`mx-auto w-full rounded-3xl border border-theme-border bg-white p-5 shadow-card sm:p-7 ${
          step === "details" ? "max-w-5xl" : "max-w-xl"
        }`}
      >
        {step === "start" && <StartStep state={state} />}
        {step === "signin" && <SignInStep />}
        {step === "details" && <DetailsStep />}
        {step === "welcome" && <WelcomeStep returnTo={returnTo} />}
      </section>
      {step === "start" && <TwoFlows />}
    </div>
  );
}
