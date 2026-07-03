import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import {
  castVote,
  getAllVotes,
  getRanking,
  getVotedPlayers,
  getStats,
  exportCSV,
  resetVotes,
} from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = parseInt(process.env.PORT || "3001", 10);
const isProd = process.env.NODE_ENV === "production";

app.use(cors());
app.use(express.json());

// 获取客户端真实IP（处理反向代理）
function getClientIp(req: express.Request): string | null {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") return forwarded.split(",")[0].trim();
  if (Array.isArray(forwarded) && forwarded.length > 0) return forwarded[0];
  return req.socket.remoteAddress || null;
}

// ========== API 路由 ==========

// 获取所有球员票数
app.get("/api/votes", (_req, res) => {
  res.json({ votes: getAllVotes() });
});

// 获取排名
app.get("/api/ranking", (_req, res) => {
  res.json({ ranking: getRanking() });
});

// 获取当前会话已投的球员
app.get("/api/my-votes", (req, res) => {
  const sessionId = req.headers["x-session-id"] as string;
  if (!sessionId) {
    res.json({ votedFor: [] });
    return;
  }
  res.json({ votedFor: getVotedPlayers(sessionId) });
});

// 投票
app.post("/api/vote", (req, res) => {
  const { playerId, sessionId } = req.body;
  if (!playerId || !sessionId) {
    res.status(400).json({ success: false, reason: "missing_params" });
    return;
  }
  const ip = getClientIp(req);
  const result = castVote(playerId, sessionId, ip);
  if (result.success) {
    res.json({ success: true, votes: getAllVotes() });
  } else {
    res.status(409).json({ success: false, reason: result.reason });
  }
});

// 获取统计数据
app.get("/api/stats", (_req, res) => {
  res.json({ ...getStats(), votes: getAllVotes() });
});

// 导出CSV
app.get("/api/export", (_req, res) => {
  const csv = exportCSV();
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="allstar-votes-${new Date().toISOString().slice(0, 10)}.csv"`
  );
  res.send(csv);
});

// 重置数据（管理员）
app.post("/api/reset", (_req, res) => {
  resetVotes();
  res.json({ success: true });
});

// ========== 生产环境：提供前端静态文件 ==========
if (isProd) {
  const distDir = path.join(__dirname, "..", "dist");
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));

    // SPA 路由回退：所有非 /api 的请求返回 index.html
    app.use((req, res, next) => {
      if (req.path.startsWith("/api")) return next();
      if (req.method !== "GET" && req.method !== "HEAD") return next();
      res.sendFile(path.join(distDir, "index.html"));
    });

    console.log(`前端静态文件已加载: ${distDir}`);
  } else {
    console.warn(`警告: 未找到前端构建目录 ${distDir}，请先运行 npm run build`);
  }
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`投票服务已启动: http://localhost:${PORT}`);
  console.log(`环境: ${isProd ? "生产" : "开发"}`);
});
