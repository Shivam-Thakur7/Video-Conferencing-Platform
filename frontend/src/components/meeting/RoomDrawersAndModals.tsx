"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ChevronRight,
  Crown,
  Hand,
  MessageSquare,
  Mic,
  MicOff,
  Paperclip,
  Search,
  Send,
  Smile,
  UserMinus,
  UserPlus,
  Video,
  VideoOff,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Modal } from "@/components/ui/Modal";
import type { ChatMessage, HostControls, Participant } from "@/types/zoom";

export function HostToolsDrawer({
  controls,
  onUpdateControls,
  onClose,
  onMuteAll,
}: {
  controls: HostControls;
  onUpdateControls: (patch: Partial<HostControls>) => void;
  onClose: () => void;
  onMuteAll: () => void;
}) {
  const toggleAllOff = () => {
    onUpdateControls({
      allow_unmute: false,
      allow_video: false,
      allow_chat: false,
      allow_rename: false,
    });
  };

  return (
    <aside className="w-full sm:w-[320px] bg-[#1E1F22] border-l border-white/10 text-white flex flex-col shrink-0 z-20">
      <div className="h-11 px-4 border-b border-white/10 flex items-center justify-between">
        <span className="text-[14px] font-semibold">Host tools</span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
          aria-label="Close Host tools"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5 text-[13px]">
        <div className="space-y-3">
          <div className="text-[12px] font-medium text-zinc-400">Meeting controls</div>
          <ToggleRow
            label="Waiting room"
            checked={controls.waiting_room}
            onChange={() =>
              onUpdateControls({ waiting_room: !controls.waiting_room })
            }
          />
          <ToggleRow
            label="Lock meeting"
            checked={controls.lock_meeting}
            onChange={() =>
              onUpdateControls({ lock_meeting: !controls.lock_meeting })
            }
          />
          <div className="flex items-center justify-between py-1 text-zinc-300">
            <span>Advanced</span>
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          </div>
        </div>

        <div className="pt-3 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[12px] font-medium text-zinc-400">
              Participant permissions
            </span>
            <button
              type="button"
              onClick={toggleAllOff}
              className="px-2.5 py-1 rounded-md border border-white/15 bg-[#2A2B2F] hover:bg-[#34363C] text-[11px] font-medium"
            >
              Turn all off
            </button>
          </div>
          <ToggleRow
            label="Unmute self"
            checked={controls.allow_unmute}
            onChange={() =>
              onUpdateControls({ allow_unmute: !controls.allow_unmute })
            }
          />
          <ToggleRow
            label="Start video"
            checked={controls.allow_video}
            onChange={() =>
              onUpdateControls({ allow_video: !controls.allow_video })
            }
          />
          <ToggleRow
            label="Chat"
            checked={controls.allow_chat}
            onChange={() =>
              onUpdateControls({ allow_chat: !controls.allow_chat })
            }
          />
          <ToggleRow
            label="Rename self"
            checked={controls.allow_rename}
            onChange={() =>
              onUpdateControls({ allow_rename: !controls.allow_rename })
            }
          />
        </div>
      </div>

      <div className="p-3.5 border-t border-white/10">
        <button
          type="button"
          onClick={onMuteAll}
          className="w-full h-9 rounded-lg bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold"
        >
          Mute All Participants
        </button>
      </div>
    </aside>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <div className="flex items-center justify-between py-0.5">
      <span className="text-zinc-200">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onChange}
        className={`w-9 h-5 rounded-full transition-colors relative ${
          checked ? "bg-[#0D6BDE]" : "bg-zinc-600"
        }`}
      >
        <span
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}

