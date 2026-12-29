import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Home,
  Users,
  Trophy,
  Coins,
  GraduationCap,
  TrendingUp,
  CheckCircle,
  Flag,
  Megaphone,
  MessageCircle,
  CalendarDays,
  ShieldCheck,
  Layers,
  Crown,
  Star,
} from "lucide-react";
import { useProteinClubAuth } from "../../context/ProteinClubAuthContext";
import { fetchAmbassadorStatus } from "../../services/ambassadorService";
import AmbassadorCards from "../../components/ProteinClub/AmbassadorCards";

const benefits = [
  {
    title: "Recognition",
    description: "Get a verified Protein Ambassador badge & profile.",
    icon: Trophy,
    color: "text-amber-500",
    bg: "bg-amber-50",
  },
  {
    title: "Rewards",
    description: "Earn Protein Coins, product benefits & exclusive offers.",
    icon: Coins,
    color: "text-yellow-500",
    bg: "bg-yellow-50",
  },
  {
    title: "Build Community",
    description: "Create a positive impact and grow your network.",
    icon: Users,
    color: "text-theme-primary",
    bg: "bg-theme-surface-alt",
  },
  {
    title: "Learning",
    description: "Access expert sessions, nutrition & ambassador training.",
    icon: GraduationCap,
    color: "text-theme-primary",
    bg: "bg-theme-surface-alt",
  },
  {
    title: "Growth Opportunity",
    description: "Get chances for collaborations & referral rewards.",
    icon: TrendingUp,
    color: "text-theme-primary",
    bg: "bg-theme-surface-alt",
  },
];

const eligibility = [
  "Fitness & nutrition enthusiasts",
  "Trainers, coaches & health experts",
  "Working professionals with a passion for health",
  "Parents & community organizers",
  "Active EatProtein community members",
];

const ambassadorRoles = [
  {
    icon: Megaphone,
    text: "Keep the community active & supportive",
  },
  {
    icon: MessageCircle,
    text: "Share practical, safe and relevant content",
  },
  {
    icon: CalendarDays,
    text: "Organize challenges & community activities",
  },
  {
    icon: Users,
    text: "Encourage healthy protein habits",
  },
  {
    icon: ShieldCheck,
    text: "Follow EatProtein community guidelines",
  },
];

const levels = [
  {
    title: "Protein Ambassador",
    description: "Lead a community & grow members",
    icon: Star,
    color: "bg-protein-tint",
    height: "sm:min-h-[10.5rem]",
  },
  {
    title: "Senior Protein Ambassador",
    description: "Drive higher engagement & run bigger initiatives",
    icon: Star,
    color: "bg-theme-sparkle",
    height: "sm:min-h-[12.5rem]",
  },
  {
    title: "City Protein Champion",
    description: "Lead at city level, host events & represent EatProtein",
    icon: Crown,
    color: "bg-theme-sparkle",
    height: "sm:min-h-[14.5rem]",
  },
];

function SectionTitle({ icon: Icon, children }) {
  return (
    <h2 className="mb-5 flex items-center gap-3 text-xl font-semibold tracking-tight text-gray-900 sm:text-2xl">
      <Icon className="h-7 w-7 shrink-0 text-theme-primary" />
      {children}
    </h2>
  );
}

const APPLY = "/protein-club/ambassador/apply";

