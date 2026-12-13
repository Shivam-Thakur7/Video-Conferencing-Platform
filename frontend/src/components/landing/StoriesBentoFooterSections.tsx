"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Download,
  ExternalLink,
  X,
} from "lucide-react";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import {
  CUSTOMER_STORIES,
  FOOTER_COLUMNS,
  NEWS_BENTO_CARDS,
  type CustomerStory,
} from "@/config/zoomLandingData";

function TheShareCoMark({ className = "w-7 h-7 text-white" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 28" fill="none" className={className} aria-hidden="true">
      <path
        d="M5 12c4-5 10-5 14 0s8 5 12 0M5 18c4-5 10-5 14 0s8 5 12 0M11 8c3-3 7-3 10 0M15 22c3 3 7 3 10 0"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CustomerStoriesSection() {
  const [activeId, setActiveId] = useState(CUSTOMER_STORIES[0].id);
  const [selectedStory, setSelectedStory] = useState<CustomerStory | null>(null);

  const activeMobileStory =
    CUSTOMER_STORIES.find((s) => s.id === activeId) || CUSTOMER_STORIES[0];

  return (
    <section id="stories" className="bg-white py-12 sm:py-20">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0B5CFF]">
            <span className="w-2 h-2 rounded-full bg-[#0B5CFF] ring-4 ring-[#E6F0FF]" />
            <span>Customer stories</span>
          </div>
          <h2 className="mt-3 font-serif text-[32px] sm:text-[46px] font-medium leading-[1.15] sm:leading-[52.89px] text-[#00053D]">
            Businesses achieve more with Zoom
          </h2>
        </div>

        {/* Mobile & Tablet (< lg): Logo Switcher Strip + Expanded Featured Story Card matching zoom.com */}
        <div className="lg:hidden mt-8 space-y-5">
          <div className="flex items-center justify-center gap-2.5 overflow-x-auto pb-1">
            {CUSTOMER_STORIES.map((story) => {
              const active = story.id === activeMobileStory.id;
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => setActiveId(story.id)}
                  aria-label={story.brand}
                  className={`h-11 px-3.5 rounded-[10px] border flex items-center justify-center shrink-0 transition-all ${
                    active
                      ? "border-[#0B5CFF] bg-[#F3F8FF] text-[#00053D] shadow-xs"
                      : "border-transparent bg-transparent text-[#696B6E] opacity-70 hover:opacity-100"
                  }`}
                >
                  {story.customMark === "theshareco" ? (
                    <TheShareCoMark className="w-6 h-6 text-[#39414E]" />
                  ) : story.logo ? (
                    <img
                      src={story.logo}
                      alt={story.brand}
                      className="max-h-[22px] max-w-[66px] object-contain brightness-0 opacity-80"
                    />
                  ) : (
                    <span className="text-[12px] font-bold">{story.brand}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div
            onClick={() => setSelectedStory(activeMobileStory)}
            className="relative rounded-[20px] min-h-[380px] text-white overflow-hidden shadow-[0_14px_34px_rgba(0,5,61,0.14)] cursor-pointer"
          >
            <img
              src={activeMobileStory.bgImage}
              alt={activeMobileStory.brand}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                backgroundImage:
                  "linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.82) 100%)",
              }}
            />
            <div className="relative z-10 h-full min-h-[380px] p-6 flex flex-col justify-between">
              <div>
                {activeMobileStory.customMark === "theshareco" ? (
                  <TheShareCoMark className="w-7 h-7 text-white mb-4" />
                ) : activeMobileStory.logo ? (
                  <img
                    src={activeMobileStory.logo}
                    alt={activeMobileStory.brand}
                    className="h-8 w-auto mb-4 object-contain"
                  />
                ) : null}
                <h3 className="font-serif text-[22px] font-medium leading-snug">
                  {activeMobileStory.headline}
                </h3>
              </div>

              <div className="mt-6 flex items-end justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13.5px] text-white/95 leading-5 line-clamp-3">
                    {activeMobileStory.quote}
                  </p>
                  <p className="mt-2 text-[12px] font-semibold">
                    - {activeMobileStory.author},{" "}
                    <span className="font-normal text-white/80">
                      {activeMobileStory.role}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedStory(activeMobileStory);
                  }}
                  aria-label={`Read ${activeMobileStory.brand} story`}
                  className="w-10 h-10 rounded-full bg-white text-[#00053D] flex items-center justify-center shrink-0 shadow-lg"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop (>= lg): Interactive 4-panel Smooth Hover Accordion */}
        <div className="hidden lg:flex mt-10 flex-row gap-3.5 min-h-[500px]">
          {CUSTOMER_STORIES.map((story) => {
            const expanded = story.id === activeId;
            return (
              <div
                key={story.id}
                onMouseEnter={() => setActiveId(story.id)}
                onClick={() => setActiveId(story.id)}
                className={`group/story relative rounded-[20px] text-white overflow-hidden cursor-pointer shadow-[0_14px_34px_rgba(0,5,61,0.12)] transition-all duration-[650ms] ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
                  expanded
                    ? "lg:flex-[8.5] min-h-[340px] lg:h-[500px]"
                    : "lg:flex-[1] min-h-[76px] lg:h-[500px] grayscale hover:grayscale-0"
                }`}
              >
                <img
                  src={story.bgImage}
                  alt={story.brand}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover/story:scale-[1.03]"
                />
                <div
                  className="absolute inset-0 transition-opacity duration-500"
                  style={{
                    backgroundImage: expanded
                      ? "linear-gradient(100deg, rgba(0, 0, 0, 0.82) 0%, rgba(0, 0, 0, 0.45) 55%, rgba(0, 0, 0, 0.28) 100%)"
                      : "linear-gradient(rgba(0, 0, 0, 0.38), rgba(0, 0, 0, 0.58))",
                  }}
                />

                {expanded ? (
                  <div className="relative z-10 h-full p-6 sm:p-10 flex flex-col justify-between">
                    <div>
                      {story.customMark === "theshareco" ? (
                        <div className="mb-5">
                          <TheShareCoMark className="w-8 h-8 text-white" />
                        </div>
                      ) : story.logo ? (
                        <img
                          src={story.logo}
                          alt={story.brand}
                          className="h-9 w-auto mb-5 object-contain"
                        />
                      ) : (
                        <div className="text-[14px] font-bold tracking-wide uppercase mb-5 text-white">
                          {story.brand}
                        </div>
                      )}
                      <h3 className="font-serif text-[24px] sm:text-[32px] font-medium leading-[1.2] sm:leading-[38.4px] max-w-[540px]">
                        {story.headline}
                      </h3>
                    </div>

                    <div className="mt-8 flex items-end justify-between gap-4">
                      <div className="max-w-[620px]">
                        <p className="text-[14px] text-white/95 leading-6">{story.quote}</p>
                        <p className="mt-2.5 text-[13px] font-semibold">
                          - {story.author},{" "}
                          <span className="font-normal text-white/80">{story.role}</span>
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStory(story);
                        }}
                        aria-label={`Read ${story.brand} story`}
                        className="w-11 h-11 rounded-full bg-white text-[#00053D] group-hover/story:bg-[#0B5CFF] group-hover/story:text-white flex items-center justify-center shrink-0 hover:scale-105 transition-all duration-300 shadow-lg"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 h-full flex items-center justify-center p-4">
                    {story.customMark === "theshareco" ? (
                      <TheShareCoMark className="w-8 h-8 text-white/95" />
                    ) : story.logo ? (
                      <img
                        src={story.logo}
                        alt={story.brand}
                        className="max-w-[78px] max-h-[38px] object-contain brightness-0 invert"
                      />
                    ) : (
                      <span className="text-[16px] font-bold text-white text-center">
                        {story.brand}
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Customer Story Detail Modal */}
      {selectedStory && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedStory(null)}
        >
          <div
            className="w-full max-w-[620px] rounded-[20px] bg-white text-[#232333] overflow-hidden shadow-2xl animate-modal-pop"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={selectedStory.bgImage}
                alt={selectedStory.brand}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />
              <button
                type="button"
                onClick={() => setSelectedStory(null)}
                aria-label="Close customer story"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="absolute bottom-4 left-6 right-6 text-white">
                <div className="text-[12px] font-semibold uppercase tracking-wider text-[#90B7FF]">
                  Customer Story • {selectedStory.brand}
                </div>
                <h3 className="mt-1 font-serif text-[22px] font-medium leading-snug">
                  {selectedStory.headline}
                </h3>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F0FF] text-[#0B5CFF] text-[12.5px] font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                <span>{selectedStory.impactMetric}</span>
              </div>

              <p className="text-[14.5px] leading-relaxed text-[#39414E]">
                {selectedStory.summary}
              </p>

              <blockquote className="rounded-xl bg-[#F7F9FC] border border-[#E5E8EE] p-4 text-[13.5px] text-[#232333]">
                {selectedStory.quote}
                <footer className="mt-2 font-semibold text-[#00053D]">
                  — {selectedStory.author}, {selectedStory.role}
                </footer>
              </blockquote>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href="/workspace"
                  className="inline-flex items-center justify-center h-10 px-5 rounded-[10px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[13.5px] font-semibold"
                >
                  Open Zoom Workplace
                </Link>
                <a
                  href={selectedStory.articleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#0B5CFF] hover:underline"
                >
                  <span>Read full story in new window</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export function NewsBentoAndCtaSection({
  onGetStarted,
}: {
  onGetStarted: () => void;
}) {
  const [mobileNewsIdx, setMobileNewsIdx] = useState(0);
  const left = NEWS_BENTO_CARDS[0];
  const middle = NEWS_BENTO_CARDS[1];
  const topRight = NEWS_BENTO_CARDS[2];
  const bottomRight = NEWS_BENTO_CARDS[3];
  const activeNews = NEWS_BENTO_CARDS[mobileNewsIdx] || left;

  return (
    <>
      <section id="news" className="bg-white py-12 sm:py-20">
        <div className="max-w-[1114px] mx-auto px-4 sm:px-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0B5CFF]">
              <span className="w-2 h-2 rounded-full bg-[#0B5CFF] ring-4 ring-[#E6F0FF]" />
              <span>What&apos;s new</span>
            </div>
            <h2 className="mt-3 font-serif text-[32px] sm:text-[46px] font-medium leading-[1.15] sm:leading-[52.89px] text-[#00053D]">
              Making news, making impact
            </h2>
          </div>

          {/* Mobile & Tablet (< lg) News Carousel matching live zoom.com mobile */}
          <div className="lg:hidden mt-8">
            <a
              href={activeNews.href}
              target="_blank"
              rel="noopener noreferrer"
              className="zoom-bento-card rounded-[16px] p-6 text-white flex flex-col justify-between min-h-[360px] relative overflow-hidden group block"
            >
              <div>
                <h3 className="font-serif text-[21px] font-medium leading-snug">
                  {activeNews.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] text-white/90 leading-5">
                  {activeNews.description}
                </p>
              </div>
              <div className="mt-4 relative flex-1 flex items-end justify-center">
                {activeNews.id === "my-notes-news" && (
                  <img
                    src="/zoom-assets/my-notes-hp-card.webp"
                    alt="My Notes preview"
                    className="w-full h-[175px] object-cover object-top rounded-xl shadow-lg"
                  />
                )}
                {activeNews.id === "emmy-award" && (
                  <img
                    src="/zoom-assets/Award-image.svg"
                    alt="Zoom Emmy Award"
                    className="h-[185px] w-auto object-contain"
                  />
                )}
                <span
                  aria-label={activeNews.title}
                  className="ml-auto w-10 h-10 rounded-full bg-white text-[#00053D] flex items-center justify-center shadow-lg shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </a>

            <div className="mt-5 flex items-center justify-between max-w-[320px] mx-auto">
              <button
                type="button"
                onClick={() =>
                  setMobileNewsIdx(
                    (i) => (i - 1 + NEWS_BENTO_CARDS.length) % NEWS_BENTO_CARDS.length
                  )
                }
                aria-label="Previous news story"
                className="w-10 h-10 rounded-full bg-[#F3F8FF] text-[#00053D] flex items-center justify-center"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2">
                {NEWS_BENTO_CARDS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setMobileNewsIdx(idx)}
                    aria-label={c.title}
                    className={`h-2 rounded-full transition-all ${
                      idx === mobileNewsIdx ? "w-6 bg-[#00053D]" : "w-2 bg-[#CBD5E1]"
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() =>
                  setMobileNewsIdx((i) => (i + 1) % NEWS_BENTO_CARDS.length)
                }
                aria-label="Next news story"
                className="w-10 h-10 rounded-full bg-[#F3F8FF] text-[#00053D] flex items-center justify-center"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="hidden lg:grid mt-10 grid-cols-12 gap-5">
            <a
              href={left.href}
              target="_blank"
              rel="noopener noreferrer"
              className="lg:col-span-4 zoom-bento-card rounded-[16px] p-6 text-white flex flex-col justify-between min-h-[397px] relative overflow-hidden group"
            >
              <div>
                <h3 className="font-serif text-[20px] font-medium leading-[23px] tracking-[-0.4px]">
                  {left.title}
                </h3>
                <p className="mt-3 text-[13px] text-white/90 leading-5">
                  {left.description}
                </p>
              </div>
              <div className="mt-4 relative flex-1 flex items-end justify-center">
                <img
                  src="/zoom-assets/my-notes-hp-card.webp"
                  alt="My Notes preview"
                  className="w-full h-[185px] object-cover object-top rounded-xl shadow-lg transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span
                  aria-label={left.title}
                  className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-white group-hover:bg-[#0B5CFF] text-[#00053D] group-hover:text-white flex items-center justify-center group-hover:scale-105 transition-all shadow-lg"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </a>

            <a
              href={middle.href}
              target="_blank"
              rel="noopener noreferrer"
              className="lg:col-span-4 zoom-bento-card rounded-[16px] p-6 text-white flex flex-col justify-between min-h-[397px] relative overflow-hidden group"
            >
              <div>
                <h3 className="font-serif text-[20px] font-medium leading-[23px] tracking-[-0.4px]">
                  {middle.title}
                </h3>
                <p className="mt-3 text-[13px] text-white/90 leading-5">
                  {middle.description}{" "}
                  <span className="text-[10px] opacity-80">{middle.legal}</span>
                </p>
              </div>
              <div className="mt-4 relative flex-1 flex items-end justify-center">
                <img
                  src="/zoom-assets/Award-image.svg"
                  alt="Zoom Emmy Award"
                  className="h-[195px] w-auto object-contain transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  aria-label={middle.title}
                  className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-white group-hover:bg-[#0B5CFF] text-[#00053D] group-hover:text-white flex items-center justify-center group-hover:scale-105 transition-all shadow-lg"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </div>
            </a>

            <div className="lg:col-span-4 flex flex-col gap-[19px]">
              {[topRight, bottomRight].map((card) => (
                <a
                  key={card.id}
                  href={card.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="zoom-bento-card rounded-[16px] p-6 text-white flex flex-col justify-between min-h-[189px] relative group"
                >
                  <div className="pr-8">
                    <h3 className="font-serif text-[20px] font-medium leading-[23px] tracking-[-0.4px]">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-[13px] text-white/90 leading-5">
                      {card.description}
                    </p>
                  </div>
                  <span
                    aria-label={card.title}
                    className="self-end w-10 h-10 rounded-full bg-white group-hover:bg-[#0B5CFF] text-[#00053D] group-hover:text-white flex items-center justify-center group-hover:scale-105 transition-all shadow-lg"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="cta" className="bg-white py-16 sm:py-24 text-center">
        <div className="max-w-[680px] mx-auto px-4">
          <h2 className="font-serif text-[34px] sm:text-[46px] font-medium leading-[1.17] sm:leading-[54px] text-[#00031F]">
            See what Zoom can do
            <br />
            for your business
          </h2>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <a
              href="/workspace"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onGetStarted?.()}
              className="inline-flex items-center justify-center h-[46px] px-5 rounded-[10px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[16px] font-semibold transition-all duration-300 ease-in"
            >
              Get started today
            </a>
            <a
              href="/signin?mode=signup"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center h-[46px] px-5 rounded-[10px] bg-[#F3F8FF] hover:bg-[#E6F0FF] border border-[#D1DEF2] text-[#00053D] text-[16px] font-semibold transition-all duration-300 ease-in"
            >
              Find your plan
            </a>
          </div>
        </div>
      </section>
    </>
  );
}

function FooterSocialLinks() {
  return (
    <div className="flex items-center gap-4 text-white">
      <a
        href="https://www.linkedin.com/company/zoom/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Zoom on LinkedIn"
        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-white hover:text-[#8AB4FF] transition-colors"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      </a>
      <a
        href="https://www.facebook.com/zoom"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Zoom on Facebook"
        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-white hover:text-[#8AB4FF] transition-colors"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
          <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
        </svg>
      </a>
      <a
        href="https://twitter.com/zoom"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Zoom on X"
        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-white hover:text-[#8AB4FF] transition-colors"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      </a>
      <a
        href="https://www.youtube.com/zoommeetings"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Zoom on YouTube"
        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-white hover:text-[#8AB4FF] transition-colors"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1c.5-1.9.5-5.8.5-5.8s0-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
        </svg>
      </a>
      <a
        href="https://www.instagram.com/zoom/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Zoom on Instagram"
        className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 flex items-center justify-center text-white hover:text-[#8AB4FF] transition-colors"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      </a>
    </div>
  );
}

export function LandingFooter() {
  const [openMobileCol, setOpenMobileCol] = useState<string | null>(null);

  return (
    <footer className="zoom-footer-bg text-white py-12 sm:py-[60px]">
      <div className="max-w-[1320px] mx-auto px-5 sm:px-6 grid grid-cols-1 md:grid-cols-12 gap-10">
        {/* Left Brand + Download + Selectors */}
        <div className="md:col-span-4 space-y-6">
          <ZoomLogo tone="light" />

          <Link
            href="/workspace"
            className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 max-w-[280px] transition-colors"
          >
            <span className="w-10 h-10 rounded-lg bg-white text-[#0B5CFF] flex items-center justify-center shrink-0">
              <Download className="w-5 h-5" />
            </span>
            <span>
              <span className="block text-[14px] font-bold text-white">Download Center</span>
              <span className="block text-[11px] font-medium text-white/80">
                Get the most out of Zoom
              </span>
            </span>
          </Link>

          <div className="hidden md:grid grid-cols-1 gap-3 max-w-[280px]">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[14px] font-semibold text-white">
              <span>English</span>
              <ChevronDown className="w-4 h-4 text-white/80" />
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[14px] font-semibold text-white">
              <span>Indian Rupee ₹</span>
              <ChevronDown className="w-4 h-4 text-white/80" />
            </div>
          </div>

          <div className="hidden md:block pt-8 space-y-5">
            <div>
              <div className="text-[12px] font-semibold text-white/80">Get in touch</div>
              <div className="mt-1 text-[20px] font-bold text-white">+1.888.799.9666</div>
            </div>

            <FooterSocialLinks />
          </div>
        </div>

        {/* Desktop & Tablet 4 Columns — bold headers + crisp font-medium white links matching Image 8 */}
        <div className="hidden md:grid md:col-span-8 md:grid-cols-4 gap-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading} className="space-y-5">
              <h3 className="text-[16px] font-bold text-white tracking-[-0.01em]">
                {col.heading}
              </h3>
              {col.sections.map((sec, idx) => (
                <div key={idx} className="space-y-2.5">
                  {sec.subheading && (
                    <div className="text-[14px] font-bold text-white pt-1">
                      {sec.subheading}
                    </div>
                  )}
                  <ul className="space-y-2">
                    {sec.links.map((lnk) => (
                      <li key={lnk.label}>
                        <Link
                          href={lnk.href}
                          className="text-[14px] font-medium text-white/95 hover:text-[#8AB4FF] transition-colors leading-5 block"
                        >
                          {lnk.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Mobile Collapsible Accordions matching real_mobile_footer.png */}
        <div className="md:hidden space-y-2.5">
          {FOOTER_COLUMNS.map((col) => {
            const isOpen = openMobileCol === col.heading;
            return (
              <div
                key={col.heading}
                className="rounded-xl bg-white/8 border border-white/10 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenMobileCol(isOpen ? null : col.heading)}
                  className="w-full px-4 py-3.5 flex items-center justify-between text-[15px] font-bold text-white"
                >
                  <span>{col.heading}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 space-y-4">
                    {col.sections.map((sec, idx) => (
                      <div key={idx} className="space-y-2">
                        {sec.subheading && (
                          <div className="text-[13px] font-bold text-white">
                            {sec.subheading}
                          </div>
                        )}
                        <ul className="space-y-2">
                          {sec.links.map((lnk) => (
                            <li key={lnk.label}>
                              <Link
                                href={lnk.href}
                                className="text-[13px] font-medium text-white/90"
                              >
                                {lnk.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          {/* Mobile: Social Links + Get in touch + Language/Currency row matching zoom_mobile_footer.png */}
          <div className="pt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-[11.5px] font-semibold text-white/75">Get in touch</div>
                <div className="text-[18px] font-bold text-white">+1.888.799.9666</div>
              </div>
              <FooterSocialLinks />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[13.5px] font-semibold text-white">
                <span>English</span>
                <ChevronDown className="w-4 h-4 text-white/80" />
              </div>
              <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[13.5px] font-semibold text-white">
                <span>Indian Rupee ₹</span>
                <ChevronDown className="w-4 h-4 text-white/80" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-6 mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] font-medium text-white/80 text-center sm:text-left">
        <span>Copyright ©2026 Zoom Communications, Inc. All rights reserved.</span>
        <span>Terms • Privacy • Trust Center • Your Privacy Choices</span>
      </div>
    </footer>
  );
}
