"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  ChevronRight,
  Download,
  ReceiptText,
  Settings,
  User as UserIcon,
} from "lucide-react";
import { setAuthToken } from "@/lib/api";
import type { User } from "@/types/zoom";

interface ProfilePopoverProps {
  user: User | null;
  onClose?: () => void;
}

export function ProfilePopover({ user, onClose }: ProfilePopoverProps) {
  const [helpOpen, setHelpOpen] = useState(false);
  const displayName = user?.display_name || "Shivam Thakur";
  const email = user?.email || "shivam.thakur@zoomclone.local";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div
      style={{ fontFamily: "var(--font-portal)" }}
      className="absolute right-0 top-[calc(100%+10px)] w-[272px] max-w-[calc(100vw-24px)] rounded-[14px] bg-white border border-[#E5E8EE] shadow-[0_12px_36px_rgba(0,5,61,0.14)] z-50 animate-dropdown-fade overflow-hidden text-[#232333] leading-[20px]"
    >
      {/* Header: Avatar + Name + Email */}
      <div className="flex items-center gap-3 px-4 py-3.5">
        <span className="w-10 h-10 rounded-full bg-[#007B83] text-white text-[15px] font-semibold flex items-center justify-center shrink-0">
          {initial}
        </span>
        <div className="min-w-0">
          <div className="text-[15px] font-normal text-[#222325] truncate leading-tight">
            {displayName}
          </div>
          <div className="text-[12.5px] text-[#6E7680] truncate mt-0.5 leading-tight">
            {email}
          </div>
        </div>
      </div>

      <div className="border-t border-[#ECEEF2] mx-4" />

      {/* Main Actions */}
      <div className="py-2 px-2">
        <Link
          href="/workspace"
          onClick={onClose}
          className="flex items-center gap-3 px-2.5 py-2 rounded-[8px] text-[14px] hover:bg-[#F4F6FA] transition-colors"
        >
          <UserIcon className="w-[17px] h-[17px] text-[#454C58] shrink-0" />
          <span>Profile</span>
        </Link>
        <Link
          href="/workspace"
          onClick={onClose}
          className="flex items-center gap-3 px-2.5 py-2 rounded-[8px] text-[14px] hover:bg-[#F4F6FA] transition-colors"
        >
          <Settings className="w-[17px] h-[17px] text-[#454C58] shrink-0" />
          <span>Settings</span>
        </Link>
        <Link
          href="/#cta"
          onClick={onClose}
          className="flex items-center gap-3 px-2.5 py-2 rounded-[8px] text-[14px] hover:bg-[#F4F6FA] transition-colors"
        >
          <ReceiptText className="w-[17px] h-[17px] text-[#454C58] shrink-0" />
          <span>Plans and billing</span>
        </Link>

        <div>
          <button
            type="button"
            onClick={() => setHelpOpen((v) => !v)}
            className="w-full flex items-center justify-between px-2.5 py-2 rounded-[8px] text-[14px] hover:bg-[#F4F6FA] transition-colors text-left"
          >
            <span className="flex items-center gap-3">
              <BookOpen className="w-[17px] h-[17px] text-[#454C58] shrink-0" />
              <span>Help</span>
            </span>
            <ChevronRight
              className={`w-4 h-4 text-[#5E6670] transition-transform ${
                helpOpen ? "rotate-90" : ""
              }`}
            />
          </button>
          {helpOpen && (
            <div className="pl-10 pr-2 py-1 space-y-1 text-[13px] text-[#4E5560]">
              <Link
                href="/#cta"
                onClick={onClose}
                className="block py-1 hover:text-[#0D6BDE]"
              >
                Support Center
              </Link>
              <Link
                href="/#cta"
                onClick={onClose}
                className="block py-1 hover:text-[#0D6BDE]"
              >
                Learning Center
              </Link>
              <Link
                href="/#cta"
                onClick={onClose}
                className="block py-1 hover:text-[#0D6BDE]"
              >
                Zoom Community
              </Link>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#ECEEF2] mx-4" />

      {/* Account Actions */}
      <div className="py-2 px-2">
        <Link
          href="/signin"
          onClick={onClose}
          className="block px-2.5 py-2 rounded-[8px] text-[14px] hover:bg-[#F4F6FA] transition-colors"
        >
          Add account
        </Link>
        <Link
          href="/signin"
          onClick={() => {
            setAuthToken(null);
            onClose?.();
          }}
          className="block px-2.5 py-2 rounded-[8px] text-[14px] hover:bg-[#F4F6FA] transition-colors"
        >
          Sign out
        </Link>
      </div>

      {/* Upgrade Promo Card */}
      <div className="mx-3 mt-1 mb-2 rounded-[12px] border border-[#BBD5FA] bg-gradient-to-b from-[#F8FBFF] to-white p-3.5">
        <div className="text-[14px] font-semibold text-[#222325] leading-snug">
          Get more from Zoom
        </div>
        <p className="text-[12.5px] text-[#4E5560] leading-snug mt-1">
          Upgrade to Zoom Workplace Pro for unlimited meetings and more
        </p>
        <Link
          href="/#cta"
          onClick={onClose}
          className="mt-3 inline-flex items-center justify-center h-[32px] px-4 rounded-full bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold transition-colors"
        >
          Upgrade now
        </Link>
      </div>

      {/* Bottom Download Link */}
      <div className="border-t border-[#ECEEF2]">
        <Link
          href="/#cta"
          onClick={onClose}
          className="flex items-center justify-center gap-1.5 py-3 text-[13.5px] font-medium text-[#0D6BDE] hover:bg-[#F5F9FF] transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Download the Zoom app</span>
        </Link>
      </div>
    </div>
  );
}
