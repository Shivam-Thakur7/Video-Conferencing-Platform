"use client";

import React, { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Database,
  Hash,
  MessageSquare,
  MoreHorizontal,
  Plus,
  Send,
  Settings,
  X,
} from "lucide-react";

interface ChannelThread {
  id: string;
  name: string;
  kind: "channel" | "dm";
  starred?: boolean;
  messages: Array<{ id: string; sender: string; text: string; time: string }>;
}

const INITIAL_THREADS: ChannelThread[] = [
  {
    id: "ch-general",
    name: "Product & Engineering",
    kind: "channel",
    starred: true,
    messages: [
      {
        id: "m1",
        sender: "Priya Nair",
        text: "Daily sync deck is pinned before our 2 PM review.",
        time: "10:15 AM",
      },
      {
        id: "m2",
        sender: "Shivam Thakur",
        text: "Thanks! Joining via Zoom Workplace right on time.",
        time: "10:18 AM",
      },
    ],
  },
  {
    id: "dm-priya",
    name: "Priya Nair",
    kind: "dm",
    starred: true,
    messages: [
      {
        id: "m3",
        sender: "Priya Nair",
        text: "Can you share the meeting invite link once you start?",
        time: "1:40 PM",
      },
    ],
  },
  {
    id: "dm-rohan",
    name: "Rohan Kapoor",
    kind: "dm",
    messages: [
      {
        id: "m4",
        sender: "Rohan Kapoor",
        text: "WebRTC audio & camera test passed cleanly.",
        time: "Yesterday",
      },
    ],
  },
];

