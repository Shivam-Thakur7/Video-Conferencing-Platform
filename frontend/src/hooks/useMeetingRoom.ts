"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, getWsUrl } from "@/lib/api";
import type { ChatMessage, HostControls, MeetingDetail, Participant } from "@/types/zoom";

const DEFAULT_CONTROLS: HostControls = {
  waiting_room: false,
  lock_meeting: false,
  allow_unmute: true,
  allow_video: true,
  allow_chat: true,
  allow_rename: true,
};

export interface FloatingReaction {
  id: string;
  emoji: string;
  senderName: string;
  leftPercent: number;
}

interface UseMeetingRoomArgs {
  meetingNumber: string;
  displayName: string;
  isHost: boolean;
  initialMuted: boolean;
  initialVideoOn: boolean;
  skipMedia?: boolean;
  autoShareScreen?: boolean;
  enabled: boolean;
  onNotice: (text: string, type?: "success" | "error" | "info") => void;
}

const ICE_CONFIG: RTCConfiguration = {
  iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
};

export function useMeetingRoom({
  meetingNumber,
  displayName,
  isHost,
  initialMuted,
  initialVideoOn,
  skipMedia = false,
  autoShareScreen = false,
  enabled,
  onNotice,
}: UseMeetingRoomArgs) {
  const [meeting, setMeeting] = useState<MeetingDetail | null>(null);
  const [selfParticipant, setSelfParticipant] = useState<Participant | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [reactions, setReactions] = useState<FloatingReaction[]>([]);

  const [isMuted, setIsMuted] = useState(initialMuted);
  const [isVideoOn, setIsVideoOn] = useState(initialVideoOn);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [roomEndedReason, setRoomEndedReason] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStreams, setRemoteStreams] = useState<Record<string, MediaStream>>({});
  const [hostControls, setHostControls] = useState<HostControls>(DEFAULT_CONTROLS);

  const wsRef = useRef<WebSocket | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const peersRef = useRef<Record<string, RTCPeerConnection>>({});
  const selfIdRef = useRef<string | null>(null);
  const joinedOnceRef = useRef(false);

  const sendWs = useCallback((payload: Record<string, unknown>) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(payload));
    }
  }, []);

  const cleanupMediaAndPeers = useCallback(() => {
    Object.values(peersRef.current).forEach((pc) => pc.close());
    peersRef.current = {};
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
    screenStreamRef.current = null;
    setLocalStream(null);
    setRemoteStreams({});
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
  }, []);

  const acquireLocalMedia = useCallback(
    async (wantAudio: boolean, wantVideo: boolean): Promise<MediaStream | null> => {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        return null;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        stream.getAudioTracks().forEach((t) => {
          t.enabled = wantAudio;
        });
        stream.getVideoTracks().forEach((t) => {
          t.enabled = wantVideo;
        });
        return stream;
      } catch {
        try {
          const audioOnly = await navigator.mediaDevices.getUserMedia({ audio: true });
          audioOnly.getAudioTracks().forEach((t) => {
            t.enabled = wantAudio;
          });
          return audioOnly;
        } catch {
          return null;
        }
      }
    },
    []
  );

  const createPeerConnection = useCallback(
    (peerId: string): RTCPeerConnection => {
      if (peersRef.current[peerId]) {
        return peersRef.current[peerId];
      }
      const pc = new RTCPeerConnection(ICE_CONFIG);
      peersRef.current[peerId] = pc;

      const stream = screenStreamRef.current || localStreamRef.current;
      if (stream) {
        stream.getTracks().forEach((track) => pc.addTrack(track, stream));
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendWs({
            type: "rtc_ice_candidate",
            target_participant_id: peerId,
            candidate: event.candidate.toJSON(),
          });
        }
      };

      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        if (remoteStream) {
          setRemoteStreams((prev) => ({ ...prev, [peerId]: remoteStream }));
        }
      };

      pc.onconnectionstatechange = () => {
        if (["closed", "failed"].includes(pc.connectionState)) {
          setRemoteStreams((prev) => {
            const copy = { ...prev };
            delete copy[peerId];
            return copy;
          });
        }
      };

      return pc;
    },
    [sendWs]
  );

  const initiateOffer = useCallback(
    async (peerId: string) => {
      try {
        const pc = createPeerConnection(peerId);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        sendWs({
          type: "rtc_offer",
          target_participant_id: peerId,
          sdp: offer,
        });
      } catch {
        // Peer negotiation can retry when media changes
      }
    },
    [createPeerConnection, sendWs]
  );

  const spawnReaction = useCallback((emoji: string, senderName: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const leftPercent = 18 + Math.floor(Math.random() * 64);
    setReactions((prev) => [...prev, { id, emoji, senderName, leftPercent }]);
    setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== id));
    }, 2700);
  }, []);

  useEffect(() => {
    if (!enabled || !meetingNumber || !displayName || joinedOnceRef.current) return;
    joinedOnceRef.current = true;
    let cancelled = false;

    async function connectRoom() {
      setJoining(true);
      try {
        const detail = await api.getMeetingDetail(meetingNumber);
        if (cancelled) return;
        if (detail.status === "ended") {
          setRoomEndedReason("This meeting has already ended.");
          setJoining(false);
          return;
        }
        setMeeting(detail);
        setMessages(detail.messages || []);

        const stream = skipMedia
          ? null
          : await acquireLocalMedia(!initialMuted, initialVideoOn);
        if (cancelled) {
          stream?.getTracks().forEach((t) => t.stop());
          return;
        }
        localStreamRef.current = stream;
        setLocalStream(stream);

        const actualVideoOn = Boolean(
          initialVideoOn && stream && stream.getVideoTracks().length > 0
        );
        setIsVideoOn(actualVideoOn);

        const joined = await api.joinMeeting(meetingNumber, {
          display_name: displayName,
          is_muted: initialMuted,
          is_video_on: actualVideoOn,
          is_host: isHost,
        });
        if (cancelled) return;

        selfIdRef.current = joined.id;
        setSelfParticipant(joined);
        setIsMuted(joined.is_muted);
        if (joined.is_muted && stream) {
          stream.getAudioTracks().forEach((t) => {
            t.enabled = false;
          });
        }

        const ws = new WebSocket(getWsUrl(detail.meeting_number, joined.id));
        wsRef.current = ws;

        ws.onmessage = async (event) => {
          const data = JSON.parse(event.data);
          if (data.type === "room_init") {
            const active: Participant[] = data.participants || [];
            setParticipants(active);
            if (Array.isArray(data.messages)) {
              setMessages(data.messages);
            }
            if (data.host_controls) {
              setHostControls(data.host_controls);
            }
            for (const p of active) {
              if (p.id !== joined.id && p.id > joined.id) {
                await initiateOffer(p.id);
              }
            }
          } else if (data.type === "peer_joined") {
            setParticipants(data.participants || []);
            if (data.participant_id && data.participant_id > joined.id) {
              await initiateOffer(data.participant_id);
            }
          } else if (data.type === "participants_updated") {
            const active: Participant[] = data.participants || [];
            setParticipants(active);
            const me = active.find((p) => p.id === joined.id);
            if (me) {
              setSelfParticipant(me);
              setIsMuted(me.is_muted);
              setIsHandRaised(me.is_hand_raised);
            }
          } else if (data.type === "chat_message" && data.message) {
            setMessages((prev) =>
              prev.some((m) => m.id === data.message.id) ? prev : [...prev, data.message]
            );
          } else if (data.type === "reaction") {
            spawnReaction(data.emoji, data.sender_name);
          } else if (data.type === "host_controls_updated" && data.controls) {
            setHostControls(data.controls);
            if (!isHost) {
              if (!data.controls.allow_unmute) {
                localStreamRef.current?.getAudioTracks().forEach((t) => {
                  t.enabled = false;
                });
                setIsMuted(true);
              }
              if (!data.controls.allow_video) {
                localStreamRef.current?.getVideoTracks().forEach((t) => {
                  t.enabled = false;
                });
                setIsVideoOn(false);
              }
              onNotice("Host updated meeting permissions", "info");
            }
          } else if (data.type === "muted_by_host") {
            if (!isHost) {
              localStreamRef.current?.getAudioTracks().forEach((t) => {
                t.enabled = false;
              });
              setIsMuted(true);
              onNotice(`You were muted by ${data.by || "the host"}`, "info");
            }
          } else if (data.type === "removed_by_host") {
            cleanupMediaAndPeers();
            setRoomEndedReason("You have been removed from this meeting by the host.");
          } else if (data.type === "meeting_ended") {
            cleanupMediaAndPeers();
            setRoomEndedReason(`This meeting has been ended by ${data.by || "the host"}.`);
          } else if (data.type === "rtc_offer" && data.from_participant_id) {
            const pc = createPeerConnection(data.from_participant_id);
            await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            sendWs({
              type: "rtc_answer",
              target_participant_id: data.from_participant_id,
              sdp: answer,
            });
          } else if (data.type === "rtc_answer" && data.from_participant_id) {
            const pc = peersRef.current[data.from_participant_id];
            if (pc) {
              await pc.setRemoteDescription(new RTCSessionDescription(data.sdp));
            }
          } else if (data.type === "rtc_ice_candidate" && data.from_participant_id && data.candidate) {
            const pc = peersRef.current[data.from_participant_id];
            if (pc) {
              await pc.addIceCandidate(new RTCIceCandidate(data.candidate)).catch(() => {});
            }
          }
        };
      } catch (err) {
        setRoomEndedReason(
          err instanceof Error ? err.message : "Failed to join the meeting room."
        );
      } finally {
        if (!cancelled) setJoining(false);
      }
    }

    connectRoom();

    return () => {
      cancelled = true;
      const pid = selfIdRef.current;
      if (pid) {
        api.leaveMeeting(meetingNumber, pid).catch(() => {});
      }
      cleanupMediaAndPeers();
    };
  }, [
    acquireLocalMedia,
    cleanupMediaAndPeers,
    createPeerConnection,
    displayName,
    enabled,
    initialMuted,
    initialVideoOn,
    skipMedia,
    initiateOffer,
    isHost,
    meetingNumber,
    onNotice,
    sendWs,
    spawnReaction,
  ]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMuted;
    if (!nextMuted && !isHost && !hostControls.allow_unmute) {
      onNotice("Host has disabled self-unmuting", "info");
      return;
    }
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !nextMuted;
    });
    setIsMuted(nextMuted);
    sendWs({ type: "media_toggle", is_muted: nextMuted });
  }, [hostControls.allow_unmute, isHost, isMuted, onNotice, sendWs]);

  const toggleVideo = useCallback(async () => {
    const nextOn = !isVideoOn;
    if (nextOn && !isHost && !hostControls.allow_video) {
      onNotice("Host has disabled participant video", "info");
      return;
    }
    const hasLiveCam = Boolean(
      localStreamRef.current?.getVideoTracks().some((t) => t.readyState === "live")
    );
    if (nextOn && !hasLiveCam) {
      const fresh = await acquireLocalMedia(!isMuted, true);
      if (fresh) {
        localStreamRef.current?.getTracks().forEach((t) => t.stop());
        localStreamRef.current = fresh;
        setLocalStream(fresh);
        for (const [peerId, pc] of Object.entries(peersRef.current)) {
          let needsRenegotiate = false;
          for (const track of fresh.getTracks()) {
            const sender = pc.getSenders().find((s) => s.track?.kind === track.kind);
            if (sender) {
              sender.replaceTrack(track).catch(() => {});
            } else {
              pc.addTrack(track, fresh);
              needsRenegotiate = true;
            }
          }
          if (needsRenegotiate) {
            initiateOffer(peerId);
          }
        }
      } else {
        onNotice("No camera detected or permission denied", "info");
        return;
      }
    } else {
      localStreamRef.current?.getVideoTracks().forEach((t) => {
        t.enabled = nextOn;
      });
    }
    setIsVideoOn(nextOn);
    sendWs({ type: "media_toggle", is_video_on: nextOn });
  }, [acquireLocalMedia, hostControls.allow_video, initiateOffer, isHost, isMuted, isVideoOn, onNotice, sendWs]);

  const toggleHand = useCallback(() => {
    const next = !isHandRaised;
    setIsHandRaised(next);
    sendWs({ type: "media_toggle", is_hand_raised: next });
  }, [isHandRaised, sendWs]);

  const toggleScreenShare = useCallback(async () => {
    if (isScreenSharing) {
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current = null;
      const camTrack = localStreamRef.current?.getVideoTracks()[0];
      if (camTrack) {
        Object.values(peersRef.current).forEach((pc) => {
          const sender = pc.getSenders().find((s) => s.track?.kind === "video");
          if (sender) sender.replaceTrack(camTrack).catch(() => {});
        });
      }
      setLocalStream(localStreamRef.current);
      setIsScreenSharing(false);
      sendWs({ type: "media_toggle", is_screen_sharing: false });
      return;
    }

    if (!navigator.mediaDevices?.getDisplayMedia) {
      onNotice("Screen sharing is not supported in this browser.", "error");
      return;
    }

    try {
      const screen = await navigator.mediaDevices.getDisplayMedia({ video: true });
      screenStreamRef.current = screen;
      const screenTrack = screen.getVideoTracks()[0];

      Object.values(peersRef.current).forEach((pc) => {
        const sender = pc.getSenders().find((s) => s.track?.kind === "video");
        if (sender) sender.replaceTrack(screenTrack).catch(() => {});
      });

      screenTrack.onended = () => {
        screenStreamRef.current = null;
        setLocalStream(localStreamRef.current);
        setIsScreenSharing(false);
        sendWs({ type: "media_toggle", is_screen_sharing: false });
      };

      setLocalStream(screen);
      setIsScreenSharing(true);
      sendWs({ type: "media_toggle", is_screen_sharing: true });
    } catch {
      onNotice("Screen share cancelled", "info");
    }
  }, [isScreenSharing, onNotice, sendWs]);

  useEffect(() => {
    if (autoShareScreen && selfParticipant && !isScreenSharing) {
      toggleScreenShare();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoShareScreen, selfParticipant?.id]);

  const sendChatMessage = useCallback(
    (text: string) => {
      if (!text.trim()) return;
      sendWs({ type: "chat_message", message_text: text.trim() });
    },
    [sendWs]
  );

  const sendReaction = useCallback(
    (emoji: string) => {
      spawnReaction(emoji, displayName);
      sendWs({ type: "reaction", emoji, sender_name: displayName });
    },
    [displayName, sendWs, spawnReaction]
  );

  const muteAll = useCallback(async () => {
    sendWs({ type: "host_mute_all" });
    await api.muteAll(meetingNumber).catch(() => {});
    onNotice("All participants have been muted", "info");
  }, [meetingNumber, onNotice, sendWs]);

  const muteParticipant = useCallback(
    (targetId: string) => {
      sendWs({ type: "host_mute_participant", target_participant_id: targetId });
    },
    [sendWs]
  );

  const updateHostControls = useCallback(
    (patch: Partial<HostControls>) => {
      setHostControls((prev) => {
        const next = { ...prev, ...patch };
        sendWs({ type: "host_controls_update", controls: next });
        return next;
      });
    },
    [sendWs]
  );

  const removeParticipant = useCallback(
    async (targetId: string) => {
      sendWs({ type: "host_remove_participant", target_participant_id: targetId });
      await api.removeParticipant(meetingNumber, targetId).catch(() => {});
      onNotice("Participant removed from meeting", "info");
    },
    [meetingNumber, onNotice, sendWs]
  );

  const leaveMeeting = useCallback(async () => {
    const pid = selfIdRef.current;
    if (pid) {
      await api.leaveMeeting(meetingNumber, pid).catch(() => {});
    }
    cleanupMediaAndPeers();
  }, [cleanupMediaAndPeers, meetingNumber]);

  const endMeetingForAll = useCallback(async () => {
    sendWs({ type: "host_end_meeting" });
    await api.endMeeting(meetingNumber).catch(() => {});
    cleanupMediaAndPeers();
  }, [cleanupMediaAndPeers, meetingNumber, sendWs]);

  return {
    meeting,
    selfParticipant,
    participants,
    messages,
    reactions,
    localStream,
    remoteStreams,
    hostControls,
    isMuted,
    isVideoOn,
    isHandRaised,
    isScreenSharing,
    joining,
    roomEndedReason,
    toggleMute,
    toggleVideo,
    toggleHand,
    toggleScreenShare,
    sendChatMessage,
    sendReaction,
    muteAll,
    muteParticipant,
    removeParticipant,
    updateHostControls,
    leaveMeeting,
    endMeetingForAll,
  };
}
