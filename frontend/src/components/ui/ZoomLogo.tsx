import React from "react";

interface ZoomLogoProps {
  tone?: "light" | "blue";
  showWorkplace?: boolean;
}

export function ZoomLogo({ tone = "light", showWorkplace = false }: ZoomLogoProps) {
  const fill = tone === "light" ? "#FFFFFF" : "#0B5CFF";
  return (
    <span className="inline-flex items-center gap-2 select-none">
      <svg
        width="112"
        height="23"
        viewBox="0 4.5 100.5 20.5"
        fill="none"
        aria-label="Zoom"
        className="shrink-0"
      >
        {/* z */}
        <path
          d="M2.5 5.2H18.4C20.2 5.2 21.1 7.3 19.8 8.6L8.4 19.8H19.4C20.6 19.8 21.5 20.7 21.5 21.9C21.5 23.1 20.6 24 19.4 24H3.2C1.4 24 0.5 21.9 1.8 20.6L13.2 9.4H2.5C1.3 9.4 0.4 8.5 0.4 7.3C0.4 6.1 1.3 5.2 2.5 5.2Z"
          fill={fill}
        />
        {/* o */}
        <path
          d="M33.2 4.8C38.9 4.8 43.3 9.0 43.3 14.5C43.3 20.0 38.9 24.3 33.2 24.3C27.5 24.3 23.1 20.0 23.1 14.5C23.1 9.0 27.5 4.8 33.2 4.8ZM33.2 9.1C30.0 9.1 27.6 11.4 27.6 14.5C27.6 17.6 30.0 20.0 33.2 20.0C36.4 20.0 38.8 17.6 38.8 14.5C38.8 11.4 36.4 9.1 33.2 9.1Z"
          fill={fill}
        />
        {/* o */}
        <path
          d="M55.5 4.8C61.2 4.8 65.6 9.0 65.6 14.5C65.6 20.0 61.2 24.3 55.5 24.3C49.8 24.3 45.4 20.0 45.4 14.5C45.4 9.0 49.8 4.8 55.5 4.8ZM55.5 9.1C52.3 9.1 49.9 11.4 49.9 14.5C49.9 17.6 52.3 20.0 55.5 20.0C58.7 20.0 61.1 17.6 61.1 14.5C61.1 11.4 58.7 9.1 55.5 9.1Z"
          fill={fill}
        />
        {/* m */}
        <path
          d="M70.6 5.2C71.9 5.2 72.9 6.0 73.2 7.1C74.5 5.6 76.4 4.8 78.6 4.8C81.2 4.8 83.4 5.9 84.7 7.9C86.2 5.9 88.6 4.8 91.4 4.8C96.1 4.8 99.6 8.3 99.6 13.3V21.8C99.6 23.0 98.7 24.0 97.4 24.0C96.2 24.0 95.2 23.0 95.2 21.8V13.4C95.2 10.6 93.4 8.9 90.8 8.9C88.3 8.9 86.3 10.7 86.3 13.4V21.8C86.3 23.0 85.4 24.0 84.1 24.0C82.9 24.0 81.9 23.0 81.9 21.8V13.4C81.9 10.6 80.1 8.9 77.5 8.9C75.0 8.9 73.0 10.7 73.0 13.4V21.8C73.0 23.0 72.1 24.0 70.8 24.0C69.6 24.0 68.6 23.0 68.6 21.8V7.4C68.6 6.2 69.5 5.2 70.6 5.2Z"
          fill={fill}
        />
      </svg>
      {showWorkplace && (
        <span
          className={`text-[13px] font-semibold tracking-[-0.02em] px-2 py-0.5 rounded-md ${
            tone === "light"
              ? "bg-white/15 text-white/95 border border-white/15"
              : "bg-[#E6F0FF] text-[#00053D]"
          }`}
        >
          Workplace
        </span>
      )}
    </span>
  );
}
