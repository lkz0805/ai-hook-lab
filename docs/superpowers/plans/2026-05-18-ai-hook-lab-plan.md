# AI HOOK Lab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a single-page Next.js app that generates 5 Douyin hook copywriting variants via DeepSeek API, with glassmorphism dark UI and localStorage history.

**Architecture:** Single-page vertical layout — InputPanel → ResultsGrid (5 HookCards) → HistoryList. One API route `/api/generate` proxies DeepSeek with server-side API key. React useState for state, custom useHistory hook for localStorage.

**Tech Stack:** Next.js 15 (App Router), TypeScript, Tailwind CSS 4, DeepSeek API via `openai` SDK, Vercel deployment.

---

## File Map

| File | Responsibility |
|---|---|
| `app/globals.css` | Tailwind import + dark theme CSS variables + animations |
| `app/layout.tsx` | Root layout, Inter font, metadata |
| `app/page.tsx` | Main page: orchestrates state, renders all components |
| `app/api/generate/route.ts` | POST handler, DeepSeek call, JSON parse + error handling |
| `types/index.ts` | Shared TypeScript types |
| `hooks/useHistory.ts` | localStorage read/write/prune hook |
| `components/InputPanel.tsx` | Topic input, content type pills, generate button, examples |
| `components/HookCard.tsx` | Individual hook result card with expand/copy |
| `components/ResultsGrid.tsx` | Grid layout for 5 cards with staggered animation |
| `components/HistoryList.tsx` | Collapsible history panel |
| `.env.local.example` | Template for required env vars |

---

### Task 1: Scaffold Next.js Project

**Files:**
- Create: Next.js project (in-place)
- Create: `.env.local.example`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

- [ ] **Step 1: Initialize Next.js with TypeScript and Tailwind**

Run:
```bash
cd "c:/Users/32274/Desktop/123" && npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias="@/*" --use-npm --no-turbopack 2>&1
```

Expected: Project scaffolds successfully. When prompted to overwrite existing files, answer "yes".

- [ ] **Step 2: Install additional dependencies**

Run:
```bash
cd "c:/Users/32274/Desktop/123" && npm install openai 2>&1
```

Expected: `openai` package installed (DeepSeek uses OpenAI-compatible API).

- [ ] **Step 3: Create `.env.local.example`**

Create file `c:/Users/32274/Desktop/123/.env.local.example`:
```
DEEPSEEK_API_KEY=sk-your-deepseek-api-key
```

- [ ] **Step 4: Replace `app/globals.css` with dark theme**

Read `app/globals.css` to see what create-next-app generated, then replace all content with:

```css
@import "tailwindcss";

@theme {
  --color-bg: #0f0f0f;
  --color-surface: rgba(255, 255, 255, 0.05);
  --color-neon: #00f5a0;
  --color-neon-dim: rgba(0, 245, 160, 0.15);
  --color-purple: #7c3aed;
  --color-purple-dim: rgba(124, 58, 237, 0.15);
  --color-text-primary: #f1f1f1;
  --color-text-secondary: #a0a0a0;
  --color-text-muted: #6b6b6b;
  --color-border: rgba(255, 255, 255, 0.08);
  --color-border-hover: rgba(255, 255, 255, 0.15);
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
}

body {
  background-color: var(--color-bg);
  color: var(--color-text-primary);
  font-family: var(--font-sans);
  -webkit-font-smoothing: antialiased;
}

/* Staggered card entrance */
@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.animate-card-in {
  animation: card-in 0.4s ease-out both;
}

/* Pulsing dot */
@keyframes pulse-dot {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.3; }
}

.animate-pulse-dot {
  animation: pulse-dot 2s ease-in-out infinite;
}

/* Generate button pulse while loading */
@keyframes btn-pulse {
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 245, 160, 0.4); }
  50% { box-shadow: 0 0 0 8px rgba(0, 245, 160, 0); }
}

.animate-btn-pulse {
  animation: btn-pulse 1.5s ease-in-out infinite;
}
```