export default function ProteinAmbassador() {
  const { user, profile, privateInfo } = useProteinClubAuth();
  const [status, setStatus] = useState(null);

  // Someone who already applied sees their status instead of "Apply Now".
  useEffect(() => {
    if (!user) return undefined;
    let alive = true;
    fetchAmbassadorStatus({ user, profile, privateInfo })
      .then((next) => alive && setStatus({ uid: user.uid, ...next }))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [user, profile, privateInfo]);

  const mine = user && status?.uid === user.uid ? status : null;
  const applyLabel = mine?.ambassador ? "Open My Ambassador Page" : ["pending", "rejected"].includes(mine?.application?.status) ? "View My Application" : "Apply Now";

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1440px] px-4 pt-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-gray-600">
          <Link to="/" className="tap-target text-theme-primary hover:text-theme-primary-deep">
            <Home size={18} />
          </Link>
          <span className="text-gray-400">|</span>

          <Link to="/protein-club" className="tap-target hover:text-theme-primary">
            Protein Club
          </Link>

          <ArrowRight size={15} className="text-theme-primary" />

          <span className="font-semibold text-gray-900">
            Become a Protein Ambassador
          </span>
        </div>
      </div>

      {/* Hero Section */}
      <section className="relative mt-3 overflow-hidden bg-theme-surface">
        <div className="pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-theme-surface-alt/30 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-[45%] h-48 w-48 rounded-full bg-theme-surface-alt/40 blur-2xl" />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-6 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[210px_1fr_350px] lg:px-8 lg:py-10">
          {/* Ambassador Badge */}
          <div className="mx-auto flex w-full max-w-[200px] flex-col items-center justify-center">
            <div className="relative flex aspect-square w-full items-center justify-center rounded-[38%] border-[7px] border-yellow-400 bg-gradient-to-b from-theme-primary to-theme-primary-deep p-4 shadow-xl">
              <div className="absolute inset-2 rounded-[35%] border border-yellow-300/50" />
              <div className="relative flex flex-col items-center text-center text-white">
                <Crown className="mb-2 h-12 w-12 text-yellow-300" />
                <span className="text-sm font-black leading-tight">
                  EatProtein
                </span>
                <span className="mt-1 text-xl font-extrabold leading-tight">
                  Protein
                  <br />
                  Ambassador
                </span>
                <Star className="mt-3 h-5 w-5 fill-yellow-300 text-yellow-300" />
              </div>
            </div>
          </div>

          {/* Hero Text */}
          <div className="text-center lg:text-left">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-theme-surface-alt px-4 py-2 text-sm font-bold text-theme-primary-dark">
              <Users size={18} />
              Protein Club
            </div>

            <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
              Become an EatProtein{" "}
              <span className="text-theme-primary">Protein Ambassador</span>
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-gray-700 lg:mx-0">
              Inspire healthy habits, build a strong community and help more
              families live healthier, happier lives.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3 lg:justify-start">
              <Link to={APPLY} className="ep-btn ep-btn-primary">
                {applyLabel}
                <ArrowRight size={20} />
              </Link>
              <a href="#how-to-apply" className="ep-btn ep-btn-outline">
                How It Works
              </a>
            </div>
          </div>

          {/* Hero Guide Card */}
          <div className="mx-auto hidden w-full max-w-[350px] lg:block">
            <div className="rounded-3xl border border-theme-border bg-white/80 p-6 shadow-sm backdrop-blur">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-2xl bg-theme-surface-alt p-3 text-theme-primary">
                  <Users size={30} />
                </div>
                <div>
                  <p className="font-extrabold text-theme-primary-deep">
                    Make an Impact
                  </p>
                  <p className="text-xs text-gray-500">
                    Grow with EatProtein
                  </p>
                </div>
              </div>

              {["Lead Health Communities", "Earn Protein Coins & Rewards", "Get Training & Resources", "Create a Healthier India"].map((item) => (
                <div
                  key={item}
                  className="mb-2 flex items-center gap-3 rounded-xl bg-theme-surface-alt px-4 py-2.5"
                >
                  <CheckCircle size={18} className="text-theme-primary" />
                  <span className="font-bold text-theme-primary-deep">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-[230px_repeat(5,minmax(0,1fr))]">
          <div className="flex items-center">
            <h2 className="text-2xl font-semibold leading-tight">
              Why Become a
              <br />
              Protein Ambassador?
              <span className="mt-3 block h-1 w-14 rounded-full bg-theme-primary" />
            </h2>
          </div>

          {benefits.map(({ title, description, icon: Icon, color, bg }) => (
            <div
              key={title}
              className={`rounded-2xl border border-gray-100 ${bg} p-4 text-center transition hover:-translate-y-1 hover:shadow-md`}
            >
              <Icon className={`mx-auto mb-3 h-9 w-9 ${color}`} />
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-snug text-gray-700">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Eligibility, Roles, Levels */}
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-4 py-2 sm:px-6 xl:grid-cols-3 lg:px-8">
        {/* Who can apply */}
        <div className="rounded-2xl border border-theme-border bg-protein-soft p-5 sm:p-6">
          <SectionTitle icon={Users}>Who Can Apply?</SectionTitle>

          <ul className="space-y-3">
            {eligibility.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm">
                <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 fill-theme-primary text-white" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Roles */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <SectionTitle icon={Flag}>Your Role as Protein Ambassador</SectionTitle>

          <ul className="space-y-4">
            {ambassadorRoles.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm">
                <Icon className="h-5 w-5 shrink-0 text-theme-primary" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Ambassador Levels */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6">
          <SectionTitle icon={Layers}>Protein Ambassador Levels</SectionTitle>

          <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-end">
            {levels.map(({ title, description, icon: Icon, color, height }) => (
              <div
                key={title}
                className={`flex min-w-0 flex-col justify-end rounded-2xl ${color} ${height} p-3 text-center sm:flex-1 sm:rounded-b-none`}
              >
                <div className="mx-auto mb-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-400 shadow">
                  <Icon className="h-5 w-5 text-white" />
                </div>

                <h3 className="text-xs font-semibold leading-tight sm:text-sm">
                  {title}
                </h3>

                <p className="mt-2 text-xs leading-tight text-gray-800 sm:text-xs">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <AmbassadorCards applyTo={APPLY} applyLabel={applyLabel} />
    </div>
  );
}
