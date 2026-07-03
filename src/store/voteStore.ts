import { create } from "zustand";
import { players } from "@/data/players";

interface VoteState {
  votes: Record<string, number>;
  votedFor: Set<string>;
  lastVotedPlayerId: string | null;
  showVoteModal: boolean;
  initialized: boolean;
  voting: boolean; // 投票请求进行中

  initVotes: () => Promise<void>;
  voteForPlayer: (playerId: string) => Promise<void>;
  closeModal: () => void;
  refreshVotes: () => Promise<void>;
  resetVotes: () => Promise<void>;
  exportCSV: () => Promise<void>;
}

function getSessionId(): string {
  let sid = localStorage.getItem("basketball-session-id");
  if (!sid) {
    sid = `session-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    localStorage.setItem("basketball-session-id", sid);
  }
  return sid;
}

export const useVoteStore = create<VoteState>((set, get) => ({
  votes: {},
  votedFor: new Set<string>(),
  lastVotedPlayerId: null,
  showVoteModal: false,
  initialized: false,
  voting: false,

  initVotes: async () => {
    if (get().initialized) return;
    const sessionId = getSessionId();
    try {
      const [votesRes, myVotesRes] = await Promise.all([
        fetch("/api/votes").then((r) => r.json()),
        fetch("/api/my-votes", {
          headers: { "x-session-id": sessionId },
        }).then((r) => r.json()),
      ]);
      set({
        votes: votesRes.votes || {},
        votedFor: new Set(myVotesRes.votedFor || []),
        initialized: true,
      });
    } catch {
      // 后端未启动时用空数据兜底
      const initial: Record<string, number> = {};
      players.forEach((p) => (initial[p.id] = 0));
      set({ votes: initial, votedFor: new Set(), initialized: true });
    }
  },

  refreshVotes: async () => {
    try {
      const res = await fetch("/api/votes").then((r) => r.json());
      set({ votes: res.votes || {} });
    } catch {
      /* ignore */
    }
  },

  voteForPlayer: async (playerId: string) => {
    const { votedFor, voting } = get();
    if (votedFor.has(playerId) || voting) return;

    set({ voting: true });
    const sessionId = getSessionId();
    try {
      const res = await fetch("/api/vote", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-session-id": sessionId,
        },
        body: JSON.stringify({ playerId, sessionId }),
      });

      if (res.ok) {
        const data = await res.json();
        const newVotedFor = new Set(votedFor);
        newVotedFor.add(playerId);
        set({
          votes: data.votes,
          votedFor: newVotedFor,
          lastVotedPlayerId: playerId,
          showVoteModal: true,
          voting: false,
        });
      } else {
        const data = await res.json();
        if (data.reason === "already_voted") {
          // 后端记录已投过，同步前端状态
          const newVotedFor = new Set(votedFor);
          newVotedFor.add(playerId);
          set({ votedFor: newVotedFor, voting: false });
        } else {
          set({ voting: false });
        }
      }
    } catch {
      set({ voting: false });
    }
  },

  closeModal: () => set({ showVoteModal: false, lastVotedPlayerId: null }),

  resetVotes: async () => {
    try {
      await fetch("/api/reset", { method: "POST" });
      await get().initVotes();
      // 强制重新初始化
      set({ initialized: false });
      await get().initVotes();
    } catch {
      /* ignore */
    }
  },

  exportCSV: async () => {
    // 通过浏览器直接下载
    window.open("/api/export", "_blank");
  },
}));
