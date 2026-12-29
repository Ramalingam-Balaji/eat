import React, { useCallback, useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  Coins,
  Edit3,
  Flame,
  Gift,
  LogOut,
  Plus,
  Smartphone,
  Target,
  Trophy,
  Users,
  X,
} from "lucide-react";
import ProteinClubLayout from "../../components/ProteinClub/ProteinClubLayout";
import { useProteinClubAuth } from "../../context/ProteinClubAuthContext";
import {
  fetchChallenges,
  fetchChallengeParticipation,
  fetchCommunities,
  getUserJoinedCommunities,
  logProteinIntake,
} from "../../services/proteinClubService";
import { clubImages } from "./data/communities";
import { interestCommunities } from "./data/joinOptions";

const mealPresets = [
  { name: "2 Boiled Eggs + Milk", grams: 18 },
  { name: "Paneer Bowl (120g)", grams: 24 },
  { name: "Chicken Breast (150g)", grams: 35 },
  { name: "Greek Yogurt + Nuts", grams: 16 },
  { name: "Whey / Plant Protein Shake", grams: 25 },
  { name: "Moong Dal Chilla (2 pcs)", grams: 18 },
];

function DashboardList({ title, linkTo, linkLabel, loading, emptyText, children }) {
  return (
    <section className="rounded-2xl border border-theme-border bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-protein-dark">{loading ? "Loading..." : title}</h2>
        <Link to={linkTo} className="tap-target shrink-0 text-xs font-bold text-protein-green hover:underline">
          {linkLabel}
        </Link>
      </div>
      {loading ? (
        <div className="mt-3 space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-100" />
          ))}
        </div>
      ) : children.length === 0 ? (
        <p className="mt-3 text-sm text-gray-600">{emptyText}</p>
      ) : (
        <ul className="mt-3 divide-y divide-gray-100">{children}</ul>
      )}
    </section>
  );
}

/** One challenge or community; the whole row opens its page. */
function DashboardRow({ to, image, title, action, children }) {
  return (
    <li>
      <Link to={to} className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-3 transition hover:bg-protein-surface">
        <img src={image} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold text-protein-dark">{title}</span>
          <span className="mt-0.5 block text-xs text-gray-600 tabular-nums">{children}</span>
        </span>
        <span className="shrink-0 rounded-full bg-protein-soft px-3.5 py-1.5 text-xs font-bold text-protein-green group-hover:bg-white">
          {action}
        </span>
      </Link>
    </li>
  );
}

