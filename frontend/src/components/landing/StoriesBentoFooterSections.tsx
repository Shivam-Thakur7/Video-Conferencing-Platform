"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, Download } from "lucide-react";
import { ZoomLogo } from "@/components/ui/ZoomLogo";
import {
  CUSTOMER_STORIES,
  FOOTER_COLUMNS,
  NEWS_BENTO_CARDS,
} from "@/config/zoomLandingData";

export function CustomerStoriesSection() {
  const [activeId, setActiveId] = useState(CUSTOMER_STORIES[0].id);

  return (
    <section id="stories" className="bg-white py-16 sm:py-20">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0B5CFF]">
            <span className="w-2 h-2 rounded-full bg-[#0B5CFF] ring-4 ring-[#E6F0FF]" />
            <span>Customer stories</span>
          </div>
          <h2 className="mt-3 font-serif text-[34px] sm:text-[46px] font-medium leading-[1.15] sm:leading-[52.89px] text-[#00053D]">
            Businesses achieve more with Zoom
          </h2>
        </div>

        <div className="mt-10 flex flex-col lg:flex-row gap-3.5 lg:min-h-[500px]">
          {CUSTOMER_STORIES.map((story) => {
            const expanded = story.id === activeId;
            return (
              <div
                key={story.id}
                onClick={() => setActiveId(story.id)}
                className={`relative rounded-[20px] text-white overflow-hidden cursor-pointer transition-all duration-[650ms] ease-[cubic-bezier(0.25,0.1,0.25,1)] ${
                  expanded
                    ? "lg:flex-[8.5] min-h-[340px] lg:h-[500px]"
                    : "lg:flex-[1] min-h-[76px] lg:h-[500px] grayscale hover:grayscale-0"
                }`}
              >
                <img
                  src={story.bgImage}
                  alt={story.brand}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: expanded
                      ? "linear-gradient(rgba(0, 0, 0, 0.32) 0px, rgba(0, 0, 0, 0.72))"
                      : "linear-gradient(rgba(0, 0, 0, 0.35), rgba(0, 0, 0, 0.55))",
                  }}
                />

                {expanded ? (
                  <div className="relative z-10 h-full p-6 sm:p-10 flex flex-col justify-between">
                    <div>
                      {story.logo ? (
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
                      <Link
                        href="/workspace"
                        aria-label={`Read ${story.brand} story`}
                        className="w-11 h-11 rounded-full bg-white text-[#00053D] flex items-center justify-center shrink-0 hover:scale-105 transition-transform shadow-lg"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ) : (
                  <div className="relative z-10 h-full flex items-center justify-center p-4">
                    {story.logo ? (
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
    </section>
  );
}

export function NewsBentoAndCtaSection({
  onGetStarted,
}: {
  onGetStarted: () => void;
}) {
  const left = NEWS_BENTO_CARDS[0];
  const middle = NEWS_BENTO_CARDS[1];
  const topRight = NEWS_BENTO_CARDS[2];
  const bottomRight = NEWS_BENTO_CARDS[3];

  return (
    <>
      <section id="news" className="bg-white py-14 sm:py-20">
        <div className="max-w-[1114px] mx-auto px-4 sm:px-6">
          <div className="text-center">
            <div className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0B5CFF]">
              <span className="w-2 h-2 rounded-full bg-[#0B5CFF] ring-4 ring-[#E6F0FF]" />
              <span>What&apos;s new</span>
            </div>
            <h2 className="mt-3 font-serif text-[34px] sm:text-[46px] font-medium leading-[1.15] sm:leading-[52.89px] text-[#00053D]">
              Making news, making impact
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 zoom-bento-card rounded-[20px] p-6 text-white flex flex-col justify-between min-h-[397px] relative overflow-hidden group">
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
                <Link
                  href="/workspace"
                  aria-label={left.title}
                  className="absolute bottom-2 right-2 w-10 h-10 rounded-full bg-white text-[#00053D] flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 zoom-bento-card rounded-[20px] p-6 text-white flex flex-col justify-between min-h-[397px] relative overflow-hidden group">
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
                <Link
                  href="/workspace"
                  aria-label={middle.title}
                  className="absolute bottom-0 right-0 w-10 h-10 rounded-full bg-white text-[#00053D] flex items-center justify-center hover:scale-105 transition-transform shadow-lg"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-[19px]">
              {[topRight, bottomRight].map((card) => (
                <div
                  key={card.id}
                  className="zoom-bento-card rounded-[20px] p-6 text-white flex flex-col justify-between min-h-[189px] relative group"
                >
                  <div className="pr-8">
                    <h3 className="font-serif text-[20px] font-medium leading-[23px] tracking-[-0.4px]">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 text-[13px] text-white/90 leading-5">
                      {card.description}
                    </p>
                  </div>
                  <Link
                    href="/workspace"
                    aria-label={card.title}
                    className="self-end w-10 h-10 rounded-full bg-white text-[#00053D] flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg"
                  >
                    <ArrowUpRight className="w-4 h-4" />
                  </Link>
                </div>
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
            <button
              type="button"
              onClick={onGetStarted}
              className="h-[46px] px-5 rounded-[10px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[16px] font-semibold transition-all duration-300 ease-in"
            >
              Get started today
            </button>
            <Link
              href="/workspace"
              className="inline-flex items-center justify-center h-[46px] px-5 rounded-[10px] bg-[#F3F8FF] hover:bg-[#E6F0FF] border border-[#D1DEF2] text-[#00053D] text-[16px] font-semibold transition-all duration-300 ease-in"
            >
              Find your plan
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export function LandingFooter() {
  const [openMobileCol, setOpenMobileCol] = useState<string | null>("Products");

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

          <div className="grid grid-cols-2 md:grid-cols-1 gap-3 max-w-[320px] md:max-w-[280px]">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[14px] font-semibold text-white">
              <span>English</span>
              <ChevronDown className="w-4 h-4 text-white/80" />
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-[14px] font-semibold text-white">
              <span>Indian Rupee ₹</span>
              <ChevronDown className="w-4 h-4 text-white/80" />
            </div>
          </div>

          <div className="pt-2 md:pt-8">
            <div className="text-[12px] font-semibold text-white/80">Get in touch</div>
            <div className="mt-1 text-[20px] font-bold text-white">+1.888.799.9666</div>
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
        </div>
      </div>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-6 mt-12 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-[12px] font-medium text-white/80">
        <span>Copyright ©2026 Zoom Communications, Inc. All rights reserved.</span>
        <span>Terms • Privacy • Trust Center • Your Privacy Choices</span>
      </div>
    </footer>
  );
}
