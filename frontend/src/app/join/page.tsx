"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { JoinModal } from "@/components/dashboard/JoinModal";
import { ZoomLogo } from "@/components/ui/ZoomLogo";

export default function StandaloneJoinPage() {
  const router = useRouter();
  const [open, setOpen] = useState(true);

  return (
    <div className="min-h-screen bg-[#D3D3D3]/60 flex flex-col justify-between p-6">
      <div className="flex items-center justify-between max-w-4xl w-full mx-auto">
        <ZoomLogo tone="blue" showWorkplace />
        <button
          type="button"
          onClick={() => router.push("/workspace")}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#00053D] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Workplace
        </button>
      </div>

      <JoinModal
        open={open}
        onClose={() => {
          setOpen(false);
          router.push("/workspace");
        }}
        defaultDisplayName=""
        onJoinedRedirect={({ meetingNumber, displayName, muteAudio, videoOff }) => {
          const qs = new URLSearchParams({
            name: displayName,
            audio: muteAudio ? "off" : "on",
            video: videoOff ? "off" : "on",
          });
          router.push(`/meeting/${meetingNumber}?${qs.toString()}`);
        }}
      />

      <p className="text-center text-[13px] text-[#6E7680]">
        About Zoom • English
      </p>
    </div>
  );
}