export default function MyProteinClub() {
  const navigate = useNavigate();
  const { user, profile, authLoading, refreshProfile, showToast, logout } = useProteinClubAuth();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate("/protein-club");
    } finally {
      setLoggingOut(false);
    }
  };

  const [communities, setCommunities] = useState([]);
  const [joinedIds, setJoinedIds] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [participation, setParticipation] = useState({}); // challengeId -> member's progress
  const [loading, setLoading] = useState(true);

  // Track Protein Modal
  const [showLogModal, setShowLogModal] = useState(false);
  const [mealName, setMealName] = useState("");
  const [proteinGrams, setProteinGrams] = useState(25);
  const [mealNotes, setMealNotes] = useState("");
  const [logging, setLogging] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [allComms, allChalls] = await Promise.all([
        fetchCommunities().catch(() => []),
        fetchChallenges().catch(() => []),
      ]);
      const [joined, parts] = user
        ? await Promise.all([
            getUserJoinedCommunities(user.uid).catch(() => []),
            Promise.all(
              allChalls.map((c) => fetchChallengeParticipation(c.id, user.uid).catch(() => null))
            ),
          ])
        : [[], []];
      setCommunities(allComms);
      setChallenges(allChalls);
      setJoinedIds(joined);
      setParticipation(
        Object.fromEntries(allChalls.map((c, i) => [c.id, parts[i]]).filter(([, part]) => part))
      );
    } catch (err) {
      console.error("Dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadDashboard();
    });
  }, [loadDashboard]);

  // Joined ones if there are any, otherwise recommendations (member's interest first).
  const joinedCommunities = communities.filter((c) => joinedIds.includes(c.id));
  const hasCommunities = joinedCommunities.length > 0;
  const matches = interestCommunities[profile?.interest] || [];
  const shownCommunities = hasCommunities
    ? joinedCommunities
    : [...communities]
        .sort((a, b) => Number(matches.includes(b.slug)) - Number(matches.includes(a.slug)))
        .slice(0, 3);

  const isFinished = (c) =>
    (participation[c.id]?.completedDays?.length || 0) >= Number(c.durationDays || 21);
  const joinedChallenges = challenges
    .filter((c) => participation[c.id])
    .sort((a, b) => Number(isFinished(a)) - Number(isFinished(b)));
  const hasChallenges = joinedChallenges.length > 0;
  const shownChallenges = hasChallenges ? joinedChallenges : challenges.slice(0, 3);
  const challengeImage = (c) =>
    c.id === "21-day-protein-challenge"
      ? clubImages.challengeDuo
      : communities.find((comm) => comm.id === c.communityId)?.heroImage || clubImages.challengeDuo;

  // The goal is not asked when joining; until it is set, 90 g is only a guide.
  const hasGoal = Boolean(profile?.dailyProteinTarget);
  const dailyGoal = Number(profile?.dailyProteinTarget || 90);
  const todayProtein = Number(profile?.todayProtein || 0);
  const todayPercent = Math.min(100, Math.round((todayProtein / dailyGoal) * 100));
  const currentStreak = Number(
    profile?.streak || Math.max(0, ...Object.values(participation).map((part) => part.streak || 0))
  );
  const activeChallengesCount = joinedChallenges.filter((c) => !isFinished(c)).length;
  const joinedCommunitiesCount = joinedIds.length || Number(profile?.joinedCommunitiesCount || 0);
  const totalCoins = Number(profile?.coins || 0);

  const handleTrackProteinSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/protein-club/register");
      return;
    }
    if (!mealName.trim()) {
      showToast("Enter a meal name first.", "error");
      return;
    }
    setLogging(true);
    try {
      const { logData } = await logProteinIntake({
        user,
        profile,
        mealName: mealName.trim(),
        proteinGrams,
        notes: mealNotes,
      });
      await refreshProfile();
      setMealName("");
      setProteinGrams(25);
      setMealNotes("");
      setShowLogModal(false);
      showToast(`Logged +${logData.proteinGrams}g protein! +10 Coins awarded.`);
    } catch (err) {
      showToast(err?.message || "Could not log protein intake.", "error");
    } finally {
      setLogging(false);
    }
  };

  if (!authLoading && !user) {
    return (
      <ProteinClubLayout breadcrumbs={[{ label: "My Protein Club" }]}>
        <div className="mx-auto max-w-2xl rounded-3xl border border-theme-border bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-protein-soft text-protein-green">
            <Users size={30} />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-protein-dark sm:text-3xl">
            Welcome to My Protein Club
          </h1>
          <p className="mt-2 text-base leading-relaxed text-gray-600">
            Sign in with your EatProtein account to view your daily protein progress, active 21-day challenge streak, joined communities, and Protein Coins.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/protein-club/join"
              className="ep-btn ep-btn-primary"
            >
              Join Protein Club – FREE
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/protein-club/communities"
              className="inline-flex items-center gap-2 rounded-full border border-theme-border px-6 py-3 text-sm font-bold text-protein-green hover:bg-protein-soft"
            >
              Explore Communities
            </Link>
          </div>
        </div>
      </ProteinClubLayout>
    );
  }

  // Signed in but has not finished joining yet.
  if (!profile) return <Navigate to="/protein-club/join/details" replace />;

  return (
    <ProteinClubLayout breadcrumbs={[{ label: "My Protein Club" }]}>
      <div className="space-y-5">
        {/* Profile Header Card */}
        <section className="rounded-3xl border border-theme-border bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              {profile?.photoURL || user?.photoURL ? (
                <img
                  src={profile?.photoURL || user?.photoURL}
                  alt={profile?.displayName || "Member"}
                  className="h-16 w-16 rounded-2xl border border-theme-border object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-protein-soft text-xl font-black text-protein-green">
                  {(profile?.displayName || user?.displayName || "E")[0]}
                </div>
              )}

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold text-protein-dark sm:text-2xl">
                    {profile?.displayName || user?.displayName || "EatProtein Member"}
                  </h1>
                  <span className="rounded-full bg-protein-soft px-2.5 py-0.5 text-xs font-bold text-protein-green">
                    {profile?.rankBadge || "Protein Member"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-600 sm:text-sm">
                  {[
                    ["Interest", profile.interest],
                    ["Goal", profile.goal],
                    ["Diet", profile.dietPreference],
                  ]
                    .filter(([, value]) => value)
                    .map(([label, value]) => (
                      <React.Fragment key={label}>
                        {label}: <span className="font-bold text-protein-dark">{value}</span> •{" "}
                      </React.Fragment>
                    ))}
                  {profile.location || "India"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Link
                to="/protein-club/profile"
                className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                <Edit3 size={14} />
                Edit Profile
              </Link>
              <Link
                to="/protein-club/goal"
                className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-protein-soft px-4 py-2 text-xs font-bold text-protein-green hover:bg-theme-surface-alt"
              >
                <Target size={14} />
                {hasGoal ? "Edit Goal" : "Set Goal"}
              </Link>
              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-100 disabled:opacity-60"
                >
                  <LogOut size={14} />
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              )}
            </div>
          </div>

          {/* 6 Summary Tiles (Phase 10 Spec) */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <div className="rounded-2xl border border-theme-border bg-protein-surface p-3.5">
              <p className="text-xs font-semibold text-gray-500">Protein Goal</p>
              <p className="mt-1 text-lg font-black text-protein-dark tabular-nums">
                {hasGoal ? (
                  `${dailyGoal}g/day`
                ) : (
                  <Link to="/protein-club/goal" state={{ returnTo: "/protein-club/my-club" }} className="text-protein-green underline underline-offset-2">
                    Set goal
                  </Link>
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-theme-border bg-protein-surface p-3.5">
              <p className="text-xs font-semibold text-gray-500">Today’s Progress</p>
              <p className="mt-1 text-lg font-black text-protein-green tabular-nums">
                {todayProtein}g{hasGoal && ` / ${dailyGoal}g`}
              </p>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-protein-green"
                  style={{ width: `${todayPercent}%` }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-theme-accent-border bg-theme-accent-soft/40 p-3.5">
              <p className="text-xs font-semibold text-gray-500">Current Streak</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-black text-theme-accent tabular-nums">
                <Flame size={17} />
                {currentStreak} Days
              </p>
            </div>

            <div className="rounded-2xl border border-theme-border bg-protein-surface p-3.5">
              <p className="text-xs font-semibold text-gray-500">Challenges</p>
              <p className="mt-1 text-lg font-black text-protein-dark tabular-nums">
                {activeChallengesCount} Active
              </p>
            </div>

            <div className="rounded-2xl border border-theme-border bg-protein-surface p-3.5">
              <p className="text-xs font-semibold text-gray-500">Communities</p>
              <p className="mt-1 text-lg font-black text-protein-dark tabular-nums">
                {joinedCommunitiesCount} Joined
              </p>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-3.5">
              <p className="text-xs font-semibold text-amber-800">Protein Coins</p>
              <p className="mt-1 flex items-center gap-1 text-lg font-black text-amber-700 tabular-nums">
                <Coins size={17} />
                {totalCoins.toLocaleString()}
              </p>
            </div>
          </div>

          {/* 4 Primary Action Buttons */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setShowLogModal(true)}
              className="inline-flex items-center gap-2 rounded-[14px] bg-protein-orange px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-protein-orange2"
            >
              <Plus size={15} />
              Track Protein
            </button>
            <Link
              to="/protein-club/challenges"
              className="ep-btn-sm ep-btn-teal"
            >
              <Trophy size={15} />
              {activeChallengesCount > 0 ? "Continue Challenge" : "Join a Challenge"}
            </Link>
            <Link
              to="/protein-club/communities"
              className="inline-flex items-center gap-2 rounded-full border border-theme-border bg-white px-5 py-2.5 text-xs font-bold text-protein-dark hover:bg-protein-soft"
            >
              <Users size={15} className="text-protein-green" />
              My Communities
            </Link>
            <Link
              to="/protein-club/rewards"
              className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-5 py-2.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <Gift size={15} className="text-amber-600" />
              Rewards
            </Link>
          </div>
        </section>

        {/* The member's challenges and communities, or recommendations */}
        <div className="grid items-start gap-5 xl:grid-cols-2">
          <DashboardList
            title={hasChallenges ? `My Challenges (${joinedChallenges.length})` : "Recommended Challenges"}
            linkTo="/protein-club/challenges"
            linkLabel="All Challenges →"
            loading={loading}
            emptyText="No challenges are open right now."
          >
            {shownChallenges.map((challenge) => {
              const total = Number(challenge.durationDays || 21);
              const done = participation[challenge.id]?.completedDays?.length || 0;
              const percent = Math.min(100, Math.round((done / total) * 100));
              return (
                <DashboardRow
                  key={challenge.id}
                  to={`/protein-club/challenges?challenge=${encodeURIComponent(challenge.id)}`}
                  image={challengeImage(challenge)}
                  title={challenge.title}
                  action={!hasChallenges ? "View" : isFinished(challenge) ? "Open" : "Continue"}
                >
                  {hasChallenges ? (
                    <>
                      {isFinished(challenge)
                        ? "Completed"
                        : `Day ${participation[challenge.id].currentDay} of ${total} • ${percent}% complete`}
                      <span className="mt-1.5 block h-2 w-full overflow-hidden rounded-full bg-gray-200">
                        <span className="block h-full rounded-full bg-protein-green" style={{ width: `${percent}%` }} />
                      </span>
                    </>
                  ) : (
                    `${total} days • ${Number(challenge.participantsCount || 0).toLocaleString()} joined`
                  )}
                </DashboardRow>
              );
            })}
          </DashboardList>

          <DashboardList
            title={hasCommunities ? `My Communities (${joinedCommunities.length})` : "Recommended Communities"}
            linkTo="/protein-club/communities"
            linkLabel="Explore All →"
            loading={loading}
            emptyText="No communities are open right now."
          >
            {shownCommunities.map((community) => (
              <DashboardRow
                key={community.id}
                to={`/protein-club/community/${community.slug}`}
                image={community.heroImage || clubImages.mealBowl}
                title={community.title}
                action={hasCommunities ? "Open" : "View"}
              >
                {Number(community.membersCount || 0).toLocaleString()} members
              </DashboardRow>
            ))}
          </DashboardList>
        </div>

        {/* Phase 11 Web -> Mobile App Sync Banner */}
        <section className="flex flex-col items-start justify-between gap-4 rounded-3xl bg-protein-dark p-6 text-white sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
              <Smartphone size={24} />
            </span>
            <div>
              <h2 className="text-lg font-semibold">
                Sync Your Progress with the EatProtein Mobile App
              </h2>
              <p className="mt-0.5 text-xs text-white/90 sm:text-sm">
                Log meals in seconds, scan packaged foods, and keep your Protein Club streak alive on Android & iOS.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate("/", { state: { scrollTo: "app-promo" } })}
            className="inline-flex shrink-0 items-center gap-2 rounded-[14px] bg-protein-orange px-5 py-2.5 text-xs font-extrabold text-white hover:bg-protein-orange2"
          >
            Get the App
            <ArrowRight size={15} />
          </button>
        </section>
      </div>

      {/* Track Protein Modal */}
      {showLogModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-protein-dark">
                Track Today’s Protein
              </h2>
              <button
                type="button"
                onClick={() => setShowLogModal(false)}
                className="rounded-full p-1 text-gray-500 hover:bg-gray-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-3">
              <p className="text-xs font-bold text-gray-500">Quick Presets</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {mealPresets.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setMealName(preset.name);
                      setProteinGrams(preset.grams);
                    }}
                    className="rounded-full border border-theme-border bg-protein-surface px-3 py-1 text-xs font-semibold text-protein-dark hover:bg-theme-surface-alt"
                  >
                    {preset.name} ({preset.grams}g)
                  </button>
                ))}
              </div>
            </div>

            <form onSubmit={handleTrackProteinSubmit} className="mt-4 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Meal / Food Description
                </label>
                <input
                  type="text"
                  required
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                  placeholder="e.g., Grilled Paneer & Dal Bowl"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-protein-green"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Protein Amount (grams)
                </label>
                <input
                  type="number"
                  min={1}
                  max={250}
                  required
                  value={proteinGrams}
                  onChange={(e) => setProteinGrams(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm font-bold outline-none focus:border-protein-green"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  value={mealNotes}
                  onChange={(e) => setMealNotes(e.target.value)}
                  placeholder="Breakfast / Post-workout"
                  className="w-full rounded-xl border border-gray-200 px-3.5 py-2.5 text-sm outline-none focus:border-protein-green"
                />
              </div>

              <button
                type="submit"
                disabled={logging}
                className="ep-btn ep-btn-teal w-full"
              >
                <CheckCircle2 size={17} />
                {logging ? "Logging Meal..." : "Save Protein Log (+10 Coins)"}
              </button>
            </form>
          </div>
        </div>
      )}
    </ProteinClubLayout>
  );
}
