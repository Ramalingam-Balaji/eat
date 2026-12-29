import React from "react";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Coins, Info, TicketPercent } from "lucide-react";
import { coinEarningRules } from "../../pages/ProteinClub/data/communities";
import challengeDuo from "../../assets/protein-club/protein-challenge-duo.webp";
import mealBowl from "../../assets/protein-club/high-protein-meal-bowl.webp";
import coinsStack from "../../assets/protein-club/family-game/coins-stack.webp";
import coinsCart from "../../assets/protein-club/family-game/coins-cart.webp";
import appRewards from "../../assets/protein-club/family-game/app-rewards.webp";

// Pictures for the rewards in data/communities.js; any other reward shows coins.
const REWARD_IMAGES = {
  "reward-pack-100": mealBowl,
  "reward-free-delivery": "/assets/franchise-store.webp",
  "reward-starter-kit": "/assets/quality.webp",
  "reward-partner-20": "/assets/Restaurant.webp",
};

/** Drawn voucher, in the same format as the codes the Rewards page issues. */
function VoucherPicture() {
  return (
    <div className="w-[82%] -rotate-3 rounded-xl border-2 border-dashed border-theme-accent-gold bg-white px-3 py-3 text-center shadow-md">
      <TicketPercent size={24} className="mx-auto text-theme-accent" />
      <p className="mt-1 text-sm font-extrabold text-protein-dark">₹100 OFF</p>
      <p className="mt-1 rounded-md bg-protein-soft px-1 py-0.5 text-xs font-bold text-protein-green">
        EP100-A1B2C3
      </p>
    </div>
  );
}

const STEPS = [
  {
    title: "Earn coins",
    text: "Do healthy activities in the Protein Club. Coins are added to your account each time.",
    picture: <img src={challengeDuo} alt="" className="absolute inset-0 h-full w-full object-cover" />,
    extra: (
      <ul className="mt-3 flex flex-wrap gap-2">
        {coinEarningRules.map((rule) => (
          <li
            key={rule.action}
            className="rounded-full bg-protein-soft px-3 py-1 text-xs font-medium text-gray-700"
          >
            {rule.action}{" "}
            <strong className="whitespace-nowrap font-extrabold text-protein-green">
              {rule.coins}
            </strong>
          </li>
        ))}
      </ul>
    ),
  },
  {
    title: "Watch your balance grow",
    text: "Your coins are saved in your rewards wallet. Your balance also decides your place on the leaderboard.",
    picture: <img src={coinsStack} alt="" className="h-[80%] w-[80%] object-contain" />,
  },
  {
    title: "Choose a reward",
    text: "Open Rewards, pick an offer you have enough coins for, and press Redeem. The coins are taken from your balance.",
    picture: (
      <img src={appRewards} alt="" className="h-full w-[48%] translate-y-3 object-cover object-top" />
    ),
  },
  {
    title: "Get your voucher code",
    text: "You get a code straight away. It stays under My Redeemed Vouchers, where you can copy it any time.",
    picture: <VoucherPicture />,
  },
  {
    title: "Use it on your order",
    text: "Add your protein foods to the cart and use the voucher code with your EatProtein order to get the offer.",
    picture: <img src={coinsCart} alt="" className="h-[88%] w-[88%] object-contain" />,
  },
];

/** "How Coins Work": from earning coins to using them on an order. */
export default function CoinFlow({ rewards = [] }) {
  return (
    <section className="rounded-2xl border border-theme-border bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-xl font-semibold text-protein-dark sm:text-2xl">
        How to Use Your Protein Coins
      </h2>
      <p className="mt-1 text-sm text-gray-600">
        From earning your first coins to saving on your order, in 5 steps.
      </p>

      {/* The flow */}
      <ol className="mt-5">
        {STEPS.map((step, index) => (
          <li key={step.title}>
            <div className="flex flex-col overflow-hidden rounded-2xl border border-theme-border sm:flex-row">
              <div
                aria-hidden="true"
                className="relative flex h-40 shrink-0 items-center justify-center overflow-hidden bg-theme-surface-alt sm:h-auto sm:min-h-[150px] sm:w-48"
              >
                <div className="flex h-40 w-full max-w-[220px] items-center justify-center overflow-hidden sm:h-[150px] sm:max-w-none">
                  {step.picture}
                </div>
              </div>
              <div className="flex min-w-0 flex-1 items-start gap-3 p-4 sm:items-center sm:p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-protein-green text-base font-extrabold text-white">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-lg font-semibold text-protein-dark">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">{step.text}</p>
                  {step.extra}
                </div>
              </div>
            </div>
            {index < STEPS.length - 1 && (
              <ArrowDown
                size={22}
                strokeWidth={2.6}
                aria-hidden="true"
                className="mx-auto my-1.5 text-theme-accent"
              />
            )}
          </li>
        ))}
      </ol>

      {/* Worked example */}
      <div className="mt-6 rounded-2xl bg-theme-surface p-4 sm:p-5">
        <h3 className="text-lg font-semibold text-protein-dark">Example</h3>
        <div className="mt-3 grid items-center gap-2 text-center sm:grid-cols-[1fr_auto_1fr_auto_1fr]">
          {[
            ["You have", "650 coins", "in your wallet"],
            ["You redeem", "500 coins", "for ₹100 off"],
            ["₹599 order becomes", "₹499", "and 150 coins are left"],
          ].map(([top, value, bottom], index) => (
            <React.Fragment key={top}>
              {index > 0 && (
                <ArrowRight
                  size={20}
                  aria-hidden="true"
                  className="mx-auto rotate-90 text-theme-accent sm:rotate-0"
                />
              )}
              <div className="rounded-xl bg-white px-3 py-3 shadow-sm">
                <p className="text-xs font-medium text-gray-600">{top}</p>
                <p className="text-xl font-extrabold text-protein-green">{value}</p>
                <p className="text-xs font-medium text-gray-600">{bottom}</p>
              </div>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* What coins can be used for */}
      {rewards.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold text-protein-dark">
            What You Can Get With Your Coins
          </h3>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2">
            {rewards.map((reward) => (
              <li
                key={reward.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-theme-border"
              >
                <img
                  src={REWARD_IMAGES[reward.id] || coinsStack}
                  alt=""
                  loading="lazy"
                  className={`h-36 w-full bg-theme-surface-alt object-right ${
                    REWARD_IMAGES[reward.id] ? "object-cover" : "object-contain p-3"
                  }`}
                />
                <div className="flex flex-1 flex-col p-4">
                  <h4 className="text-base font-semibold text-protein-dark">{reward.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-gray-600">
                    {reward.description}
                  </p>
                  <p className="mt-auto flex items-center gap-1.5 pt-3 text-sm font-extrabold text-amber-700 tabular-nums">
                    <Coins size={16} aria-hidden="true" />
                    {Number(reward.coinsCost || 0).toLocaleString()} coins
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 rounded-xl bg-protein-surface px-4 py-3 text-sm text-gray-700">
        <Info size={18} className="mt-0.5 shrink-0 text-protein-green" aria-hidden="true" />
        Using coins lowers your balance, so your leaderboard rank can also change.
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <Link to="/protein-club/rewards" className="ep-btn-sm ep-btn-primary">
          See Rewards
          <ArrowRight size={16} />
        </Link>
        <Link to="/protein-club/challenges" className="ep-btn-sm ep-btn-outline">
          Earn Coins
        </Link>
      </div>
    </section>
  );
}
