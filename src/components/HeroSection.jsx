import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Leaf,
  ShieldCheck,
  Store,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BENEFITS } from "../data/homeData";
import LOCAL_BANNERS from "../data/bannerData";
import { getHomeBanners } from "../api/bannerApi";

// The local banners are only a fallback when the banner API fails or has no
// HOME banners. Their food sits on the right, so they are anchored there;
// API banners have text printed on the left, so they are shown centred.
const FALLBACK_BANNERS = LOCAL_BANNERS.map((banner) => ({
  ...banner,
  position: "object-right",
}));

const icons = {
  leaf: Leaf,
  shield: ShieldCheck,
  store: Store,
  heart: Heart,
};

const AUTO_PLAY_MS = 5000;

export default function HeroSection() {
  // HOME banners from the admin panel (GET /Banner/list).
  const [banners, setBanners] = useState([]);
  const [bannersLoading, setBannersLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    getHomeBanners()
      .then((homeBanners) => {
        if (cancelled) return;
        setBanners(homeBanners.length ? homeBanners : FALLBACK_BANNERS);
      })
      .catch((error) => {
        console.error("Home banner API error:", error);
        if (!cancelled) setBanners(FALLBACK_BANNERS);
      })
      .finally(() => {
        if (!cancelled) setBannersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const total = banners.length;
  const [currentBanner, setCurrentBanner] = useState(0);
  const [paused, setPaused] = useState(false);
  // Bumped on manual navigation so the auto-play timer starts again.
  const [timerKey, setTimerKey] = useState(0);
  // Finger position where a swipe started (phones and tablets).
  const [touchStartX, setTouchStartX] = useState(null);

  // Automatically change banners (paused while the pointer is on the banner).
  useEffect(() => {
    if (total <= 1 || paused) return undefined;

    const interval = setInterval(() => {
      setCurrentBanner((prev) => (prev + 1) % total);
    }, AUTO_PLAY_MS);

    return () => clearInterval(interval);
  }, [total, paused, timerKey]);

  // Only download banners that are showing or up next, instead of all of them
  // on first load. Banners already loaded stay loaded so the fade is smooth.
  const [loadedBanners, setLoadedBanners] = useState(() => new Set([0, 1]));

  // A new banner list starts again from the first banner.
  useEffect(() => {
    setCurrentBanner(0);
    setLoadedBanners(new Set([0, 1]));
  }, [banners]);
  useEffect(() => {
    if (!total) return;
    const next = (currentBanner + 1) % total;
    const prev = (currentBanner - 1 + total) % total;
    setLoadedBanners((loaded) =>
      loaded.has(currentBanner) && loaded.has(next) && loaded.has(prev)
        ? loaded
        : new Set([...loaded, currentBanner, next, prev])
    );
  }, [currentBanner, total]);

  const goTo = useCallback((index) => {
    setCurrentBanner(index);
    setTimerKey((key) => key + 1);
  }, []);

  const goNext = () => goTo((currentBanner + 1) % total);
  const goPrev = () => goTo((currentBanner - 1 + total) % total);

  // Scroll to a Home section with the fixed navbar offset.
  const scrollToSection = useCallback((sectionId) => {
    const section = document.getElementById(sectionId);

    if (!section) {
      console.warn(`Section with ID "${sectionId}" was not found.`);
      return;
    }

    const navbar = document.querySelector("header");
    const navbarHeight = navbar?.getBoundingClientRect().height ?? 0;

    const targetPosition =
      section.getBoundingClientRect().top +
      window.scrollY -
      navbarHeight -
      8;

    window.scrollTo({
      top: Math.max(0, targetPosition),
      behavior: "smooth",
    });
  }, []);

  const banner = banners[currentBanner];

  return (
    <section
      id="home"
      className="relative scroll-mt-16 overflow-hidden bg-theme-primary-deep text-white"
    >
      {/* Dark teal brand background with a soft teal glow (theme colours only) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(55% 75% at 22% 40%, rgb(var(--theme-primary) / 0.6) 0%, transparent 70%), radial-gradient(45% 60% at 85% 25%, rgb(var(--theme-primary) / 0.35) 0%, transparent 70%)",
        }}
      />
      {/* Lime sparks (brand kit: small sparks only) */}
      <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute right-[3%] top-6 hidden h-8 w-8 text-theme-sparkle xl:block">
        <path d="M12 0c.7 5.6 3.4 8.6 12 12-8.6 3.4-11.3 6.4-12 12-.7-5.6-3.4-8.6-12-12C8.6 8.6 11.3 5.6 12 0z" fill="currentColor" />
      </svg>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute right-[6%] top-5 hidden h-4 w-4 text-theme-sparkle/80 xl:block">
        <path d="M12 0c.7 5.6 3.4 8.6 12 12-8.6 3.4-11.3 6.4-12 12-.7-5.6-3.4-8.6-12-12C8.6 8.6 11.3 5.6 12 0z" fill="currentColor" />
      </svg>
      <div className="relative mx-auto grid w-full max-w-[1300px] grid-cols-1 items-center gap-10 px-5 py-10 sm:px-8 sm:py-12 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:gap-12 xl:px-0 lg:py-14">
        {/* LEFT: TEXT AND ACTIONS (below the dots on mobile) */}
        <div className="order-3 flex min-w-0 flex-col justify-center gap-7 xl:order-none xl:gap-5">
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl font-bold leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl">
              Healthy
              <br />
              Protein Choices
              <br />
              <span className="text-theme-accent">For a Better You</span>
            </h1>

            <p className="max-w-[500px] text-base leading-[1.6] text-white/80 sm:text-lg">
              Discover high protein foods from local stores, make smarter
              choices with nutrition intelligence and live a healthier,
              stronger life.
            </p>
          </div>

          {/* ACTION BUTTONS */}
          {/* Side by side on every screen size; on small phones the two
              buttons share the width equally. */}
          <div className="grid grid-cols-1 items-stretch gap-3 min-[400px]:grid-cols-2 sm:flex sm:flex-nowrap sm:items-center sm:gap-3">
            <button
              type="button"
              onClick={() => scrollToSection("high-protein-foods")}
              className="ep-btn ep-btn-primary whitespace-normal px-3 text-center text-base sm:whitespace-nowrap sm:px-5 sm:text-lg xl:text-base"
            >
              Explore High Protein Foods
              <ArrowRight size={17} className="shrink-0" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection("protein-calculator")}
              className="ep-btn ep-btn-ghost-dark whitespace-normal px-3 text-center text-base sm:whitespace-nowrap sm:px-5 sm:text-lg xl:text-base"
            >
              Calculate Your Needs
            </button>
          </div>

          {/* BENEFITS */}
          <div className="grid grid-cols-2 gap-4 border-t border-white/15 pt-4 sm:grid-cols-4">
            {BENEFITS.map((item) => {
              const Icon = icons[item.icon];
              if (!Icon) return null;

              return (
                <div key={item.title} className="flex flex-col items-start gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white">
                    <Icon size={20} strokeWidth={1.8} />
                  </div>
                  <span className="text-sm font-medium leading-snug text-white/90">
                    {item.title} {item.subtitle}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT: BANNER CAROUSEL (shown first on mobile, above the text) */}
        <div className="order-1 min-w-0 xl:order-none">
          <div
            className="relative"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
          >
            {/* Same shape as the admin banners (1600 x 838) on every screen,
                so the whole banner is always visible (nothing cropped). */}
            <div className="relative aspect-[1600/838] overflow-hidden rounded-[20px] bg-theme-primary-dark shadow-2xl shadow-black/30">
              {/* Loading placeholder until the banner API answers */}
              {bannersLoading && (
                <div
                  className="absolute inset-0 animate-pulse bg-theme-primary/40"
                  aria-label="Loading banners"
                />
              )}

              {/* Sliding track: banners move sideways, one full width per slide */}
              <div
                className="flex h-full w-full transition-transform duration-700 ease-in-out"
                style={{ transform: `translateX(-${currentBanner * 100}%)` }}
                onTouchStart={(e) => setTouchStartX(e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  if (touchStartX === null || total <= 1) return;
                  const delta = e.changedTouches[0].clientX - touchStartX;
                  if (Math.abs(delta) > 40) (delta < 0 ? goNext : goPrev)();
                  setTouchStartX(null);
                }}
              >
              {banners.map((item, index) => {
                const isCurrent = index === currentBanner;
                const image = (
                  <img
                    src={loadedBanners.has(index) ? item.image : undefined}
                    alt={isCurrent ? item.alt : ""}
                    aria-hidden={!isCurrent}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                    className={`h-full w-full object-cover ${item.position ?? "object-center"}`}
                  />
                );

                return (
                  <div
                    key={item.id}
                    className={`relative h-full w-full shrink-0 ${
                      isCurrent ? "" : "pointer-events-none"
                    }`}
                  >
                    {item.link ? (
                      <a
                        href={item.link}
                        target={/^https?:/i.test(item.link) ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        tabIndex={isCurrent ? 0 : -1}
                        aria-label={item.alt}
                        className="block h-full w-full"
                      >
                        {image}
                      </a>
                    ) : (
                      image
                    )}
                  </div>
                );
              })}
              </div>

              {/* Slide label */}
              {/* {banner && (
                <div className="absolute left-4 top-4 flex max-w-[calc(100%-8rem)] items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-theme-ink shadow-sm">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-theme-primary" />
                  <span className="truncate">{banner.label ?? banner.alt}</span>
                </div>
              )} */}

              {/* Previous / next */}
              {/* {total > 1 && (
                <div className="absolute right-4 top-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous banner"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-theme-ink shadow-sm transition-colors hover:bg-white"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next banner"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-theme-ink shadow-sm transition-colors hover:bg-white"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )} */}
            </div>

          </div>
        </div>

        {/* DOTS: centred between the banner and the text on mobile, and
            centred across the whole hero under both columns on desktop. */}
        {total > 1 && (
          <div className="order-2 -mt-6 flex items-center justify-center gap-2 xl:order-none xl:col-span-2 xl:-mt-4">
            {banners.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Go to banner ${index + 1}`}
                aria-current={index === currentBanner}
                className={`tap-dot h-2 rounded-full transition-all duration-300 ${
                  index === currentBanner
                    ? "w-7 bg-theme-accent"
                    : "w-2 bg-white/35 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
