"use client";

import React from "react";
import { Calendar, MonitorUp, PlusSquare, Video, ChevronDown } from "lucide-react";
import { WORKPLACE_ACTION_TILES, type TileActionId } from "@/config/zoomData";

interface ActionTileGridProps {
  onAction: (id: TileActionId) => void;
  onUsePmi: () => void;
  loadingAction?: TileActionId | null;
}

const TILE_ICONS: Record<TileActionId, React.ReactNode> = {
  new: <Video className="w-7 h-7 text-white fill-white/15" />,
  join: <PlusSquare className="w-7 h-7 text-white" />,
  schedule: <Calendar className="w-7 h-7 text-white" />,
  share: <MonitorUp className="w-7 h-7 text-white" />,
};

export function ActionTileGrid({
  onAction,
  onUsePmi,
  loadingAction,
}: ActionTileGridProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
      {WORKPLACE_ACTION_TILES.map((tile) => {
        const isOrange = tile.variant === "orange";
        const isLoading = loadingAction === tile.id;
        return (
          <div key={tile.id} className="group flex flex-col items-center text-center">
            <button
              type="button"
              disabled={Boolean(loadingAction)}
              onClick={() => onAction(tile.id)}
              className={`relative w-[76px] h-[76px] sm:w-[84px] sm:h-[84px] rounded-[22px] flex items-center justify-center shadow-lg transition-all duration-150 group-hover:-translate-y-0.5 group-active:scale-95 disabled:opacity-60 ${
                isOrange
                  ? "bg-[#FF742E] hover:bg-[#F25F16] shadow-[0_12px_28px_rgba(255,116,46,0.35)]"
                  : "bg-[#0B5CFF] hover:bg-[#0047D6] shadow-[0_12px_28px_rgba(11,92,255,0.32)]"
              }`}
            >
              {isLoading ? (
                <span className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                TILE_ICONS[tile.id]
              )}
            </button>
            <div className="mt-2.5 flex items-center gap-1">
              <button
                type="button"
                onClick={() => onAction(tile.id)}
                className="text-[13px] font-semibold text-white hover:text-[#E6F0FF] transition-colors"
              >
                {tile.label}
              </button>
              {tile.id === "new" && (
                <button
                  type="button"
                  onClick={onUsePmi}
                  title="Start with Personal Meeting ID (PMI)"
                  className="p-0.5 rounded hover:bg-white/15 text-white/80 hover:text-white transition-colors"
                  aria-label="Use Personal Meeting ID"
                >
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <span className="text-[11px] text-white/65 leading-4">{tile.sublabel}</span>
          </div>
        );
      })}
    </div>
  );
}