export function WorkplaceChatView() {
  const [filter, setFilter] = useState<"all" | "mentions" | "chats">("all");
  const [threads, setThreads] = useState<ChannelThread[]>(INITIAL_THREADS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [showStorageBanner, setShowStorageBanner] = useState(true);
  const [clearOnLogout, setClearOnLogout] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    apps: false,
    chats: true,
    starred: true,
    shared: false,
  });

  const selectedThread = threads.find((t) => t.id === selectedId) || null;
  const visibleThreads = threads.filter((t) =>
    filter === "chats" ? t.kind === "dm" : true
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !selectedId) return;
    const text = draft.trim();
    const nowTime = new Date().toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === selectedId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `${Date.now()}`,
                  sender: "Shivam Thakur",
                  text,
                  time: nowTime,
                },
              ],
            }
          : t
      )
    );
    setDraft("");
  };

  return (
    <div className="h-full flex flex-col md:flex-row min-h-0 overflow-hidden bg-white">
      {/* Left Team Chat Sidebar matching steps/139 */}
      <div className="w-full md:w-[270px] lg:w-[290px] max-h-[240px] md:max-h-none border-b md:border-b-0 md:border-r border-[#ECEEF2] flex flex-col shrink-0 bg-white">
        <div className="px-4 pt-3 pb-2 flex items-center justify-between">
          <button
            type="button"
            className="inline-flex items-center gap-1 text-[16px] font-semibold text-[#222325]"
          >
            <span>Chat</span>
            <ChevronDown className="w-4 h-4 text-[#5E6670]" />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Chat settings"
              className="w-8 h-8 rounded-full hover:bg-[#F1F4F6] text-[#5E6670] flex items-center justify-center"
            >
              <Settings className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="New chat"
              onClick={() => setSelectedId(threads[0].id)}
              className="w-8 h-8 rounded-full bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white flex items-center justify-center"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filter Pills: All | @ | Chats | ... */}
        <div className="px-4 pb-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilter("all")}
            className={`h-8 px-3 rounded-[20px] text-[12.5px] font-medium border transition-colors ${
              filter === "all"
                ? "bg-[#E7F1FD] border-[#A8CCF8] text-[#0D6BDE]"
                : "bg-white border-[#DFE3E8] text-[#454D58] hover:bg-[#F4F6FA]"
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter("mentions")}
            aria-label="Mentions"
            className={`w-8 h-8 rounded-[20px] text-[13px] font-medium border flex items-center justify-center ${
              filter === "mentions"
                ? "bg-[#E7F1FD] border-[#A8CCF8] text-[#0D6BDE]"
                : "bg-white border-[#DFE3E8] text-[#454D58] hover:bg-[#F4F6FA]"
            }`}
          >
            @
          </button>
          <button
            type="button"
            onClick={() => setFilter("chats")}
            aria-label="Direct chats"
            className={`w-8 h-8 rounded-[20px] border flex items-center justify-center ${
              filter === "chats"
                ? "bg-[#E7F1FD] border-[#A8CCF8] text-[#0D6BDE]"
                : "bg-white border-[#DFE3E8] text-[#454D58] hover:bg-[#F4F6FA]"
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="More filters"
            className="w-8 h-8 rounded-[20px] border border-[#DFE3E8] text-[#454D58] hover:bg-[#F4F6FA] flex items-center justify-center"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Collapsible Tree Sections matching steps/139 */}
        <div className="flex-1 overflow-y-auto px-2 space-y-1 text-[13px]">
          <GroupSection
            title="Apps"
            open={openGroups.apps}
            onToggle={() => setOpenGroups((g) => ({ ...g, apps: !g.apps }))}
          />
          <GroupSection
            title="Chats & Channels"
            open={openGroups.chats}
            onToggle={() => setOpenGroups((g) => ({ ...g, chats: !g.chats }))}
          >
            {visibleThreads.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedId(t.id)}
                className={`w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left transition-colors ${
                  selectedId === t.id
                    ? "bg-[#E7F1FD] text-[#0D6BDE] font-medium"
                    : "text-[#232333] hover:bg-[#F4F6FA]"
                }`}
              >
                {t.kind === "channel" ? (
                  <Hash className="w-3.5 h-3.5 shrink-0 text-[#5E6670]" />
                ) : (
                  <span className="w-5 h-5 rounded-full bg-[#007B83] text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                    {t.name.charAt(0)}
                  </span>
                )}
                <span className="truncate">{t.name}</span>
              </button>
            ))}
          </GroupSection>

          <GroupSection
            title="Starred"
            open={openGroups.starred}
            onToggle={() =>
              setOpenGroups((g) => ({ ...g, starred: !g.starred }))
            }
          >
            {threads
              .filter((t) => t.starred)
              .map((t) => (
                <button
                  key={`st-${t.id}`}
                  type="button"
                  onClick={() => setSelectedId(t.id)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-left text-[#232333] hover:bg-[#F4F6FA]"
                >
                  <Hash className="w-3.5 h-3.5 text-[#5E6670]" />
                  <span className="truncate">{t.name}</span>
                </button>
              ))}
          </GroupSection>

          <GroupSection
            title="Shared spaces"
            open={openGroups.shared}
            onToggle={() =>
              setOpenGroups((g) => ({ ...g, shared: !g.shared }))
            }
          />
        </div>
      </div>

      {/* Main Conversation Pane */}
      <div className="flex-1 flex flex-col relative min-w-0 bg-white">
        {showStorageBanner && (
          <div className="m-4 ml-auto w-full max-w-[430px] rounded-[12px] border border-[#8BB8F8] bg-[#F7FAFF] p-4 shadow-sm z-10">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <Database className="w-4 h-4 text-[#0D6BDE] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[13.5px] font-semibold text-[#222325]">
                    Local Data Storage
                  </div>
                  <p className="text-[12.5px] text-[#4E5560] mt-0.5 leading-snug">
                    Data will be stored locally to improve app performance and enable offline functionality.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowStorageBanner(false)}
                aria-label="Close storage prompt"
                className="text-[#5E6670] hover:text-[#222325]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-[12px] text-[#454D58] cursor-pointer">
                <input
                  type="checkbox"
                  checked={clearOnLogout}
                  onChange={(e) => setClearOnLogout(e.target.checked)}
                  className="accent-[#0D6BDE] rounded"
                />
                <span>Clear data on logout</span>
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowStorageBanner(false)}
                  className="h-8 px-3 rounded-[8px] border border-[#DFE3E8] bg-white hover:bg-[#F4F6FA] text-[12.5px] font-medium"
                >
                  Disable
                </button>
                <button
                  type="button"
                  onClick={() => setShowStorageBanner(false)}
                  className="h-8 px-3.5 rounded-[8px] bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[12.5px] font-semibold"
                >
                  Enable
                </button>
              </div>
            </div>
          </div>
        )}

        {!selectedThread ? (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-24 h-24 rounded-full bg-[#68A8FF]/20 flex items-center justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-[#6BA9FF] text-white flex items-center justify-center shadow-md">
                <MoreHorizontal className="w-8 h-8" />
              </div>
            </div>
            <p className="text-[14px] text-[#454D58] max-w-[260px]">
              Start chatting by clicking or creating a chat in the left sidebar.
            </p>
          </div>
        ) : (
          <>
            <div className="px-6 py-3 border-b border-[#ECEEF2] flex items-center justify-between">
              <div className="text-[15px] font-semibold text-[#222325]">
                {selectedThread.name}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {selectedThread.messages.map((m) => (
                <div key={m.id} className="space-y-1">
                  <div className="flex items-center gap-2 text-[12px]">
                    <span className="font-semibold text-[#222325]">{m.sender}</span>
                    <span className="text-[#8E95A0]">{m.time}</span>
                  </div>
                  <p className="text-[13.5px] text-[#353C45] bg-[#F5F7FA] inline-block px-3.5 py-2 rounded-xl">
                    {m.text}
                  </p>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSend}
              className="p-4 border-t border-[#ECEEF2] flex items-center gap-2"
            >
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${selectedThread.name}...`}
                className="flex-1 h-10 px-3.5 rounded-xl border border-[#C1C6CE] text-[13.5px] focus:outline-none focus:border-[#0D6BDE]"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="h-10 px-4 rounded-xl bg-[#0D6BDE] hover:bg-[#0B5CFF] disabled:opacity-40 text-white flex items-center gap-1.5 text-[13px] font-semibold"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

function GroupSection({
  title,
  open,
  onToggle,
  children,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
}) {
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[#454D58] hover:bg-[#F4F6FA] font-normal"
      >
        <ChevronRight
          className={`w-3.5 h-3.5 text-[#7B818C] transition-transform ${
            open ? "rotate-90" : ""
          }`}
        />
        <span>{title}</span>
      </button>
      {open && children && <div className="pl-3 space-y-0.5">{children}</div>}
    </div>
  );
}
