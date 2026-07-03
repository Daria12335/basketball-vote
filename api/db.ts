import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { players } from "../shared/players.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = path.join(dataDir, "votes.db");
const db = new Database(dbPath);

// WAL 模式提升并发读性能
db.pragma("journal_mode = WAL");

// 初始化表结构
db.exec(`
  CREATE TABLE IF NOT EXISTS votes (
    id TEXT PRIMARY KEY,
    player_id TEXT NOT NULL,
    session_id TEXT NOT NULL,
    ip TEXT,
    timestamp TEXT NOT NULL,
    UNIQUE(session_id, player_id)
  );
  CREATE INDEX IF NOT EXISTS idx_votes_player ON votes(player_id);
  CREATE INDEX IF NOT EXISTS idx_votes_session ON votes(session_id);
`);

export interface VoteRow {
  id: string;
  player_id: string;
  session_id: string;
  ip: string | null;
  timestamp: string;
}

/** 投票：同一会话对同一球员只能投一次 */
export function castVote(
  playerId: string,
  sessionId: string,
  ip: string | null
): { success: boolean; reason?: string } {
  const validPlayer = players.find((p) => p.id === playerId);
  if (!validPlayer) return { success: false, reason: "invalid_player" };

  const id = `vote-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const timestamp = new Date().toISOString();
  try {
    db.prepare(
      "INSERT INTO votes (id, player_id, session_id, ip, timestamp) VALUES (?, ?, ?, ?, ?)"
    ).run(id, playerId, sessionId, ip, timestamp);
    return { success: true };
  } catch {
    return { success: false, reason: "already_voted" };
  }
}

/** 获取所有球员的票数 */
export function getAllVotes(): Record<string, number> {
  const rows = db
    .prepare("SELECT player_id, COUNT(*) as count FROM votes GROUP BY player_id")
    .all() as { player_id: string; count: number }[];
  const result: Record<string, number> = {};
  players.forEach((p) => (result[p.id] = 0));
  rows.forEach((r) => {
    result[r.player_id] = r.count;
  });
  return result;
}

/** 获取排名 */
export function getRanking(): { playerId: string; votes: number }[] {
  const votes = getAllVotes();
  return Object.entries(votes)
    .map(([playerId, v]) => ({ playerId, votes: v }))
    .sort((a, b) => b.votes - a.votes);
}

/** 获取指定会话已投的球员ID列表 */
export function getVotedPlayers(sessionId: string): string[] {
  const rows = db
    .prepare("SELECT player_id FROM votes WHERE session_id = ?")
    .all(sessionId) as { player_id: string }[];
  return rows.map((r) => r.player_id);
}

/** 获取统计数据 */
export function getStats() {
  const totalVotes = db.prepare("SELECT COUNT(*) as count FROM votes").get() as {
    count: number;
  };
  const uniqueSessions = db
    .prepare("SELECT COUNT(DISTINCT session_id) as count FROM votes")
    .get() as { count: number };
  return {
    totalVotes: totalVotes.count,
    uniqueVoters: uniqueSessions.count,
  };
}

/** 导出全部投票记录（CSV） */
export function exportCSV(): string {
  const rows = db
    .prepare("SELECT id, player_id, session_id, ip, timestamp FROM votes ORDER BY timestamp")
    .all() as VoteRow[];

  const playerMap = new Map(players.map((p) => [p.id, p]));

  let csv = "\uFEFF球员ID,球员姓名,号码,位置,队伍,票数明细\n";
  const votes = getAllVotes();
  players.forEach((p) => {
    csv += `${p.id},${p.name},${p.number},${p.position},${p.team},${votes[p.id] || 0}\n`;
  });

  csv += "\n投票记录ID,球员ID,球员姓名,会话ID,IP,时间\n";
  rows.forEach((r) => {
    const p = playerMap.get(r.player_id);
    csv += `${r.id},${r.player_id},${p?.name || ""},${r.session_id},${r.ip || ""},${r.timestamp}\n`;
  });

  return csv;
}

/** 重置所有投票数据 */
export function resetVotes() {
  db.prepare("DELETE FROM votes").run();
}

export default db;
