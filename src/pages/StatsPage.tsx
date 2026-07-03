import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Download, Users, Vote, Trophy, RotateCcw } from "lucide-react";
import { players } from "@/data/players";
import { useVoteStore } from "@/store/voteStore";

export default function StatsPage() {
  const { initVotes, initialized, votes, exportCSV, resetVotes, refreshVotes } = useVoteStore();
  const [uniqueVoters, setUniqueVoters] = useState(0);

  useEffect(() => {
    initVotes();
  }, [initVotes]);

  // 获取统计数据（参与人数）
  useEffect(() => {
    if (!initialized) return;
    fetch("/api/stats")
      .then((r) => r.json())
      .then((data) => setUniqueVoters(data.uniqueVoters || 0))
      .catch(() => {});
    // 每15秒刷新
    const timer = setInterval(() => {
      refreshVotes();
      fetch("/api/stats")
        .then((r) => r.json())
        .then((data) => setUniqueVoters(data.uniqueVoters || 0))
        .catch(() => {});
    }, 15000);
    return () => clearInterval(timer);
  }, [initialized, refreshVotes]);

  if (!initialized) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
        <div className="text-orange-400 text-xl animate-pulse" style={{ fontFamily: "'Oswald', sans-serif" }}>
          LOADING...
        </div>
      </div>
    );
  }

  const totalVotes = Object.values(votes).reduce((sum, v) => sum + v, 0);
  const ranking = Object.entries(votes)
    .map(([playerId, v]) => {
      const player = players.find((p) => p.id === playerId);
      return { playerId, votes: v, player };
    })
    .filter((r) => r.player)
    .sort((a, b) => b.votes - a.votes);

  const maxVotes = ranking.length > 0 ? ranking[0].votes : 1;

  const handleExport = () => {
    exportCSV();
  };

  const handleReset = async () => {
    if (window.confirm("确定要重置所有投票数据吗？此操作不可恢复！")) {
      await resetVotes();
      setUniqueVoters(0);
    }
  };

  const positionLabels: Record<string, string> = {
    PG: "控球后卫",
    SG: "得分后卫",
    SF: "小前锋",
    PF: "大前锋",
    C: "中锋",
  };

  const teamColors: Record<string, string> = {
    "猛虎队": "from-orange-500/20 to-orange-600/5 border-orange-500/20",
    "飞龙队": "from-blue-500/20 to-blue-600/5 border-blue-500/20",
    "雷霆队": "from-red-500/20 to-red-600/5 border-red-500/20",
    "烈焰队": "from-green-500/20 to-green-600/5 border-green-500/20",
  };

  const medalColors = ["text-yellow-400", "text-slate-300", "text-amber-600"];

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* 顶部导航 */}
      <nav className="sticky top-0 z-40 bg-[#0a0e17]/80 backdrop-blur-md border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-slate-400 hover:text-orange-400 transition-colors text-sm font-semibold"
          >
            <ArrowLeft className="w-4 h-4" />
            返回投票
          </Link>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏀</span>
            <span className="text-white font-black text-xl tracking-tight" style={{ fontFamily: "'Oswald', sans-serif" }}>
              STATS
            </span>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 space-y-8">
        {/* 数据概览 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <Vote className="w-5 h-5 text-orange-400" />
              </div>
              <span className="text-slate-400 text-sm">总投票数</span>
            </div>
            <div className="text-4xl font-black text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
              {totalVotes}
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Users className="w-5 h-5 text-blue-400" />
              </div>
              <span className="text-slate-400 text-sm">参与用户</span>
            </div>
            <div className="text-4xl font-black text-white" style={{ fontFamily: "'Oswald', sans-serif" }}>
              {uniqueVoters}
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border border-yellow-500/20 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
                <Trophy className="w-5 h-5 text-yellow-400" />
              </div>
              <span className="text-slate-400 text-sm">领先球员</span>
            </div>
            <div className="text-2xl font-black text-white truncate" style={{ fontFamily: "'Oswald', sans-serif" }}>
              {ranking.length > 0 && ranking[0].votes > 0 ? ranking[0].player!.name : "暂无"}
            </div>
          </div>
        </div>

        {/* 球员排名 */}
        <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
            <h2 className="text-white font-bold text-lg flex items-center gap-2" style={{ fontFamily: "'Oswald', sans-serif" }}>
              <Trophy className="w-5 h-5 text-yellow-400" />
              球员票数排名
            </h2>
            <div className="flex items-center gap-2">
              <button
                onClick={handleExport}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-orange-400 hover:bg-slate-700 transition-all text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                导出CSV
              </button>
              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-red-400 hover:bg-slate-700 transition-all text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                重置数据
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* 表头 */}
            <div className="grid grid-cols-[3rem_1fr_6rem_1fr_5rem] gap-4 items-center mb-4 px-2 text-xs text-slate-500 uppercase tracking-wider font-semibold">
              <span>排名</span>
              <span>球员</span>
              <span>位置</span>
              <span>票数</span>
              <span className="text-right">占比</span>
            </div>

            {/* 排名列表 */}
            <div className="space-y-2">
              {ranking.map((item, idx) => (
                <div
                  key={item.playerId}
                  className={`grid grid-cols-[3rem_1fr_6rem_1fr_5rem] gap-4 items-center p-3 rounded-lg transition-colors ${
                    idx === 0 ? "bg-yellow-500/5 border border-yellow-500/10" : "hover:bg-slate-800/50"
                  }`}
                >
                  {/* 排名 */}
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold text-sm ${
                    idx < 3 ? medalColors[idx] : "text-slate-500"
                  }`} style={{ fontFamily: "'Oswald', sans-serif" }}>
                    {idx + 1}
                  </div>

                  {/* 球员信息 */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${teamColors[item.player!.team] || "from-slate-500/20 to-slate-600/5 border-slate-500/20"} border flex items-center justify-center shrink-0`}>
                      <span className="text-white font-bold text-xs" style={{ fontFamily: "'Oswald', sans-serif" }}>
                        #{item.player!.number}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-white font-semibold text-sm truncate">{item.player!.name}</div>
                      <div className="text-slate-500 text-xs">{item.player!.team}</div>
                    </div>
                  </div>

                  {/* 位置 */}
                  <div className="text-slate-400 text-sm">
                    {positionLabels[item.player!.position] || item.player!.position}
                  </div>

                  {/* 票数进度条 */}
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-3 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-700"
                        style={{ width: maxVotes > 0 ? `${(item.votes / maxVotes) * 100}%` : "0%" }}
                      />
                    </div>
                    <span className="text-orange-400 font-bold text-sm min-w-[2rem] text-right" style={{ fontFamily: "'Oswald', sans-serif" }}>
                      {item.votes}
                    </span>
                  </div>

                  {/* 百分比 */}
                  <div className="text-slate-400 text-sm text-right">
                    {totalVotes > 0 ? ((item.votes / totalVotes) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 底部 */}
      <footer className="mt-12 border-t border-slate-800/50 py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center text-slate-600 text-sm">
          2025 篮球全明星赛 · 球员人气投票平台
        </div>
      </footer>
    </div>
  );
}