- [ ] **Step 5: Replace `app/layout.tsx`**

Read `app/layout.tsx` to see what was generated, then replace all content with:

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI HOOK Lab — 抖音爆款开头生成器",
  description: "输入主题，AI 一次生成 5 个不同风格的开头 hook，附带风格标签、点击欲评分和推荐理由",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen bg-bg text-text-primary antialiased">
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 6: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git init && git add -A && git commit -m "feat: scaffold Next.js project with dark theme and OpenAI SDK"
```

---

### Task 2: Create Shared Types

**File:**
- Create: `types/index.ts`

- [ ] **Step 1: Write types file**

Create file `c:/Users/32274/Desktop/123/types/index.ts`:

```ts
export type ContentType = "短视频口播" | "产品带货" | "个人IP" | "直播引流";

export interface HookResult {
  text: string;
  style: string;
  score: number;
  scoreReason: string;
  reason: string;
}

export interface GenerateRequest {
  topic: string;
  contentType: ContentType;
}

export interface GenerateResponse {
  hooks: HookResult[];
  error?: string;
}

export interface HistoryEntry {
  id: string;
  topic: string;
  contentType: ContentType;
  hooks: HookResult[];
  createdAt: string;
}
```

- [ ] **Step 2: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add types/index.ts && git commit -m "feat: add shared TypeScript types"
```

---

### Task 3: Create useHistory Hook

**File:**
- Create: `hooks/useHistory.ts`

- [ ] **Step 1: Write useHistory hook**

Create file `c:/Users/32274/Desktop/123/hooks/useHistory.ts`:

```ts
"use client";

import { useState, useEffect, useCallback } from "react";
import { HistoryEntry, HookResult, ContentType } from "@/types";

const STORAGE_KEY = "ai-hook-lab-history";
const MAX_ENTRIES = 50;

function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    const trimmed = entries.slice(0, MAX_ENTRIES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    return true;
  } catch {
    return false;
  }
}

export function useHistory() {
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setEntries(loadHistory());
    setMounted(true);
  }, []);

  const addEntry = useCallback(
    (topic: string, contentType: ContentType, hooks: HookResult[]) => {
      const entry: HistoryEntry = {
        id: crypto.randomUUID(),
        topic,
        contentType,
        hooks,
        createdAt: new Date().toISOString(),
      };
      setEntries((prev) => {
        const next = [entry, ...prev];
        saveHistory(next);
        return next;
      });
      return entry;
    },
    []
  );

  const clearHistory = useCallback(() => {
    setEntries([]);
    saveHistory([]);
  }, []);

  return { entries, addEntry, clearHistory, mounted };
}
```

- [ ] **Step 2: Verify TypeScript compiles**

Run:
```bash
cd "c:/Users/32274/Desktop/123" && npx tsc --noEmit --pretty 2>&1 | head -30
```

Expected: No type errors (or only pre-existing scaffold ones).

- [ ] **Step 3: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add hooks/useHistory.ts && git commit -m "feat: add useHistory hook with localStorage persistence"
```

---

### Task 4: Create API Route

**File:**
- Create: `app/api/generate/route.ts`

- [ ] **Step 1: Write the API route**

Create directory and file `c:/Users/32274/Desktop/123/app/api/generate/route.ts`:

```ts
import { NextResponse } from "next/server";
import OpenAI from "openai";
import type { HookResult } from "@/types";

const SYSTEM_PROMPT = `你是抖音爆款文案专家，专门为创作者设计高点击率的开头 Hook。

用户会给你一个主题和内容类型，你需要生成 5 个不同风格的开头 Hook。要求：
1. 每个 Hook 必须风格差异显著（如：悬念反转型、痛点直击型、反常识型、情感共鸣型、利益承诺型等，但不限于这几种）
2. 每个 Hook 长度 15-40 字，适合抖音口播/字幕展示
3. 必须贴合抖音平台特性：开头3秒留住用户

请严格按以下 JSON 格式输出，不要带 markdown 代码块标记：
{
  "hooks": [
    {
      "text": "Hook 文案",
      "style": "风格名称（4-6字）",
      "score": 8,
      "scoreReason": "评分理由（20字内）",
      "reason": "推荐理由（30字内）"
    }
  ]
}

评分标准（1-10）：
- 前3秒完播率潜力（权重40%）
- 互动引导力（点赞/评论/转发意愿，权重30%）
- 受众覆盖面（权重20%）
- 独特性/记忆点（权重10%）`;

