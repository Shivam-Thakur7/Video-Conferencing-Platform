import React from "react";

interface AvatarProps {
  name: string;
  initials?: string;
  color?: string;
  size?: "sm" | "md" | "lg" | "xl";
}

const SIZE_CLASSES = {
  sm: "w-7 h-7 text-[11px]",
  md: "w-9 h-9 text-[13px]",
  lg: "w-12 h-12 text-[16px]",
  xl: "w-20 h-20 text-[26px]",
};

const PALETTE = ["#0B5CFF", "#007B83", "#7C3AED", "#D97706", "#059669", "#DB2777"];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

export function Avatar({ name, initials, color, size = "md" }: AvatarProps) {
  const displayInitials = initials || getInitials(name);
  const bg = color || getAvatarColor(name);

  return (
    <span
      className={`inline-flex items-center justify-center rounded-full font-semibold text-white shrink-0 select-none ${SIZE_CLASSES[size]}`}
      style={{ backgroundColor: bg }}
      title={name}
    >
      {displayInitials}
    </span>
  );
}
