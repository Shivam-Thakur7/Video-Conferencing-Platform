"use client";

import React, { useEffect, useState } from "react";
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
  const [activeIndex, setActiveIndex] = useState(5); // Starts around Meetings / My Notes / Contact Center

  const total = HERO_PRODUCT_CARDS.length;
  const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const next = () => setActiveIndex((i) => (i + 1) % total);

  // Subtle automatic carousel rotation on desktop, pauses when user interacts
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => {
      setActiveIndex((i) => (i + 1) % total);
    }, 4500);
    return () => clearInterval(t);
  }, [paused, total]);

  const visibleOffsets = [-2, -1, 0, 1, 2];

  return (
    <section className="relative overflow-hidden zoom-com-hero-bg pt-[82px] pb-8">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-5 flex flex-col items-center text-center text-white">
        {bannerVisible && (
          <div className="w-full max-w-[1380px] min-h-[46px] mb-[26px] sm:mb-[44px] px-3 sm:px-6 py-2 rounded-[12px] bg-white/10 shadow-[0_6px_80px_rgba(0,0,0,0.05),0_1.34px_17.87px_rgba(0,0,0,0.03)] flex items-center justify-between gap-2 sm:gap-3">
            <div className="flex-1 flex items-center justify-center gap-2 sm:gap-3 text-[12.5px] sm:text-[14.5px] md:text-[15px] min-w-0">
              <span className="text-white/95 truncate md:whitespace-normal">
                <span className="md:hidden">Meet your new AI note taker</span>
                <span className="hidden md:inline">
                  AI note taking that&apos;s secure, personalized, and under your control
                </span>
              </span>
              <a
                href="#my-notes"
                className="inline-flex items-center shrink-0 px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-[10px] text-[12px] sm:text-[13px] font-semibold text-white bg-gradient-to-r from-[#0B5CFF] via-[#7A44E8] to-[#D92D8A] hover:opacity-95 transition-opacity whitespace-nowrap"
              >
                <span className="md:hidden">Explore</span>
                <span className="hidden md:inline">Explore My Notes</span>
              </a>
            </div>
            <button
              type="button"
              onClick={() => setBannerVisible(false)}
              aria-label="Close banner"
              className="text-white/75 hover:text-white p-1 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <h1 className="font-serif text-[32px] sm:text-[46px] lg:text-[54px] font-medium leading-[1.12] sm:leading-[60.48px] text-white max-w-[680px] mb-[16px] sm:mb-[24px]">
          Find out what&apos;s possible
          <br />
          when work connects
        </h1>

        <p className="text-[15px] sm:text-[18px] font-normal leading-[23px] sm:leading-[25.2px] tracking-[-0.4px] sm:tracking-[-0.56px] text-white/95 max-w-[640px]">
          Bridge the gap between talking and doing with the AI-first work platform built for you.
        </p>

        <div className="mt-6 sm:mt-7 flex flex-nowrap items-center justify-center gap-2.5 sm:gap-3">
          <Link
            href="/workspace"
            className="inline-flex items-center justify-center min-w-[144px] sm:min-w-[162px] h-[44px] sm:h-[46px] px-4 sm:px-5 rounded-[12px] bg-[#00053D] hover:bg-[#0B146B] border border-[#00053D] text-white text-[14.5px] sm:text-[16px] font-semibold tracking-[-0.4px] whitespace-nowrap transition-all duration-300 ease-in"
          >
            Explore products
          </Link>
          <button
            type="button"
            onClick={onStartMeeting}
            className="inline-flex items-center justify-center min-w-[132px] sm:min-w-[142px] h-[44px] sm:h-[46px] px-4 sm:px-5 rounded-[12px] bg-[#F3F8FF] hover:bg-white border border-[#D1DEF2] text-[#00053D] text-[14.5px] sm:text-[16px] font-semibold tracking-[-0.4px] whitespace-nowrap transition-all duration-300 ease-in"
          >
            Find your plan
          </button>
        </div>
      </div>

      {/* Uniform 285x380 Product Cards — equal height baseline, ONLY lift/pop on :hover */}
      <div
        className="mt-8 sm:mt-12 max-w-[1520px] mx-auto px-0 sm:px-4 overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="flex items-end justify-center gap-3 sm:gap-4 pt-5 pb-3">
          {visibleOffsets.map((offset) => {
            const idx = (activeIndex + offset + total) % total;
            const card = HERO_PRODUCT_CARDS[idx];
            const visibility =
              Math.abs(offset) === 2
                ? "hidden xl:block"
                : Math.abs(offset) === 1
                ? "block opacity-85 sm:opacity-100"
                : "block";

            return (
              <button
                key={`${card.id}-${offset}`}
                type="button"
                onClick={() => {
                  if (card.actionType === "instant") onStartMeeting();
                  else if (card.actionType === "join") onJoinMeeting();
                  else if (card.actionType === "notes") {
                    document.getElementById("my-notes")?.scrollIntoView({ behavior: "smooth" });
                  } else {
                    onStartMeeting();
                  }
                }}
                aria-label={card.title}
                className={`${visibility} group relative shrink-0 w-[264px] sm:w-[270px] lg:w-[296px] h-[352px] sm:h-[360px] lg:h-[395px] rounded-[20px] overflow-hidden shadow-[0_14px_36px_rgba(0,5,61,0.16)] transition-all duration-300 ease-out hover:-translate-y-4 hover:scale-[1.03] hover:shadow-[0_28px_64px_rgba(0,5,61,0.28)] hover:z-20 focus:outline-none`}
              >
                <img
                  src={card.image}
                  alt={card.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                />
              </button>
            );
          })}
        </div>

        {/* Carousel Pagination (<  [====] • • •  >) */}
        <div className="mt-7 max-w-[1220px] mx-auto px-4 flex items-center justify-between">
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="w-11 h-11 rounded-full bg-[#F3F8FF] hover:bg-[#E6F0FF] text-[#00053D] flex items-center justify-center transition-all duration-300 hover:shadow-md hover:scale-105"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2">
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