export function ParticipantsDrawer({
  participants,
  selfId,
  isHost,
  onClose,
  onMuteParticipant,
  onRemoveParticipant,
  onMuteAll,
  onCopyInvite,
}: {
  participants: Participant[];
  selfId?: string;
  isHost: boolean;
  onClose: () => void;
  onMuteParticipant: (id: string) => void;
  onRemoveParticipant: (id: string) => void;
  onMuteAll: () => void;
  onCopyInvite: () => void;
}) {
  const [search, setSearch] = useState("");
  const filtered = participants.filter((p) =>
    p.display_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <aside className="w-full sm:w-[320px] bg-[#1E1F22] border-l border-white/10 text-white flex flex-col shrink-0 z-20">
      <div className="h-11 px-4 border-b border-white/10 flex items-center justify-between">
        <span className="text-[14px] font-semibold">
          Participants ({participants.length})
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
          aria-label="Close participants panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3 border-b border-white/10">
        <div className="flex items-center bg-[#141517] border border-white/10 rounded-lg px-3 h-8">
          <Search className="w-3.5 h-3.5 text-zinc-400 mr-2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find a participant"
            className="bg-transparent text-[12px] text-white placeholder:text-zinc-500 focus:outline-none w-full"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filtered.map((p) => {
          const isMe = p.id === selfId;
          return (
            <div
              key={p.id}
              className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg hover:bg-white/5"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Avatar name={p.display_name} size="sm" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[13px] font-medium truncate">
                    <span className="truncate">{p.display_name}</span>
                    {isMe && <span className="text-[11px] text-zinc-400">(Me)</span>}
                    {p.role === "host" && (
                      <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        <Crown className="w-2.5 h-2.5" />
                        Host
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {p.is_hand_raised && (
                  <Hand className="w-3.5 h-3.5 text-amber-400" aria-label="Hand raised" />
                )}
                {isHost && p.role !== "host" && (
                  <>
                    <button
                      type="button"
                      onClick={() => onMuteParticipant(p.id)}
                      disabled={p.is_muted}
                      title={p.is_muted ? "Already muted" : "Mute participant"}
                      className="px-2 py-1 rounded bg-white/10 hover:bg-white/20 disabled:opacity-40 text-[11px] font-medium"
                    >
                      Mute
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveParticipant(p.id)}
                      title="Remove participant"
                      className="p-1.5 rounded text-red-400 hover:bg-red-500/20"
                      aria-label={`Remove ${p.display_name}`}
                    >
                      <UserMinus className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                {p.is_muted ? (
                  <MicOff className="w-4 h-4 text-[#EF4444]" />
                ) : (
                  <Mic className="w-4 h-4 text-emerald-400" />
                )}
                {p.is_video_on ? (
                  <Video className="w-4 h-4 text-zinc-300" />
                ) : (
                  <VideoOff className="w-4 h-4 text-zinc-500" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="p-3 border-t border-white/10 flex items-center gap-2">
        <button
          type="button"
          onClick={onCopyInvite}
          className="flex-1 h-8 rounded-lg bg-[#2A2B2F] hover:bg-[#34363C] text-[12px] font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <UserPlus className="w-3.5 h-3.5" />
          Invite
        </button>
        {isHost && (
          <button
            type="button"
            onClick={onMuteAll}
            className="flex-1 h-8 rounded-lg bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[12px] font-semibold"
          >
            Mute All
          </button>
        )}
      </div>
    </aside>
  );
}

export function ChatDrawer({
  meetingTitle,
  messages,
  chatAllowed = true,
  onSend,
  onClose,
}: {
  meetingTitle: string;
  messages: ChatMessage[];
  chatAllowed?: boolean;
  onSend: (text: string) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState("");
  const [showTip, setShowTip] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSend(draft);
    setDraft("");
  };

  return (
    <aside className="w-full sm:w-[340px] bg-[#1E1F22] border-l border-white/10 text-white flex flex-col shrink-0 z-20">
      {/* Header matching Image 7 */}
      <div className="h-11 px-4 border-b border-white/10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare className="w-4 h-4 text-zinc-400 shrink-0" />
          <span className="text-[13px] font-semibold truncate">{meetingTitle}</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
          aria-label="Close chat panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Continue the Conversation card (matches Image 7) */}
      {showTip && (
        <div className="m-3 rounded-xl bg-[#27292E] border border-white/10 p-3.5 space-y-2">
          <div className="text-[12px] font-semibold text-white">
            Continue the Conversation
          </div>
          <p className="text-[11px] text-zinc-400 leading-4">
            There&apos;s now a meeting group chat named after this meeting in Team Chat.
          </p>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowTip(false)}
              className="px-2.5 py-1 rounded-md bg-[#0D6BDE] text-white text-[11px] font-semibold"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-3.5 py-2 space-y-3">
        {messages.map((msg) => (
          <div key={msg.id} className="space-y-1">
            <div className="flex items-baseline justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[#4EA1FF]">{msg.sender_name}</span>
              <span className="text-zinc-500">
                {new Date(msg.created_at).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>
            <div className="rounded-lg bg-[#292B30] px-3 py-2 text-[13px] text-zinc-100 break-words">
              {msg.message_text}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Composer matching Image 7 */}
      <form onSubmit={handleSubmit} className="p-3 border-t border-white/10 space-y-2">
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span>Who can see your messages?</span>
        </div>
        <div className="flex items-center gap-1.5 text-[11px]">
          <span className="text-zinc-400">to:</span>
          <span className="px-2.5 py-0.5 rounded-md bg-[#0D6BDE] text-white font-medium">
            Meeting Group Chat
          </span>
        </div>
        <input
          type="text"
          value={draft}
          disabled={!chatAllowed}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            chatAllowed
              ? "Type message here..."
              : "Host has disabled participant chat"
          }
          className="w-full h-9 px-2.5 rounded-lg bg-[#141517] border border-white/10 text-[13px] text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#0D6BDE] disabled:opacity-50"
        />
        <div className="flex items-center justify-between text-zinc-400 pt-0.5">
          <div className="flex items-center gap-2.5">
            <Paperclip className="w-4 h-4" />
            <Smile className="w-4 h-4" />
          </div>
          <button
            type="submit"
            disabled={!chatAllowed || !draft.trim()}
            className="w-7 h-7 rounded-md bg-[#0D6BDE] hover:bg-[#0B5CFF] disabled:opacity-40 text-white flex items-center justify-center"
            aria-label="Send message"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </aside>
  );
}

export function LeaveEndModal({
  open,
  isHost,
  onClose,
  onLeave,
  onEndAll,
}: {
  open: boolean;
  isHost: boolean;
  onClose: () => void;
  onLeave: () => void;
  onEndAll: () => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isHost ? "End or Leave Meeting?" : "Leave Meeting?"}
      subtitle={
        isHost
          ? "To keep this meeting running for others, assign another host or simply leave."
          : "You can rejoin anytime while the meeting is still active."
      }
      dark
      maxWidthClass="max-w-[400px]"
    >
      <div className="space-y-2.5">
        {isHost && (
          <button
            type="button"
            onClick={onEndAll}
            className="w-full h-10 rounded-xl bg-[#E02828] hover:bg-[#C81E1E] text-white text-[14px] font-semibold transition-colors"
          >
            End Meeting for All
          </button>
        )}
        <button
          type="button"
          onClick={onLeave}
          className="w-full h-10 rounded-xl bg-white/10 hover:bg-white/15 text-white text-[14px] font-medium transition-colors"
        >
          Leave Meeting
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full h-9 rounded-xl text-zinc-400 hover:text-white text-[13px]"
        >
          Cancel
        </button>
      </div>
    </Modal>
  );
}
