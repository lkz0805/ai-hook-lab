"use client";

import { useState, useCallback } from "react";
import type { ContentType, HookResult } from "@/types";
import { useHistory } from "@/hooks/useHistory";
import InputPanel from "@/components/InputPanel";
import ResultsGrid from "@/components/ResultsGrid";
import HistoryList from "@/components/HistoryList";

export default function HomePage() {
  const [topic, setTopic] = useState("");
  const [contentType, setContentType] = useState<ContentType>("短视频口播");
  const [loading, setLoading] = useState(false);
  const [hooks, setHooks] = useState<HookResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const { entries, addEntry, clearHistory, mounted } = useHistory();

  const generate = useCallback(async () => {
    if (!topic.trim()) return;
    setLoading(true);
    setError(null);
    setHooks(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: topic.trim(), contentType }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || `请求失败 (${res.status})`);
        return;
      }

      if (!data.hooks || !Array.isArray(data.hooks) || data.hooks.length === 0) {
        setError("未生成有效结果，请换个主题试试");
        return;
      }

      setHooks(data.hooks);
      addEntry(topic.trim(), contentType, data.hooks);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "网络错误";
      setError(`生成失败：${message}`);
    } finally {
      setLoading(false);
    }
  }, [topic, contentType, addEntry]);

  const handleHistorySelect = useCallback(
    (t: string, ct: ContentType) => {
      setTopic(t);
      setContentType(ct);
      setHooks(null);
      setError(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    []
  );

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="text-center pt-12 pb-2 px-4 select-none">
        <h1 className="text-3xl font-bold tracking-tight flex items-center justify-center gap-2.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-neon animate-pulse-dot" />
          AI HOOK Lab
        </h1>
        <p className="text-text-muted text-sm mt-2">
          抖音爆款开头 · 一次生成 5 个风格
        </p>
      </header>

      {/* Input */}
      <InputPanel
        topic={topic}
        setTopic={setTopic}
        contentType={contentType}
        setContentType={setContentType}
        onGenerate={generate}
        loading={loading}
      />

      {/* Error */}
      {error && (
        <div className="w-full max-w-2xl mx-auto px-4 pb-4">
          <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex items-start gap-3">
            <span className="text-red-400 text-sm shrink-0 mt-0.5">⚠</span>
            <div className="min-w-0">
              <p className="text-sm text-red-300">{error}</p>
              <button
                onClick={generate}
                className="mt-2 text-xs text-red-400 hover:text-red-300 underline underline-offset-2 transition-colors"
              >
                重试
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="w-full max-w-4xl mx-auto px-4 py-8">
          <div className="h-4 w-24 bg-surface rounded mb-4 animate-pulse" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-surface p-5 space-y-3"
              >
                <div className="h-5 bg-white/5 rounded w-3/4 animate-pulse" />
                <div className="h-5 bg-white/5 rounded w-1/2 animate-pulse" />
                <div className="flex gap-2 mt-3">
                  <div className="h-5 w-16 bg-white/5 rounded-full animate-pulse" />
                  <div className="h-5 w-20 bg-white/5 rounded-full animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {hooks && <ResultsGrid hooks={hooks} />}

      {/* History */}
      <div className="mt-auto">
        <HistoryList
          entries={entries}
          onSelect={handleHistorySelect}
          onClear={clearHistory}
          mounted={mounted}
        />
      </div>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-text-muted select-none">
        AI HOOK Lab · Powered by DeepSeek
      </footer>
    </main>
  );
}