function buildUserPrompt(topic: string, contentType: string): string {
  return `请为主题"${topic}"生成 5 个${contentType}类型的抖音开头 Hook。`;
}

export async function POST(request: Request) {
  const apiKey = process.env.DEEPSEEK_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "未配置 API Key，请在 Vercel 环境变量中设置 DEEPSEEK_API_KEY" },
      { status: 500 }
    );
  }

  let body: { topic?: string; contentType?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  const { topic, contentType } = body;
  if (!topic || typeof topic !== "string" || topic.trim().length === 0) {
    return NextResponse.json({ error: "请输入主题" }, { status: 400 });
  }
  if (!contentType || typeof contentType !== "string") {
    return NextResponse.json({ error: "请选择内容类型" }, { status: 400 });
  }

  const client = new OpenAI({
    apiKey,
    baseURL: "https://api.deepseek.com",
    timeout: 30000,
  });

  try {
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: buildUserPrompt(topic.trim(), contentType) },
      ],
      temperature: 0.9,
      max_tokens: 2048,
    });

    const raw = completion.choices[0]?.message?.content?.trim();
    if (!raw) {
      return NextResponse.json(
        { error: "模型返回为空，请重试" },
        { status: 502 }
      );
    }

    let parsed: { hooks?: HookResult[] };
    try {
      parsed = JSON.parse(raw);
    } catch {
      const cleaned = raw
        .replace(/```json\s*/gi, "")
        .replace(/```\s*/g, "")
        .trim();
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        return NextResponse.json(
          { error: "模型响应解析失败，请重试" },
          { status: 502 }
        );
      }
    }

    if (!parsed.hooks || !Array.isArray(parsed.hooks) || parsed.hooks.length === 0) {
      return NextResponse.json(
        { error: "模型未生成有效结果，请重试" },
        { status: 502 }
      );
    }

    const hooks: HookResult[] = parsed.hooks.map((h: Record<string, unknown>) => ({
      text: String(h.text ?? ""),
      style: String(h.style ?? "通用"),
      score: Math.min(10, Math.max(1, Number(h.score) || 5)),
      scoreReason: String(h.scoreReason ?? ""),
      reason: String(h.reason ?? ""),
    }));

    return NextResponse.json({ hooks });
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "未知错误";
    return NextResponse.json(
      { error: `生成失败：${message}` },
      { status: 500 }
    );
  }
}
```

- [ ] **Step 2: Verify no TypeScript issues with the route**

Run:
```bash
cd "c:/Users/32274/Desktop/123" && npx tsc --noEmit --pretty 2>&1 | head -30
```

Expected: No new errors from the route file.

- [ ] **Step 3: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add app/api/generate/route.ts && git commit -m "feat: add DeepSeek API route with JSON parsing fallback"
```

---

### Task 5: Create HookCard Component

**File:**
- Create: `components/HookCard.tsx`

- [ ] **Step 1: Write HookCard component**

Create file `c:/Users/32274/Desktop/123/components/HookCard.tsx`:

```tsx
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
```

- [ ] **Step 2: Verify types**

Run:
```bash
cd "c:/Users/32274/Desktop/123" && npx tsc --noEmit --pretty 2>&1 | head -30
```

Expected: No new errors.

- [ ] **Step 3: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add components/HookCard.tsx && git commit -m "feat: add HookCard with glassmorphism, expand/copy, score coloring"
```

---

### Task 6: Create ResultsGrid Component

**File:**
- Create: `components/ResultsGrid.tsx`

- [ ] **Step 1: Write ResultsGrid component**

Create file `c:/Users/32274/Desktop/123/components/ResultsGrid.tsx`:

```tsx
import type { HookResult } from "@/types";
import HookCard from "./HookCard";

