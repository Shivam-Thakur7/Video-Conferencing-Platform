"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Pause, Play, Star } from "lucide-react";
import {
  ANALYST_REPORTS,
  PLATFORM_RATINGS,
  PLATFORM_TABS,
  TRUSTED_LOGO_ASSETS,
} from "@/config/zoomLandingData";

export function AnalystReportsSection() {
  const [mobileIdx, setMobileIdx] = useState(0);
  const total = ANALYST_REPORTS.length;

  return (
    <section id="reports" className="bg-white py-10 sm:py-14">
      <div className="max-w-[1114px] mx-auto px-4 sm:px-6">
        {/* Desktop & Tablet: 3-column grid */}
        <div className="hidden md:grid md:grid-cols-3 gap-7">
          {ANALYST_REPORTS.map((rep) => (
            <div key={rep.id} className="flex flex-col items-center text-center group">
              <a
                href="#cta"
                className="w-full rounded-[12px] overflow-hidden block transition-all duration-300 ease-in-out group-hover:-translate-y-1.5 shadow-[0_14px_34px_rgba(0,5,61,0.12)] group-hover:shadow-[0_22px_48px_rgba(0,5,61,0.2)]"
              >
                <img
                  src={rep.image}
                  alt={rep.alt}
                  className="w-full h-auto block object-cover"
                />
              </a>
              <a
                href="#cta"
                className="mt-4 inline-flex items-center justify-center h-[38px] px-5 rounded-[12px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[14px] font-semibold transition-all duration-300 ease-in"
              >
                {rep.ctaLabel}
              </a>
            </div>
          ))}
        </div>

        {/* Mobile Carousel matching real_mobile_mid.png */}
        <div className="md:hidden">
          <div className="flex flex-col items-center text-center">
            <a
              href="#cta"
              className="w-full max-w-[340px] rounded-[12px] overflow-hidden block shadow-[0_8px_28px_rgba(0,5,61,0.08)]"
            >
              <img
                src={ANALYST_REPORTS[mobileIdx].image}
                alt={ANALYST_REPORTS[mobileIdx].alt}
                className="w-full h-auto block object-cover"
              />
            </a>
            <a
              href="#cta"
              className="mt-4 inline-flex items-center justify-center h-[38px] px-5 rounded-[12px] bg-[#0B5CFF] text-white text-[14px] font-semibold"
            >
              {ANALYST_REPORTS[mobileIdx].ctaLabel}
            </a>
          </div>
          <div className="mt-6 flex items-center justify-between max-w-[340px] mx-auto">
            <button
              type="button"
              onClick={() => setMobileIdx((i) => (i - 1 + total) % total)}
              aria-label="Previous report"
              className="w-10 h-10 rounded-full bg-[#F3F8FF] text-[#00053D] flex items-center justify-center"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2">
              {ANALYST_REPORTS.map((r, idx) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setMobileIdx(idx)}
                  aria-label={r.alt}
                  className={`h-2 rounded-full transition-all ${
                    idx === mobileIdx ? "w-6 bg-[#00053D]" : "w-2 bg-[#CBD5E1]"
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setMobileIdx((i) => (i + 1) % total)}
              aria-label="Next report"
              className="w-10 h-10 rounded-full bg-[#F3F8FF] text-[#00053D] flex items-center justify-center"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PlatformTabsSection() {
  const [activeId, setActiveId] = useState(PLATFORM_TABS[0].id);
  const activeTab = PLATFORM_TABS.find((t) => t.id === activeId) || PLATFORM_TABS[0];

  return (
    <section id="platform" className="bg-white py-16 sm:py-24">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
        <h2 className="font-serif text-[34px] sm:text-[46px] font-medium leading-[1.15] sm:leading-[52.89px] text-center text-[#00053D] max-w-[660px] mx-auto">
          One platform.
          <br />
          Endless ways to work together.
        </h2>

        <div
          role="tablist"
          aria-label="Platform capabilities"
          className="mt-9 flex flex-wrap items-center justify-center gap-2.5 sm:gap-5"
        >
          {PLATFORM_TABS.map((tab) => {
            const active = tab.id === activeId;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(tab.id)}
                className={`relative h-[44px] px-4 rounded-[8px] text-[14px] sm:text-[15px] transition-all duration-300 ease-out inline-flex flex-col items-center justify-center ${
                  active
                    ? "zoom-tab-active-beam text-[#00053D] font-semibold shadow-[0_9px_80px_rgba(0,0,0,0.07),0_2.01px_17.87px_rgba(0,0,0,0.04)]"
                    : "bg-[#F8FAFD] sm:bg-transparent text-[#696B6E] font-medium hover:text-[#00053D] hover:bg-[#F3F8FF]/60"
                }`}
              >
                <span>{tab.label}</span>
                {/* Hidden bold ghost keeps tab width identical between active and inactive states */}
                <span aria-hidden="true" className="h-0 overflow-hidden invisible font-semibold select-none">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1 min-h-[280px] flex items-center">
            <div key={activeTab.id} className="space-y-6 zoom-tab-panel-fade w-full">
              <ul className="space-y-4">
                {activeTab.bullets.map((item) => (
                  <li
                    key={item.title}
                    className="flex items-start gap-2.5 text-[15px] leading-6 text-[#222325]"
                  >
                    <span className="mt-2.5 w-1.5 h-1.5 rounded-full bg-[#00053D] shrink-0" />
                    <span>
                      <strong className="font-semibold text-[#00053D]">{item.title}</strong>{" "}
                      {item.body}
                    </span>
                  </li>
                ))}
              </ul>

              <Link
                href="/workspace"
                className="inline-flex items-center justify-center h-[46px] px-5 rounded-[12px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[16px] font-semibold transition-all duration-300 ease-in"
              >
                {activeTab.ctaLabel}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 order-1 lg:order-2">
            <div className="relative aspect-[4/3] rounded-[20px] overflow-hidden shadow-[0_22px_56px_rgba(0,5,61,0.14)] bg-[#F3F8FF]">
              {PLATFORM_TABS.map((tab) => {
                const isActive = tab.id === activeTab.id;
                return (
                  <img
                    key={tab.id}
                    src={tab.image}
                    alt={tab.imageAlt}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out ${
                      isActive ? "opacity-100 z-10" : "opacity-0 pointer-events-none z-0"
                    }`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustedLogosStrip() {
  const [paused, setPaused] = useState(false);

  return (
    <section id="trusted-logos" className="bg-white pt-14 pb-8">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 text-center">
        <h2 className="font-serif text-[20px] font-semibold leading-[24px] text-[#00031F]">
          Trusted by millions. Built for you.
        </h2>

        <div className="mt-8 relative">
          <div className="overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            <div
              className={`flex items-center gap-12 sm:gap-16 whitespace-nowrap w-max animate-logo-marquee ${
                paused ? "animate-logo-marquee-paused" : ""
              }`}
            >
              {[...TRUSTED_LOGO_ASSETS, ...TRUSTED_LOGO_ASSETS].map((logo, idx) => (
                <img
                  key={`${logo.alt}-${idx}`}
                  src={logo.src}
                  alt={logo.alt}
                  width={246}
                  height={70}
                  className="h-[46px] sm:h-[54px] w-auto object-contain grayscale opacity-85"
                />
              ))}
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? "Play logo marquee" : "Pause logo marquee"}
              className="w-7 h-7 rounded text-[#0B5CFF] hover:bg-[#F3F8FF] flex items-center justify-center transition-colors"
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export function PlatformRatingsSection() {
  return (
    <section className="bg-white py-10 sm:py-12">
      <div className="max-w-[1180px] mx-auto px-4 sm:px-6 text-center">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#CBD5E1]">
          {PLATFORM_RATINGS.map((r) => (
            <div key={r.platform} className="py-5 md:py-2 px-6 flex flex-col items-center">
              <div className="font-serif text-[32px] font-normal text-[#00053D]">
                {r.score}
              </div>
              <div className="mt-1 flex items-center gap-1 text-[#181819]">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    className={`w-4 h-4 ${n <= 4 ? "fill-[#181819]" : "fill-[#181819]/40"}`}
                  />
                ))}
              </div>
              <div className="mt-1.5 text-[12px] text-[#696B6E]">{r.reviews}</div>
              <div className="mt-2 text-[14px] font-bold text-[#181819]">{r.platform}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TrustedLogosAndRatings() {
  return (
    <>
      <TrustedLogosStrip />
      <PlatformRatingsSection />
    </>
  );
}
