"use client";

import React, { useState } from "react";
import { BookUser, Mail, Plus, Search, Video } from "lucide-react";

interface ContactItem {
  id: string;
  name: string;
  email: string;
  role: string;
  status: "Available" | "In a meeting";
}

const DEFAULT_CONTACTS: ContactItem[] = [
  {
    id: "c1",
    name: "Priya Nair",
    email: "priya.nair@zoomworkplace.dev",
    role: "Product Lead",
    status: "Available",
  },
  {
    id: "c2",
    name: "Rohan Kapoor",
    email: "rohan.kapoor@zoomworkplace.dev",
    role: "Frontend Architect",
    status: "Available",
  },
  {
    id: "c3",
    name: "Ananya Verma",
    email: "ananya.verma@zoomworkplace.dev",
    role: "Design Systems",
    status: "In a meeting",
  },
];

export function WorkplaceContactsView({
  onStartDirectMeet,
  onOpenChat,
}: {
  onStartDirectMeet: () => void;
  onOpenChat: () => void;
}) {
  const [contacts, setContacts] = useState<ContactItem[]>(DEFAULT_CONTACTS);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.email.toLowerCase().includes(query.toLowerCase())
  );
  const selected = contacts.find((c) => c.id === selectedId) || null;

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const item: ContactItem = {
      id: `c-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim(),
      role: "External Contact",
      status: "Available",
    };
    setContacts((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setNewName("");
    setNewEmail("");
    setAdding(false);
  };

  return (
    <div className="h-full flex flex-col md:flex-row min-h-0 overflow-hidden bg-white">
      {/* Left Panel matching steps/153 */}
      <div className="w-full md:w-[270px] lg:w-[290px] max-h-[240px] md:max-h-none border-b md:border-b-0 md:border-r border-[#ECEEF2] flex flex-col shrink-0">
        <div className="p-3 flex items-center gap-2 border-b border-[#F2F4F8]">
          <div className="flex-1 flex items-center gap-2 h-8 px-2.5 rounded-[8px] border border-[#DFE3E8] bg-white">
            <Search className="w-3.5 h-3.5 text-[#7B818C]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              className="w-full text-[13px] focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            aria-label="Add a contact"
            title="Add a contact"
            className="w-8 h-8 rounded-full bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white flex items-center justify-center shrink-0"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {adding && (
          <form
            onSubmit={handleAddContact}
            className="p-3 border-b border-[#ECEEF2] bg-[#F8FAFC] space-y-2"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Contact Name"
              className="w-full h-8 px-2.5 rounded-lg border border-[#C1C6CE] bg-white text-[12.5px]"
              required
            />
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Email address"
              className="w-full h-8 px-2.5 rounded-lg border border-[#C1C6CE] bg-white text-[12.5px]"
              required
            />
            <button
              type="submit"
              className="w-full h-8 rounded-lg bg-[#0D6BDE] text-white text-[12px] font-semibold"
            >
              Add Contact
            </button>
          </form>
        )}

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filtered.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                selectedId === c.id
                  ? "bg-[#E7F1FD] text-[#0D6BDE]"
                  : "hover:bg-[#F4F6FA] text-[#222325]"
              }`}
            >
              <span className="w-8 h-8 rounded-lg bg-[#007B83] text-white text-[12px] font-semibold flex items-center justify-center shrink-0">
                {c.name.charAt(0)}
              </span>
              <div className="min-w-0">
                <div className="text-[13.5px] font-medium truncate">{c.name}</div>
                <div className="text-[11px] text-[#6E7680] truncate">{c.role}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Detail View matching steps/153 */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        {!selected ? (
          <div className="text-center space-y-3">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-[#F4F6FA] border border-[#E5E8EE] flex items-center justify-center text-[#8E95A0]">
              <BookUser className="w-10 h-10" />
            </div>
            <p className="text-[13.5px] text-[#5E6670]">
              View Contact info by clicking a contact in the left panel
            </p>
          </div>
        ) : (
          <div className="max-w-sm w-full rounded-2xl border border-[#ECEEF2] bg-white p-6 text-center space-y-4 shadow-sm">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#007B83] text-white text-[24px] font-semibold flex items-center justify-center">
              {selected.name.charAt(0)}
            </div>
            <div>
              <h2 className="text-[18px] font-bold text-[#222325]">
                {selected.name}
              </h2>
              <p className="text-[13px] text-[#5E6670]">{selected.role}</p>
              <p className="text-[12px] text-[#6E7680] inline-flex items-center gap-1 mt-1">
                <Mail className="w-3.5 h-3.5" />
                {selected.email}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onStartDirectMeet}
                className="h-9 px-4 rounded-lg bg-[#0D6BDE] hover:bg-[#0B5CFF] text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
              >
                <Video className="w-4 h-4" />
                Meet
              </button>
              <button
                type="button"
                onClick={onOpenChat}
                className="h-9 px-4 rounded-lg border border-[#DFE3E8] hover:bg-[#F4F6FA] text-[13px] font-medium"
              >
                Chat
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
