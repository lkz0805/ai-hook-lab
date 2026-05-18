"use client";

import type { ContentType } from "@/types";

const CONTENT_TYPES: { value: ContentType; label: string }[] = [
  { value: "短视频口播", label: "短视频口播" },
  { value: "产品带货", label: "产品带货" },
  { value: "个人IP", label: "个人IP" },
  { value: "直播引流", label: "直播引流" },
];

const EXAMPLES = [
  "打工人如何用AI做副业",
  "30天学会手机摄影",
  "租房改造200块搞定",
];

interface InputPanelProps {
  topic: string;
  setTopic: (v: string) => void;
  contentType: ContentType;
  setContentType: (v: ContentType) => void;
  onGenerate: () => void;
  loading: boolean;
}

export default function InputPanel({
  topic,
  setTopic,
  contentType,
  setContentType,
  onGenerate,
  loading,
}: InputPanelProps) {
  const canGenerate = topic.trim().length > 0 && !loading;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && canGenerate) {
      onGenerate();
    }
  };

  return (
    <section className="w-full max-w-2xl mx-auto px-4 py-12">
      {/* Topic input */}
      <div className="relative">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入你的视频主题，比如：打工人如何用AI做副业..."
          className="w-full bg-surface border border-border rounded-xl px-5 py-4 text-lg
                     text-text-primary placeholder:text-text-muted
                     focus:outline-none focus:border-neon/40 focus:shadow-[0_0_20px_rgba(0,245,160,0.06)]
                     transition-all duration-200"
          autoFocus
        />
      </div>

      {/* Content type pills */}
      <div className="flex flex-wrap gap-2 mt-4">
        {CONTENT_TYPES.map((ct) => (
          <button
            key={ct.value}
            onClick={() => setContentType(ct.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200
              ${contentType === ct.value
                ? "bg-neon-dim text-neon border border-neon/30"
                : "bg-surface text-text-secondary border border-border hover:border-border-hover hover:text-text-primary"
              }`}
          >
            {ct.label}
          </button>
        ))}
      </div>

      {/* Generate button */}
      <button
        onClick={onGenerate}
        disabled={!canGenerate}
        className={`mt-6 w-full py-4 rounded-xl text-base font-semibold transition-all duration-200
          ${canGenerate
            ? "bg-neon text-black hover:bg-neon/90 active:scale-[0.98]"
            : "bg-surface text-text-muted border border-border cursor-not-allowed"
          }
          ${loading ? "animate-btn-pulse" : ""}`}
      >
        {loading ? "生成中..." : "生成 5 个 Hook"}
      </button>

      {/* Quick examples */}
      <div className="mt-5 text-center">
        <span className="text-xs text-text-muted">不会写？试试这些 → </span>
        {EXAMPLES.map((ex) => (
          <button
            key={ex}
            onClick={() => setTopic(ex)}
            className="ml-1.5 text-xs text-text-secondary hover:text-neon underline underline-offset-2
                       decoration-dotted transition-colors"
          >
            {ex}
          </button>
        ))}
      </div>
    </section>
  );
}
