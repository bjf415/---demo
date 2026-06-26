import Image from "next/image";
import { Check, Dumbbell } from "lucide-react";
import type { AIPosterResult } from "@/types";

export function AiPosterCard({ poster }: { poster: AIPosterResult }) {
  return (
    <div
      className="relative aspect-[3/4] overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10"
      role="img"
      aria-label={`${poster.title} 活动海报`}
    >
      <Image
        src={poster.imageUrl}
        alt=""
        fill
        className="object-cover object-center"
        sizes="400px"
        priority
      />

      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/15" />

      <div className="relative z-10 flex h-full flex-col p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-600 shadow-lg shadow-blue-600/40">
              <Dumbbell className="size-4 text-white" />
            </div>
            <div>
              <p className="text-[10px] font-bold tracking-[0.2em] text-blue-300">
                YIDA FITNESS
              </p>
              <p className="text-sm font-semibold text-white">易达健身</p>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-1 text-xs font-bold text-white shadow-md">
            {poster.badge}
          </span>
        </div>

        <div className="flex-1" />

        <div className="space-y-4">
          <div>
            <div className="mb-2 h-1 w-12 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
            <h3 className="text-2xl font-black leading-tight tracking-tight text-white sm:text-[1.65rem]">
              {poster.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-white/80">
              {poster.subtitle}
            </p>
          </div>

          <ul className="space-y-2">
            {poster.highlights.map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/25 ring-1 ring-emerald-400/50">
                  <Check className="size-3 text-emerald-400" strokeWidth={3} />
                </span>
                <span className="text-sm font-medium text-white/95">{item}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-stretch gap-3">
            <div className="flex flex-col justify-center rounded-xl border border-white/15 bg-black/35 px-4 py-3 backdrop-blur-sm">
              <span className="text-[10px] font-medium uppercase tracking-wider text-blue-300/90">
                LIMITED OFFER
              </span>
              <span className="text-xl font-black text-white sm:text-2xl">
                {poster.priceTag}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3 text-center shadow-lg shadow-blue-600/35">
              <p className="text-sm font-bold leading-snug text-white">
                {poster.cta}
              </p>
            </div>
          </div>

          <p className="text-center text-[10px] text-white/40">
            易达 AI 私教增长系统 · 智能营销海报
          </p>
        </div>
      </div>
    </div>
  );
}
