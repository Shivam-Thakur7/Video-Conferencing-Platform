"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  dark?: boolean;
  children: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = "max-w-[460px]",
  dark = false,
  children,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidthClass} max-h-[90vh] flex flex-col rounded-2xl shadow-[0_24px_64px_rgba(0,5,61,0.22)] animate-modal-pop overflow-hidden ${
          dark
            ? "bg-[#1E1F24] text-white border border-white/10"
            : "bg-white text-[#222325] border border-[#E5E8EE]"
        }`}
      >
        <div
          className={`shrink-0 flex items-start justify-between px-6 pt-5 pb-3 border-b ${
            dark ? "border-white/10" : "border-[#EFF2F6]"
          }`}
        >
          <div>
            <h2 className="text-[20px] font-bold tracking-[-0.45px] leading-6">
              {title}
            </h2>
            {subtitle && (
              <p
                className={`mt-1 text-[13px] ${
                  dark ? "text-zinc-400" : "text-[#5E6670]"
                }`}
              >
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className={`p-1.5 rounded-lg transition-colors ${
              dark
                ? "text-zinc-400 hover:text-white hover:bg-white/10"
                : "text-[#5E6670] hover:text-[#222325] hover:bg-[#F1F4F6]"
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="px-6 py-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
}
