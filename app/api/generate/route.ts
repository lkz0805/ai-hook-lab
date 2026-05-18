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

    const hooks: HookResult[] = parsed.hooks.map((h) => ({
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
