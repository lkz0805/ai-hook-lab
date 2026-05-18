"use client";

import { useState } from "react";
import type { HookResult } from "@/types";

function scoreColor(score: number): string {
  if (score >= 8) return "text-neon";
  if (score >= 6) return "text-yellow-400";
  return "text-text-muted";
}

interface HookCardProps {
  hook: HookResult;
  index: number;
}

export default function HookCard({ hook, index }: HookCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(hook.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div
      className="animate-card-in rounded-xl border border-border bg-surface backdrop-blur p-5 cursor-pointer
                 transition-all duration-200 hover:border-neon/30 hover:shadow-[0_0_20px_rgba(0,245,160,0.08)]"
      style={{ animationDelay: `${index * 80}ms` }}
      onClick={() => setExpanded(!expanded)}
    >
      {/* Hook text */}
      <p className="text-lg leading-relaxed text-text-primary mb-3 select-all">
        {hook.text}
      </p>

      {/* Tags row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs
                         bg-neon-dim text-neon border border-neon/20 font-mono">
          {hook.style}
        </span>
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs
                         border font-mono font-semibold ${scoreColor(hook.score)}`}
              style={{
                backgroundColor:
                  hook.score >= 8 ? "rgba(0,245,160,0.1)" :
                  hook.score >= 6 ? "rgba(250,204,21,0.1)" :
                  "rgba(107,107,107,0.1)",
                borderColor:
                  hook.score >= 8 ? "rgba(0,245,160,0.25)" :
                  hook.score >= 6 ? "rgba(250,204,21,0.25)" :
                  "rgba(107,107,107,0.2)",
              }}>
          点击欲 {hook.score}/10
        </span>
      </div>

      {/* Expanded detail */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-border space-y-2 animate-card-in">
          <div>
            <span className="text-xs text-text-muted">评分理由</span>
            <p className="text-sm text-text-secondary mt-0.5">{hook.scoreReason}</p>
          </div>
          <div>
            <span className="text-xs text-text-muted">推荐理由</span>
            <p className="text-sm text-text-secondary mt-0.5">{hook.reason}</p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); handleCopy(); }}
            className="mt-2 inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg
                       bg-white/5 border border-border hover:bg-white/10 hover:border-border-hover
                       transition-colors"
          >
            {copied ? "已复制" : "复制文案"}
          </button>
        </div>
      )}
    </div>
  );
}
