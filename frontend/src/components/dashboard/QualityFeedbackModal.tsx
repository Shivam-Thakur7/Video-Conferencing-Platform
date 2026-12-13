"use client";

import React, { useState } from "react";
import { ThumbsDown, ThumbsUp, UserCheck, X } from "lucide-react";

interface QualityFeedbackModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitted: (rating: "great" | "issues") => void;
}

const ISSUE_TAGS = [
  "Audio quality",
  "Video freezing",
  "Screen sharing",
  "Connection drop",
];

export function QualityFeedbackModal({
  open,
  onClose,
  onSubmitted,
}: QualityFeedbackModalProps) {
  const [step, setStep] = useState<"rate" | "details">("rate");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  if (!open) return null;

  const resetAndClose = () => {
    setStep("rate");
    setSelectedTags([]);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/25 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) resetAndClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="How was your Zoom meeting quality?"
    >
      <div className="w-full max-w-[440px] rounded-[16px] bg-white border border-[#E5E8EE] shadow-[0_24px_64px_rgba(0,5,61,0.2)] animate-modal-pop overflow-hidden">
        <div className="relative px-7 pt-5 pb-6 text-center">
          <button
            type="button"
            onClick={resetAndClose}
            aria-label="Close feedback modal"
            className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-[#5E6670] hover:bg-[#F1F4F6] hover:text-[#222325]"
          >
            <X className="w-4 h-4" />
          </button>

          <h2 className="text-[19px] font-bold text-[#222325] mt-2 tracking-[-0.02em]">
            How was your Zoom meeting quality?
          </h2>

          {step === "rate" ? (
            <div className="mt-7 mb-2 flex items-center justify-center gap-16">
              <button
                type="button"
                onClick={() => {
                  onSubmitted("great");
                  resetAndClose();
                }}
                className="group flex flex-col items-center gap-2.5 focus:outline-none"
              >
                <span className="w-[56px] h-[56px] rounded-full bg-[#0E72ED] group-hover:bg-[#0B5CFF] text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-105">
                  <ThumbsUp className="w-6 h-6 fill-current" />
                </span>
                <span className="text-[13px] text-[#5E6670] font-normal">
                  Great
                </span>
              </button>

              <button
                type="button"
                onClick={() => setStep("details")}
                className="group flex flex-col items-center gap-2.5 focus:outline-none"
              >
                <span className="w-[56px] h-[56px] rounded-full bg-[#E02828] group-hover:bg-[#C81E1E] text-white flex items-center justify-center shadow-md transition-transform group-hover:scale-105">
                  <ThumbsDown className="w-6 h-6 fill-current" />
                </span>
                <span className="text-[13px] text-[#5E6670] font-normal">
                  Had Issues
                </span>
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <p className="text-[13px] text-[#5E6670]">
                What went wrong? (Optional)
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {ISSUE_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() =>
                        setSelectedTags((prev) =>
                          active ? prev.filter((t) => t !== tag) : [...prev, tag]
                        )
                      }
                      className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors ${
                        active
                          ? "bg-[#E6F0FF] border-[#0D6BDE] text-[#0D6BDE]"
                          : "bg-white border-[#DFE3E8] text-[#454D58] hover:bg-[#F4F6FA]"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={resetAndClose}
                  className="h-9 px-4 rounded-[10px] bg-[#F1F4F6] text-[#222325] text-[13px] font-medium"
                >
                  Skip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onSubmitted("issues");
                    resetAndClose();
                  }}
                  className="h-9 px-4 rounded-[10px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold"
                >
                  Submit Feedback
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="bg-[#F7F8FA] border-t border-[#ECEEF2] py-2.5 px-4 flex items-center justify-center gap-1.5 text-[12px] text-[#5E6670]">
          <UserCheck className="w-3.5 h-3.5 text-[#0D6BDE]" />
          <span>Who can see your feedback?</span>
        </div>
      </div>
    </div>
  );
}
