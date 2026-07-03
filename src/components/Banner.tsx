import { Flame } from "lucide-react";

export default function Banner() {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#1a0a00] via-[#2d1400] to-[#0a0e17] border border-orange-500/20">
      {/* 装饰元素 */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-4 left-8 w-32 h-32 rounded-full bg-orange-500 blur-3xl" />
        <div className="absolute bottom-4 right-12 w-24 h-24 rounded-full bg-yellow-500 blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-orange-600/20 blur-3xl" />
      </div>

      {/* 篮球纹理线 */}
      <div className="absolute top-0 right-0 w-64 h-full opacity-5">
        <svg viewBox="0 0 200 200" className="w-full h-full">
          <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="2" className="text-orange-400" />
          <path d="M 100 10 Q 130 100 100 190" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-orange-400" />
          <path d="M 100 10 Q 70 100 100 190" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-orange-400" />
          <line x1="10" y1="100" x2="190" y2="100" stroke="currentColor" strokeWidth="1.5" className="text-orange-400" />
        </svg>
      </div>

      <div className="relative z-10 px-8 py-10 md:px-12 md:py-14 flex flex-col items-center text-center">
        <div className="flex items-center gap-3 mb-4">
          <Flame className="w-8 h-8 text-orange-400 animate-pulse" />
          <span className="text-orange-400 font-semibold tracking-widest text-sm uppercase">
            2025 全明星赛
          </span>
          <Flame className="w-8 h-8 text-orange-400 animate-pulse" />
        </div>

        <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-yellow-300 to-orange-500 leading-tight tracking-tight"
          style={{ fontFamily: "'Oswald', sans-serif" }}
        >
          ALL-STAR VOTE
        </h1>

        <p className="mt-3 text-lg md:text-xl text-orange-200/70 font-medium tracking-wide">
          篮球全明星赛 · 球员人气投票
        </p>

        <div className="mt-6 flex items-center gap-6 text-sm text-slate-400">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            <span>投票进行中</span>
          </div>
          <div>20位候选人</div>
          <div>4支战队</div>
        </div>
      </div>
    </div>
  );
}
