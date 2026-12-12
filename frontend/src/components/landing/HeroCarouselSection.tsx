"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { HERO_PRODUCT_CARDS } from "@/config/zoomLandingData";

interface HeroCarouselSectionProps {
  onStartMeeting: () => void;
  onJoinMeeting: () => void;
}

export function HeroCarouselSection({
  onStartMeeting,
  onJoinMeeting,
}: HeroCarouselSectionProps) {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [activeIndex, setActiveIndex] = useState(2);

  const total = HERO_PRODUCT_CARDS.length;
  const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const next = () => setActiveIndex((i) => (i + 1) % total);

  const visibleOffsets = [-2, -1, 0, 1, 2];

  return (
    <section className="relative overflow-hidden zoom-com-hero-bg pt-[86px] pb-10">
      <div className="max-w-[1440px] mx-auto px-5 flex flex-col items-center text-center text-white">
        {bannerVisible && (
          <div className="w-full max-w-[1400px] min-h-[50px] mb-[48px] sm:mb-[60px] px-4 sm:px-6 py-2 rounded-[12px] bg-white/10 shadow-[0_6px_80px_rgba(0,0,0,0.05),0_1.34px_17.87px_rgba(0,0,0,0.03)] flex items-center justify-between gap-3">
            <div className="flex-1 flex flex-wrap items-center justify-center gap-3 text-[14px] sm:text-[15px]">
              <span className="text-white/95">
                AI note taking that&apos;s secure, personalized, and under your control
              </span>
              <a
                href="#my-notes"
                className="inline-flex items-center px-3.5 py-1.5 rounded-[10px] text-[13px] font-semibold text-white bg-gradient-to-r from-[#0B5CFF] via-[#7A44E8] to-[#D92D8A] hover:opacity-95 transition-opacity"
              >
                Explore My Notes
              </a>
            </div>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Close banner"
              className="text-white/75 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <h1 className="font-serif text-[40px] sm:text-[54px] font-medium leading-[1.12] sm:leading-[60.48px] text-white max-w-[680px] mb-[24px] sm:mb-[30px]">
          Find out what&apos;s possible
          <br />
          when work connects
        </h1>

        <p className="text-[16px] sm:text-[18px] font-normal leading-[25.2px] tracking-[-0.56px] text-white/95 max-w-[640px]">
          Bridge the gap between talking and doing with the AI-first work platform built for you.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/workspace"
            className="inline-flex items-center justify-center h-[46px] px-5 rounded-[12px] bg-[#00053D] hover:bg-[#0B146B] border border-[#00053D] text-white text-[16px] font-semibold tracking-[-0.64px] transition-all duration-300 ease-in"
          >
            Explore products
          </Link>
          <button
            type="button"
            onClick={onStartMeeting}
            className="inline-flex items-center justify-center h-[46px] px-5 rounded-[12px] bg-[#F3F8FF] hover:bg-white border border-[#D1DEF2] text-[#00053D] text-[16px] font-semibold tracking-[-0.64px] transition-all duration-300 ease-in"
          >
            Find your plan
          </button>
        </div>
      </div>

      <div className="mt-12 sm:mt-14 max-w-[1440px] mx-auto px-3 sm:px-6">
        <div className="flex items-center justify-center gap-4 sm:gap-5">
          {visibleOffsets.map((offset) => {
            const idx = (activeIndex + offset + total) % total;
            const card = HERO_PRODUCT_CARDS[idx];
            const isCenter = offset === 0;
            const visibility =
              Math.abs(offset) === 2
                ? "hidden xl:block"
                : Math.abs(offset) === 1
                ? "hidden sm:block"
                : "block";

            return (
              <button
                key={`${card.id}-${offset}`}
                type="button"
                onClick={() => {
                  if (!isCenter) {
                    setActiveIndex(idx);
                    return;
                  }
                  if (card.actionType === "instant") onStartMeeting();
                  else if (card.actionType === "join") onJoinMeeting();
                  else if (card.actionType === "notes") {
                    document.getElementById("my-notes")?.scrollIntoView({ behavior: "smooth" });
                  } else {
                    onStartMeeting();
                  }
                }}
                aria-label={card.title}
                className={`${visibility} group relative shrink-0 rounded-[20px] overflow-hidden transition-all duration-300 focus:outline-none ${
                  isCenter
                    ? "w-[295px] h-[395px] shadow-[0_24px_60px_rgba(0,5,61,0.28)] scale-[1.03] z-10 ring-1 ring-white/40"
                    : "w-[265px] h-[355px] shadow-[0_14px_36px_rgba(0,5,61,0.16)] opacity-95 hover:opacity-100 hover:-translate-y-1"
                }`}
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </button>
            );
          })}
        </div>

        <div className="mt-8 max-w-[1220px] mx-auto px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="w-11 h-11 rounded-full bg-[#F3F8FF] hover:bg-[#E6F0FF] text-[#00053D] flex items-center justify-center transition-all duration-300 hover:shadow-md hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            {HERO_PRODUCT_CARDS.map((c, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  aria-label={`Select ${c.title}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    active ? "w-7 bg-[#00053D]" : "w-2 bg-[#C8D4E6] hover:bg-[#94A3B8]"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="w-11 h-11 rounded-full bg-[#F3F8FF] hover:bg-[#E6F0FF] text-[#00053D] flex items-center justify-center transition-all duration-300 hover:shadow-md hover:scale-105"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
