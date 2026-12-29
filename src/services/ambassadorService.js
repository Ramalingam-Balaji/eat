/**
 * Protein Ambassador applications, their status and invite links.
 *
 * Talks to the Community API (VITE_COMMUNITY_API_URL), which the admin panel
 * and the ambassador dashboard also use. Without that address the application
 * is only kept in this browser, so the pages can still be clicked through.
 */
import { readStore, updateStore } from "./proteinClubStore";

const BASE = (import.meta.env.VITE_COMMUNITY_API_URL || "").replace(/\/$/, "");
/** Where approved ambassadors sign in; empty hides the button. */
export const AMBASSADOR_DASHBOARD_URL = (import.meta.env.VITE_AMBASSADOR_DASHBOARD_URL || "").replace(/\/$/, "");

const TIMEOUT_MS = 8000;
const REF_KEY = "eatprotein_invite_code";

async function call(path, { method = "GET", body } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      method,
      signal: ctrl.signal,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("We can't reach the application service right now. Please try again in a little while.");
  } finally {
    clearTimeout(timer);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong. Please try again.");
  return data;
}

export const phone10 = (value) => String(value || "").replace(/\D/g, "").slice(-10);

/** API: { application, ambassador } of a member; both null when they never applied. */
export async function fetchAmbassadorStatus({ user, profile, privateInfo }) {
  if (!BASE) {
    const application = readStore().leaderApplications.filter((a) => a.uid === user.uid && a.plan).at(-1) || null;
    return { application, ambassador: null };
  }
  const query = new URLSearchParams({ uid: user.uid, phone: phone10(privateInfo?.mobile || user.phoneNumber) });
  const status = await call(`/ambassadors/status?${query}`);
  // The dashboard shows the member's own coins, which are earned here.
  const { ambassador } = status;
  const coins = Number(profile?.coins || 0);
  const streak = Number(profile?.streak || 0);
  if (ambassador && profile && (ambassador.coins !== coins || ambassador.streak !== streak)) {
    call(`/ambassadors/${ambassador.id}`, { method: "PATCH", body: { coins, streak } }).catch(() => {});
  }
  return status;
}

/** API: send an application; returns it with its ID (EPA-10428) and status "pending". */
export async function submitAmbassadorApplication({ user, profile, data }) {
  const body = {
    ...data,
    uid: user.uid,
    coins: profile?.coins || 0,
    streak: profile?.streak || 0,
    goal: profile?.goal || "",
    targetG: profile?.dailyProteinTarget || 0,
  };
  if (BASE) return call("/applications", { method: "POST", body });
  let record;
  updateStore((state) => {
    record = { ...body, id: `EPA-${10428 + state.leaderApplications.length}`, status: "pending", createdAt: new Date().toISOString() };
    state.leaderApplications.push(record);
  });
  return record;
}

/** Link to share. An ambassador's link carries their code, so the join counts as their referral. */
export const inviteLink = (code) => `${window.location.origin}/protein-club/join${code ? `?ref=${code}` : ""}`;

/** Keeps the code of the invite link a visitor came with until they join. */
export function rememberReferral(code) {
  if (/^EPA-\d{5,}$/.test(code || "")) localStorage.setItem(REF_KEY, code);
}

/** API: tell the ambassador that an invited person joined. Never blocks joining. */
export function sendReferral({ uid, name, city }) {
  const code = localStorage.getItem(REF_KEY);
  if (!code || !BASE) return;
  call("/referrals", { method: "POST", body: { code, uid, name, city } })
    .then(() => localStorage.removeItem(REF_KEY))
    .catch(() => {});
}
