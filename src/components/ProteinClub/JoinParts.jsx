/* eslint-disable react-refresh/only-export-components */
import React, { useState } from "react";
import { ArrowRight, Check, Phone } from "lucide-react";
import { useProteinClubAuth } from "../../context/ProteinClubAuthContext";

/** Pieces shared by the join pages and the ambassador application. */
export const fieldBox =
  "flex items-center gap-2.5 rounded-xl border border-gray-300 bg-white px-3.5 py-3 focus-within:border-protein-green focus-within:ring-2 focus-within:ring-protein-green/20";
export const fieldInput = "w-full min-w-0 bg-transparent text-base text-gray-900 !outline-none";

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" className="h-6 w-6 shrink-0" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.3 38 47 31.9 47 24.6z" />
      <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.700 24c0-1.600.3-3.200.8-4.600l-7.900-6.200A24 24 0 0 0 0 24c0 3.900.9 7.500 2.600 10.800l7.900-6.200z" />
      <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.200 1.500-4.900 2.300-8.200 2.300-6.300 0-11.600-4.200-13.500-9.900l-7.900 6.200C6.500 42.600 14.600 48 24 48z" />
    </svg>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return (
    <p role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
      {children}
    </p>
  );
}

export const Required = () => <span className="text-red-600" aria-hidden="true"> *</span>;

export function StepHeading({ badge, title, text }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h1 className="text-2xl font-bold text-protein-dark sm:text-3xl">{title}</h1>
        <span className="rounded-full bg-theme-surface-alt px-3 py-1 text-sm font-bold text-protein-green">{badge}</span>
      </div>
      <p className="mt-1.5 text-base text-gray-600">{text}</p>
    </>
  );
}

/* -------------------------------- Progress ------------------------------- */
export function Progress({ steps, current, label }) {
  return (
    <ol aria-label={label} className="mx-auto mb-5 flex w-full max-w-xl items-start">
      {steps.map((name, index) => {
        const done = index < current || current === steps.length - 1;
        const active = index === current;
        return (
          <li
            key={name}
            aria-current={active ? "step" : undefined}
            className="relative flex flex-1 flex-col items-center text-center"
          >
            {index > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-4 h-0.5 w-full ${index <= current ? "bg-protein-green" : "bg-gray-300"}`}
              />
            )}
            <span
              className={`relative z-10 grid h-8 w-8 place-items-center rounded-full text-sm font-bold ${
                done || active ? "bg-protein-green text-white" : "border border-gray-300 bg-white text-gray-600"
              }`}
            >
              {done ? <Check size={17} aria-label="Done" /> : index + 1}
            </span>
            <span className={`mt-1.5 text-xs font-semibold sm:text-sm ${done || active ? "text-protein-dark" : "text-gray-600"}`}>
              {name}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/* ------------------------------ Step: Sign in ---------------------------- */
export function SignInStep({
  badge = "Step 1",
  title = "Sign In / Register",
  text = "Use your existing EatProtein account or create a new one in seconds.",
}) {
  const { signInWithGoogle, signInWithPhone, showToast } = useProteinClubAuth();
  const [usePhone, setUsePhone] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(null); // set once the OTP was sent
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // After a successful sign-in the page moves on by itself.
  const run = async (action, fallback) => {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(err?.message || fallback);
    } finally {
      setBusy(false);
    }
  };

  const sendOtp = (e) => {
    e?.preventDefault();
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    run(async () => {
      // API: send the OTP from the backend. Demo: any 6-digit code is accepted.
      setPending(await signInWithPhone(`+91${phone}`));
      setOtp("");
      showToast(`OTP sent to +91 ${phone} (demo: enter any 6 digits)`);
    }, "Unable to send the OTP right now.");
  };

  const verifyOtp = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit OTP.");
      return;
    }
    run(() => pending.confirm(otp), "That OTP is not correct.");
  };

  const linkButton = "text-sm font-bold text-protein-green underline underline-offset-2 disabled:opacity-60";

  return (
    <div>
      <StepHeading badge={badge} title={title} text={text} />
      <ErrorNote>{error}</ErrorNote>

      {!usePhone && (
        <div className="mt-6 space-y-3">
          <button type="button" disabled={busy} onClick={() => { setError(""); setUsePhone(true); }} className="ep-btn ep-btn-teal w-full">
            <Phone size={20} aria-hidden="true" /> Continue with Mobile OTP
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => run(signInWithGoogle, "Could not sign in with Google. Please try again.")}
            className="ep-btn w-full border border-gray-300 bg-white text-gray-900 hover:bg-gray-50 focus-visible:ring-theme-primary/20"
          >
            <GoogleLogo /> {busy ? "Connecting..." : "Continue with Google"}
          </button>
        </div>
      )}

      {usePhone && !pending && (
        <form noValidate onSubmit={sendOtp} className="mt-6">
          <label htmlFor="join-phone" className="mb-1.5 block text-sm font-bold text-gray-800">Mobile Number</label>
          <div className={fieldBox}>
            <Phone size={18} aria-hidden="true" className="shrink-0 text-gray-500" />
            <span className="border-r border-gray-200 pr-2.5 font-semibold text-gray-700">+91</span>
            <input
              id="join-phone"
              type="tel"
              autoComplete="tel-national"
              autoFocus
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
              placeholder="10-digit mobile number"
              className={fieldInput}
            />
          </div>
          <button type="submit" disabled={busy} className="ep-btn ep-btn-teal mt-4 w-full">
            {busy ? "Sending OTP..." : "Send OTP"} <ArrowRight size={18} />
          </button>
          <p className="mt-4 text-center">
            <button type="button" className={linkButton} onClick={() => { setError(""); setUsePhone(false); }}>
              Use Google instead
            </button>
          </p>
        </form>
      )}

      {usePhone && pending && (
        <form noValidate onSubmit={verifyOtp} className="mt-6">
          <label htmlFor="join-otp" className="mb-1.5 block text-sm font-bold text-gray-800">
            Enter the 6-digit OTP sent to +91 {phone}
          </label>
          <input
            id="join-otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
            className="w-full rounded-xl border border-gray-300 px-4 py-3 text-center text-2xl font-bold tracking-[0.35em] outline-none focus:border-protein-green focus:ring-2 focus:ring-protein-green/20"
          />
          <button type="submit" disabled={busy} className="ep-btn ep-btn-teal mt-4 w-full">
            {busy ? "Please wait..." : "Verify & Continue"} <ArrowRight size={18} />
          </button>
          <div className="mt-4 flex justify-center gap-6">
            <button type="button" disabled={busy} className={linkButton} onClick={() => { setError(""); setPending(null); }}>
              Change number
            </button>
            <button type="button" disabled={busy} className={linkButton} onClick={() => sendOtp()}>
              Resend OTP
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
