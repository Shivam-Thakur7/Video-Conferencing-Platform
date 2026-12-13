"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MessageCircle, Send, Sparkles, X } from "lucide-react";

interface ChatTurn {
  id: string;
  sender: "bot" | "user";
  text: string;
  action?: { label: string; href: string };
}

const INITIAL_MESSAGES: ChatTurn[] = [
  {
    id: "welcome",
    sender: "bot",
    text: "Hi! I'm Zoom Virtual Agent. How can I help you get started today?",
  },
];

const QUICK_REPLIES = [
  { label: "Schedule a meeting", reply: "You can schedule a one-time or recurring meeting anytime with your Personal Meeting ID or auto-generated ID.", href: "/meeting/schedule", actionLabel: "Open Scheduler" },
  { label: "Join by ID or link", reply: "Enter your 10–11 digit Meeting ID or paste your full Zoom invite link to jump straight into the pre-join lobby.", href: "/join", actionLabel: "Join a Meeting" },
  { label: "Sign in / Account", reply: "Use your own Zoom Workplace account or continue seamlessly as the default user (Shivam Thakur).", href: "/signin", actionLabel: "Open Sign In" },
  { label: "Open Workplace", reply: "Manage Live, Upcoming, and Recent meetings, chats, and recordings inside Zoom Workplace.", href: "/workspace", actionLabel: "Go to Workplace" },
];

export function ZoomVirtualAgent() {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [turns, setTurns] = useState<ChatTurn[]>(INITIAL_MESSAGES);

  const pushReply = (question: string, reply: string, action?: { label: string; href: string }) => {
    const now = Date.now();
    setTurns((prev) => [
      ...prev,
      { id: `u-${now}`, sender: "user", text: question },
      { id: `b-${now + 1}`, sender: "bot", text: reply, action },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = draft.trim();
    if (!q) return;
    setDraft("");
    const low = q.toLowerCase();
    if (low.includes("schedule") || low.includes("plan") || low.includes("calendar")) {
      pushReply(q, "You can schedule and manage upcoming meetings directly in the Scheduler.", {
        label: "Schedule a Meeting",
        href: "/meeting/schedule",
      });
    } else if (low.includes("join") || low.includes("id") || low.includes("link")) {
      pushReply(q, "Paste your invite URL or Meeting ID on the Join page to validate and enter.", {
        label: "Join Meeting",
        href: "/join",
      });
    } else if (low.includes("sign") || low.includes("login") || low.includes("account")) {
      pushReply(q, "Sign up or switch accounts anytime on the Sign In portal.", {
        label: "Open Sign In",
        href: "/signin",
      });
    } else {
      pushReply(q, "I can route you straight to Zoom Workplace, Scheduling, or Joining a live room.", {
        label: "Open Workplace",
        href: "/workspace",
      });
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {open && (
        <div
          style={{ fontFamily: "var(--font-portal)" }}
          className="mb-3 w-[340px] max-w-[calc(100vw-32px)] rounded-[16px] bg-white border border-[#E2E6EC] shadow-[0_24px_60px_rgba(0,5,61,0.22)] overflow-hidden animate-dropdown-fade"
        >
          <div className="bg-gradient-to-r from-[#00053D] to-[#0B5CFF] text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-white/15 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
              <div>
                <div className="text-[13.5px] font-semibold leading-tight">
                  Zoom Virtual Agent
                </div>
                <div className="text-[11px] text-white/80">AI Support Assistant</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close Virtual Agent"
              className="p-1 rounded-lg hover:bg-white/15 text-white/90"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3.5 space-y-2.5 max-h-[260px] overflow-y-auto bg-[#F8FAFC] text-[13px]">
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`flex flex-col ${
                  turn.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`px-3 py-2 rounded-2xl max-w-[85%] leading-snug ${
                    turn.sender === "user"
                      ? "bg-[#0B5CFF] text-white rounded-br-sm"
                      : "bg-white border border-[#E2E6EC] text-[#232333] rounded-bl-sm"
                  }`}
                >
                  {turn.text}
                </div>
                {turn.action && (
                  <Link
                    href={turn.action.href}
                    onClick={() => setOpen(false)}
                    className="mt-1.5 inline-flex items-center px-3 py-1 rounded-full bg-[#E6F0FF] hover:bg-[#D5E6FF] text-[#0B5CFF] text-[12px] font-semibold transition-colors"
                  >
                    {turn.action.label}
                  </Link>
                )}
              </div>
            ))}

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr.label}
                  type="button"
                  onClick={() =>
                    pushReply(qr.label, qr.reply, {
                      label: qr.actionLabel,
                      href: qr.href,
                    })
                  }
                  className="px-2.5 py-1 rounded-full bg-white border border-[#D4DAE3] hover:border-[#0B5CFF] hover:text-[#0B5CFF] text-[11.5px] font-medium text-[#232333] transition-colors"
                >
                  {qr.label}
                </button>
              ))}
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-white border-t border-[#ECEEF2] flex items-center gap-2"
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask Zoom Virtual Agent..."
              className="flex-1 h-9 px-3 rounded-lg bg-[#F4F6FA] text-[13px] text-[#232333] focus:outline-none focus:ring-2 focus:ring-[#0B5CFF]/30"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="w-9 h-9 rounded-lg bg-[#0B5CFF] hover:bg-[#0047D6] text-white flex items-center justify-center shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open Zoom Virtual Agent"
        className="w-[52px] h-[52px] rounded-full bg-[#246BFD] hover:bg-[#0B5CFF] text-white shadow-[0_8px_24px_rgba(11,92,255,0.42)] flex items-center justify-center transition-transform hover:scale-105"
      >
        {open ? (
          <X className="w-5 h-5" />
        ) : (
          <MessageCircle className="w-6 h-6 fill-white text-[#246BFD]" />
        )}
      </button>
    </div>
  );
}
