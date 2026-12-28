import React from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, CheckCircle, Crown, FileText, Gift, Medal, Route, TrendingUp, UserRound, UserRoundCheck, Users } from "lucide-react";
import coinsStack from "../../assets/protein-club/family-game/coins-stack.webp";
import badge3 from "../../assets/protein-club/family-game/badge-3-day.webp";
import badge7 from "../../assets/protein-club/family-game/badge-7-day.webp";
import badge14 from "../../assets/protein-club/family-game/badge-14-day.webp";
import badge21 from "../../assets/protein-club/family-game/badge-21-day.webp";

const perks = [
  "Earn Protein Coins for referrals & community activities",
  "Get exclusive member & leader benefits",
  "Access training, tools & content support",
  "Grow your network and make a real impact",
];
const journey = [
  { title: "Protein Member", text: "Join the Protein Club & start participating", icon: UserRound },
  { title: "Protein Builder", text: "Invite friends, help them join & grow your community", icon: Users },
  { title: "Protein Ambassador", text: "Lead a community, run challenges and inspire healthy living", icon: Crown, highlight: true },
];
const howTo = [
  "Sign in to your EatProtein account (or create a new one)",
  "Click “Apply for Protein Ambassador”",
  "Fill a simple application (2–3 minutes)",
  "Submit and wait for approval (within 3–5 working days)",
  "Get your Ambassador access with tools, rewards and support",
];
const growth = [
  { from: "1 Ambassador", to: "50+ Members", height: "h-20" },
  { from: "5 Ambassadors", to: "500+ Members", height: "h-32" },
  { from: "10 Ambassadors", to: "1,000+ Members", height: "h-44" },
];
const milestones = [
  { title: "3-Day Streak", coins: "+100 Coins", badge: badge3 },
  { title: "7-Day Streak", coins: "+300 Coins", badge: badge7 },
  { title: "14-Day Streak", coins: "+500 Coins", badge: badge14 },
  { title: "21-Day Champion", coins: "+1,000 Coins", badge: badge21 },
];
const details = [
  { title: "Basic Details", note: "(Auto-filled)" },
  { title: "Your Profession / Experience" },
  { title: "Areas of Interest", note: "(e.g., Fitness, Nutrition)" },
  { title: "Community Plan", note: "(Expected members)" },
  { title: "Why you want to become an Ambassador?" },
];

function InfoCard({ icon, title, id, children }) {
  const Icon = icon;
  return (
    <section id={id} className="flex scroll-mt-28 flex-col rounded-2xl border border-theme-border bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-4 flex items-center gap-3 text-xl font-semibold tracking-tight text-gray-900">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-theme-surface-alt text-theme-primary"><Icon size={22} aria-hidden="true" /></span>
        {title}
      </h2>
      {children}
    </section>
  );
}

/** The six cards of the "Become a Protein Ambassador" page. */
export default function AmbassadorCards({ applyTo, applyLabel }) {
  return (
    <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-4 px-4 py-6 sm:px-6 md:grid-cols-2 lg:px-8 xl:grid-cols-3">
      <InfoCard icon={Gift} title="What’s in it for you?">
        <div className="flex flex-1 items-center gap-4">
          <ul className="flex min-w-0 flex-1 flex-col justify-evenly gap-4 self-stretch text-base text-gray-800">
            {perks.map((text) => (
              <li key={text} className="flex items-start gap-3"><CheckCircle className="mt-0.5 h-5 w-5 shrink-0 fill-theme-primary text-white" aria-hidden="true" />{text}</li>
            ))}
          </ul>
          <img src={coinsStack} alt="" className="w-[36%] max-w-[170px] shrink-0 object-contain" />
        </div>
      </InfoCard>

      <InfoCard icon={Route} title="Your Journey as Ambassador">
        <ol className="flex flex-1 flex-col justify-between">
          {journey.map(({ title, text, icon: Icon, highlight }, i) => (
            <li key={title}>
              {i > 0 && <ArrowDown size={20} aria-hidden="true" className="my-1.5 ml-8 text-theme-primary" />}
              <div className={`flex items-center gap-3 rounded-2xl border p-3.5 ${highlight ? "border-theme-accent bg-theme-accent-soft" : "border-theme-border bg-theme-surface"}`}>
                <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-full text-white ${highlight ? "bg-theme-accent" : "bg-theme-primary"}`}><Icon size={24} aria-hidden="true" /></span>
                <div>
                  <h3 className="text-base font-bold text-gray-900">{title}</h3>
                  <p className="text-sm leading-snug text-gray-700">{text}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </InfoCard>

      <InfoCard icon={UserRoundCheck} title="How to Apply?" id="how-to-apply">
        <ol className="flex flex-1 flex-col justify-between gap-3">
          {howTo.map((text, i) => (
            <li key={text} className="flex items-start gap-3 text-base text-gray-800">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-theme-primary text-sm font-bold text-white">{i + 1}</span>
              <span className="pt-1 leading-snug">{text}</span>
            </li>
          ))}
        </ol>
      </InfoCard>

      <InfoCard icon={TrendingUp} title="Grow Your Community">
        <div className="mt-auto grid grid-cols-3 items-end gap-2 text-center sm:gap-3">
          {growth.map(({ from, to, height }) => (
            <div key={from}>
              <p className="text-sm font-bold text-theme-primary">{to}</p>
              <div className={`mx-auto mt-2 flex w-full max-w-[72px] items-start justify-center rounded-t-xl bg-gradient-to-t from-theme-primary to-theme-sparkle pt-2 text-white ${height}`}><Users size={22} aria-hidden="true" /></div>
              <p className="border-t-2 border-theme-primary pt-2 text-xs font-semibold text-gray-800 xl:text-sm">{from.split(" ")[0]} <br className="xl:hidden" />{from.split(" ")[1]}</p>
            </div>
          ))}
        </div>
      </InfoCard>

      <InfoCard icon={Medal} title="Ambassador Rewards & Milestones">
        <ul className="grid flex-1 grid-cols-2 gap-3">
          {milestones.map(({ title, coins, badge }) => (
            <li key={title} className="flex flex-col items-center justify-center rounded-2xl bg-theme-surface p-3 text-center">
              <img src={badge} alt="" className="h-16 object-contain" />
              <h3 className="mt-2 text-sm font-bold text-gray-900">{title}</h3>
              <p className="text-sm font-bold text-theme-accent">{coins}</p>
            </li>
          ))}
        </ul>
      </InfoCard>

      <InfoCard icon={FileText} title="Application Details (Quick & Simple)">
        <ul className="mb-5 space-y-3 text-base text-gray-800">
          {details.map(({ title, note }) => (
            <li key={title} className="flex items-start gap-3">
              <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 fill-theme-primary text-white" aria-hidden="true" />
              <span>{title} {note && <span className="text-gray-600">{note}</span>}</span>
            </li>
          ))}
        </ul>
        <Link to={applyTo} className="ep-btn ep-btn-primary mt-auto w-full">{applyLabel} <ArrowRight size={19} /></Link>
      </InfoCard>
    </div>
  );
}
