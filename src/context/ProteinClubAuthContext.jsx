import { createContext, useCallback, useContext, useState } from "react";
import {
  authSendOtp,
  authSignIn,
  authSignOut,
  clampStr,
  clampUrl,
  getSessionAccount,
  saveUserProfile,
  VALID_DIETS,
  VALID_GOALS,
  VALID_INTERESTS,
} from "../services/proteinClubService";
import { sendReferral } from "../services/ambassadorService";

/**
 * Protein Club account state: the signed-in member, their public profile and
 * private info, plus a toast message helper.
 *
 * Sign-in is a local demo for now (see services/proteinClubService.js).
 * Replace authSignIn / authSendOtp / saveUserProfile with the real API and
 * this context keeps working unchanged.
 */
const ProteinClubAuthContext = createContext(null);

const PENDING_GOAL_KEY = "eatprotein_pending_goal";
const limit = (value, min, max) => Math.min(max, Math.max(min, Number(value)));

export function ProteinClubAuthProvider({ children }) {
  const [account, setAccount] = useState(() => getSessionAccount());
  const [toast, setToast] = useState(null);

  const user = account?.user || null;
  const profile = account?.profile || null;
  const privateInfo = account?.privateInfo || null;
  const isAdmin = false;

  const showToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToast({ message, type, id });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4000);
  }, []);

  const refreshProfile = useCallback(async () => {
    const next = getSessionAccount();
    setAccount(next);
    return next?.profile || null;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const next = await authSignIn({ method: "google" });
    setAccount(next);
    return { user: next.user, hasProfile: Boolean(next.profile) };
  }, []);

  /** Sends an OTP; returns { confirm(code) } that signs the member in. */
  const signInWithPhone = useCallback(async (phoneNumber) => {
    const pending = await authSendOtp(phoneNumber);
    return {
      confirm: async (code) => {
        const next = await pending.confirm(code);
        setAccount(next);
        return next;
      },
    };
  }, []);

  /** Finish joining: only the few details asked on the join form. */
  const joinClub = useCallback(
    async ({ fullName, mobile, email = "", city, interest }) => {
      if (!user) throw new Error("Please sign in first.");
      const name = clampStr(fullName, 80);
      if (!name || !mobile || !city || !VALID_INTERESTS.includes(interest)) {
        throw new Error("Please fill in all required details.");
      }

      // A goal picked on the goal page before signing in is kept.
      let picked = null;
      try {
        picked = JSON.parse(sessionStorage.getItem(PENDING_GOAL_KEY));
      } catch {
        picked = null;
      }

      await saveUserProfile(user.uid, {
        profile: {
          displayName: name,
          location: clampStr(city, 100),
          interest,
          ...(VALID_GOALS.includes(picked?.goal) && Number(picked.dailyProteinTarget) > 0
            ? { goal: picked.goal, dailyProteinTarget: limit(picked.dailyProteinTarget, 20, 400) }
            : {}),
        },
        privateInfo: {
          fullName: name,
          mobile: clampStr(mobile, 20),
          email: clampStr(email, 160),
        },
      });
      sessionStorage.removeItem(PENDING_GOAL_KEY);
      sendReferral({ uid: user.uid, name, city });
      await refreshProfile();
    },
    [user, refreshProfile]
  );

  /** Save the Edit Profile page. Details left empty stay empty. */
  const saveProfile = useCallback(
    async ({
      fullName,
      mobile = "",
      email = "",
      age,
      gender = "",
      location,
      interest = "",
      dietPreference = "",
      photoURL = "",
    }) => {
      if (!user) throw new Error("Please sign in first to save your profile.");

      const cleanName = clampStr(fullName || user.displayName || "EatProtein Member", 80);
      await saveUserProfile(user.uid, {
        profile: {
          displayName: cleanName,
          photoURL: clampUrl(photoURL),
          location: clampStr(location, 100),
          interest: VALID_INTERESTS.includes(interest) ? interest : "",
          dietPreference: VALID_DIETS.includes(dietPreference) ? dietPreference : "",
        },
        privateInfo: {
          fullName: cleanName,
          email: clampStr(email, 160),
          mobile: clampStr(mobile || user.phoneNumber || "", 20),
          age: Number(age) ? limit(age, 1, 120) : null,
          gender: ["Male", "Female", "Other"].includes(gender) ? gender : "",
        },
      });
      await refreshProfile();
    },
    [user, refreshProfile]
  );

  /** Save the goal page. */
  const saveGoalAndTarget = useCallback(
    async ({ goal, dailyProteinTarget }) => {
      if (!user) throw new Error("Please sign in to save your protein goal.");

      await saveUserProfile(user.uid, {
        profile: {
          goal: VALID_GOALS.includes(goal) ? goal : "Build Muscle",
          dailyProteinTarget: limit(Math.round(Number(dailyProteinTarget) || 90), 20, 400),
        },
      });
      await refreshProfile();
    },
    [user, refreshProfile]
  );

  const logout = useCallback(async () => {
    await authSignOut();
    setAccount(null);
    showToast("Signed out successfully.", "info");
  }, [showToast]);

  return (
    <ProteinClubAuthContext.Provider
      value={{
        user,
        profile,
        privateInfo,
        isAdmin,
        authLoading: false,
        loading: false,
        signInWithGoogle,
        signInWithPhone,
        joinClub,
        saveProfile,
        saveGoalAndTarget,
        refreshProfile,
        logout,
        toast,
        showToast,
        clearToast: () => setToast(null),
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-24 left-4 right-4 z-[9999] flex max-w-sm items-center justify-between gap-3 rounded-[14px] border px-4 py-3 text-sm font-semibold shadow-lg transition-all sm:left-auto sm:bottom-6 sm:right-24 ${
            toast.type === "error"
              ? "border-red-200 bg-red-50 text-red-800"
              : toast.type === "info"
              ? "border-theme-border-strong bg-theme-surface-alt text-theme-primary-deep"
              : "border-theme-primary bg-theme-primary-deep text-white"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 shrink-0 text-xs font-bold opacity-80 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}
    </ProteinClubAuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useProteinClubAuth() {
  const context = useContext(ProteinClubAuthContext);
  if (!context) {
    throw new Error("useProteinClubAuth must be used inside ProteinClubAuthProvider");
  }
  return context;
}