interface ResultsGridProps {
  hooks: HookResult[];
}

export default function ResultsGrid({ hooks }: ResultsGridProps) {
  return (
    <section className="w-full max-w-4xl mx-auto px-4 py-8">
      <h2 className="text-sm text-text-muted uppercase tracking-wider mb-4">
        生成结果 ({hooks.length})
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hooks.map((hook, i) => (
          <HookCard key={i} hook={hook} index={i} />
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add components/ResultsGrid.tsx && git commit -m "feat: add ResultsGrid with responsive 1-2-3 column layout"
```

---

### Task 7: Create InputPanel Component

**File:**
- Create: `components/InputPanel.tsx`

- [ ] **Step 1: Write InputPanel component**

Create file `c:/Users/32274/Desktop/123/components/InputPanel.tsx`:

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add components/InputPanel.tsx && git commit -m "feat: add InputPanel with type pills, examples, Enter-to-submit"
```

---

### Task 8: Create HistoryList Component

**File:**
- Create: `components/HistoryList.tsx`

- [ ] **Step 1: Write HistoryList component**

Create file `c:/Users/32274/Desktop/123/components/HistoryList.tsx`:

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add components/HistoryList.tsx && git commit -m "feat: add HistoryList with collapsible panel and relative timestamps"
```

---

### Task 9: Create Main Page

**File:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Write main page orchestrating all components**

Read `app/page.tsx` to see what was generated, then replace all content with:

```tsx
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
```

- [ ] **Step 2: Verify full TypeScript compilation**

Run:
```bash
cd "c:/Users/32274/Desktop/123" && npx tsc --noEmit --pretty 2>&1 | head -40
```

Expected: No type errors.

- [ ] **Step 3: Commit**

```bash
cd "c:/Users/32274/Desktop/123" && git add app/page.tsx && git commit -m "feat: wire up main page with all components and error/loading states"
```

---

### Task 10: Verify and Final Integration

- [ ] **Step 1: Run TypeScript check on the full project**

```bash
cd "c:/Users/32274/Desktop/123" && npx tsc --noEmit --pretty 2>&1 | head -40
```

Expected: No type errors.

- [ ] **Step 2: Start the dev server**

```bash
cd "c:/Users/32274/Desktop/123" && npm run dev &
```

Wait 5 seconds for the server to start.

- [ ] **Step 3: Test the API route via curl (health check)**

```bash
curl -s -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"topic":"test","contentType":"短视频口播"}' 2>&1 | head -5
```

Expected: If `DEEPSEEK_API_KEY` is set, returns hooks JSON. If not set, returns `{"error":"未配置 API Key..."}` with status 500. Either response confirms the route works.

- [ ] **Step 4: Verify the page renders**

```bash
curl -s http://localhost:3000 2>&1 | head -20
```

Expected: HTML containing "AI HOOK Lab" and the page structure.

- [ ] **Step 5: Final commit**

```bash
cd "c:/Users/32274/Desktop/123" && git status && git add -A && git commit -m "chore: final integration and verification"
```

---

### Task 11: Deploy to Vercel

- [ ] **Step 1: Create GitHub repository**

Create a new repo on GitHub (e.g., `ai-hook-lab`), then:

```bash
cd "c:/Users/32274/Desktop/123" && git remote add origin https://github.com/<your-username>/ai-hook-lab.git && git branch -M main && git push -u origin main
```

- [ ] **Step 2: Import to Vercel**

1. Go to https://vercel.com/new
2. Import the GitHub repository
3. Vercel auto-detects Next.js — no config needed
4. Add environment variable: `DEEPSEEK_API_KEY` = your DeepSeek API key
5. Click Deploy

- [ ] **Step 3: Verify production deployment**

Open the Vercel deployment URL and test:
1. Page loads with dark theme
2. Enter a topic and click generate
3. 5 hook cards appear (or error if key not set)
4. History persists across browser refreshes
