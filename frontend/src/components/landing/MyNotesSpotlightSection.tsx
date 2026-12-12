"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { Pause, Play } from "lucide-react";

export function MyNotesSpotlightSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  const togglePlayback = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setPaused(false);
    } else {
      v.pause();
      setPaused(true);
    }
  };

  return (
    <section id="my-notes" className="bg-white pt-16 pb-14 sm:pt-20 sm:pb-16">
      <div className="max-w-[1114px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-9">
          <div>
            <img
              src="/zoom-assets/My-notes-icon-new.svg"
              alt="My Notes Logo"
              width={42}
              height={42}
              className="mb-3.5"
            />
            <h2 className="font-serif text-[36px] sm:text-[46px] font-normal leading-[52.44px] tracking-[-1.4px] text-[#00053D]">
              <span className="block bg-gradient-to-r from-[#2D7DFF] via-[#7A75F5] to-[#B09BFF] bg-clip-text text-transparent">
                My Notes
              </span>
              Your new AI note taker
            </h2>
          </div>

          <Link
            href="/workspace"
            className="inline-flex items-center justify-center h-[46px] px-5 rounded-[12px] bg-[#0B5CFF] hover:bg-[#0047D6] text-white text-[16px] font-semibold transition-all duration-300 ease-in self-start md:self-auto"
          >
            Explore My Notes
          </Link>
        </div>

        <div className="relative rounded-[20px] overflow-hidden shadow-[0_24px_64px_rgba(0,5,61,0.14)] bg-[#0F1B33]">
          <video
            ref={videoRef}
            autoPlay
            loop
            muted
            playsInline
            poster="/zoom-assets/MyNotes-mobileimg.webp"
            className="w-full h-auto block object-cover"
          >
            <source src="/zoom-assets/my-notes.mp4" type="video/mp4" />
          </video>

          <button
            type="button"
            onClick={togglePlayback}
            aria-label={paused ? "Play video" : "Pause video"}
            className="absolute bottom-4 right-4 w-9 h-9 rounded-lg bg-black/55 hover:bg-black/75 text-white flex items-center justify-center backdrop-blur-sm transition-colors"
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </section>
  );
}
