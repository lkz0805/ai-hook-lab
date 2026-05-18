"use client";

import type { HistoryEntry, ContentType } from "@/types";

function topHook(entry: HistoryEntry) {
  if (!entry.hooks.length) return null;
  return entry.hooks.reduce((a, b) => (a.score > b.score ? a : b));
}

function formatTime(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin} 分钟前`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} 小时前`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay} 天前`;
  return d.toLocaleDateString("zh-CN");
}

interface HistoryListProps {
  entries: HistoryEntry[];
  onSelect: (topic: string, contentType: ContentType) => void;
  onClear: () => void;
  mounted: boolean;
}

export default function HistoryList({ entries, onSelect, onClear, mounted }: HistoryListProps) {
  if (!mounted) return null;
  if (entries.length === 0) return null;

  return (
    <section className="w-full max-w-2xl mx-auto px-4 pb-16">
      <details className="group">
        <summary className="flex items-center justify-between cursor-pointer py-3
                            text-sm text-text-muted hover:text-text-secondary transition-colors
                            list-none">
          <span>历史记录 ({entries.length})</span>
          <span className="text-xs transition-transform group-open:rotate-180">▼</span>
        </summary>

        <div className="mt-2 space-y-2">
          {entries.map((entry) => {
            const best = topHook(entry);
            return (
              <button
                key={entry.id}
                onClick={() => onSelect(entry.topic, entry.contentType)}
                className="w-full text-left p-3 rounded-lg border border-border bg-surface
                           hover:border-border-hover transition-all duration-150"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-text-primary truncate">{entry.topic}</p>
                    <p className="text-xs text-text-muted mt-0.5">
                      {entry.contentType} · {formatTime(entry.createdAt)}
                    </p>
                  </div>
                  {best && (
                    <span className={`shrink-0 text-xs font-mono font-semibold px-2 py-0.5 rounded-full
                      ${best.score >= 8 ? "text-neon bg-neon-dim" : "text-text-muted bg-white/5"}`}>
                      {best.score}/10
                    </span>
                  )}
                </div>
                {best && (
                  <p className="text-xs text-text-secondary mt-1.5 truncate">{best.text}</p>
                )}
              </button>
            );
          })}

          <button
            onClick={onClear}
            className="w-full py-2 text-xs text-text-muted hover:text-red-400 transition-colors"
          >
            清空全部历史
          </button>
        </div>
      </details>
    </section>
  );
}
