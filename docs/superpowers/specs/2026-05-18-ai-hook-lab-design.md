# AI HOOK Lab — 产品与技术设计

## 概述

AI HOOK Lab 是一个单页 AI 文案生成工具。用户输入主题、选择内容类型，AI 一次生成 5 个不同风格的抖音爆款开头 hook，每个结果附带风格标签、点击欲评分（含解释）和推荐理由。

- **目标用户**：抖音内容创作者（口播号、带货号、IP 号、直播号）
- **核心价值**：灵感枯竭时快速获得 5 个可直接使用的高质量 hook 开头
- **不做登录，不做数据库**，所有历史记录存在浏览器 localStorage

---

## 技术栈

| 层 | 选型 |
|---|---|
| 框架 | Next.js 15 (App Router) + TypeScript |
| 样式 | Tailwind CSS 4 |
| AI | DeepSeek API（兼容 OpenAI SDK），通过 `/api/generate` 服务端调用 |
| 存储 | localStorage（历史记录，最多 50 条） |
| 部署 | Vercel，环境变量 `DEEPSEEK_API_KEY` |

---

## 架构：单页直排

```
┌─────────────────────────────┐
│   Header（品牌 + 指示灯）     │
├─────────────────────────────┤
│   InputPanel                │
│   主题输入 + 内容类型选择     │
│   生成按钮 + 快捷示例         │
├─────────────────────────────┤
│   ResultsGrid（生成后出现）   │
│   ┌──────┐ ┌──────┐ ┌────┐ │
│   │Card 1│ │Card 2│ │... │ │
│   └──────┘ └──────┘ └────┘ │
├─────────────────────────────┤
│   HistoryList（底部折叠）     │
└─────────────────────────────┘
```

---

## 文件结构

```
app/
├── layout.tsx              # 全局布局 + metadata（标题 "AI HOOK Lab"）
├── page.tsx                # 主页面，useState 管理状态
├── globals.css             # 全局样式 + 自定义主题变量
├── api/
│   └── generate/
│       └── route.ts        # POST handler，调用 DeepSeek API
├── components/
│   ├── InputPanel.tsx       # 输入表单
│   ├── ResultsGrid.tsx      # 结果网格
│   ├── HookCard.tsx         # 单个结果卡片
│   └── HistoryList.tsx      # 历史记录列表
└── hooks/
    └── useHistory.ts        # localStorage 读写封装
```

无状态管理库 —— React `useState` + `useEffect` 足够。

---

## 组件设计

### Header
- 品牌名 "AI HOOK Lab"，左侧闪烁 `●` 绿色指示灯
- 副标题：一行简短说明 "抖音爆款开头 · 一次生成 5 个风格"

### InputPanel
- **主题输入**：单行 input，placeholder "输入你的视频主题，比如：打工人如何用AI做副业..."
- **内容类型**：4 个 pill 按钮（短视频口播 / 产品带货 / 个人IP / 直播引流），单选
- **生成按钮**：loading 时显示脉冲动画，文案变为"生成中..."
- **快捷示例**：3 个可点击示例，"不会写？试试这些 →"

### HookCard
- 玻璃拟态卡片（`bg-white/5 backdrop-blur border border-white/10`）
- **文案区**：大号展示 hook 全文，可选中复制
- **标签行**：风格标签 pill + 评分数字（颜色编码：≥8 绿 / 6-7 黄 / <6 灰）
- **点击展开**：评分理由 + 推荐理由 + 复制按钮
- **hover**：边框霓虹青发光

### ResultsGrid
- 5 张卡片 staggered 入场动画（依次延迟 80ms）
- 响应式：移动端 1 列，平板 2 列，桌面 3+2 布局

### HistoryList
- 页面底部折叠面板，默认收起
- 标题栏显示 "历史记录 (N)"
- 每条记录：时间戳 + 主题 + 内容类型 + 最高分 hook 片段
- 点击可回填到输入区并滚动到顶部
- 右上角清空按钮

---

## API 设计

### POST /api/generate

```
Request:
{
  "topic": string,
  "contentType": "短视频口播" | "产品带货" | "个人IP" | "直播引流"
}

Response (200):
{
  "hooks": [
    {
      "text": "string",
      "style": "string",
      "score": number,       // 1-10
      "scoreReason": "string",
      "reason": "string"
    }
  ]
}

Response (500/502):
{
  "error": "string"         // 用户可读的错误描述
}
```

### Prompt 设计要点

- System prompt 设定角色：抖音爆款文案专家
- 要求输出 JSON 数组，5 个对象，字段严格匹配
- 要求 5 个风格有显著差异，不重复
- 评分标准：基于抖音算法特性（前 3 秒完播率、互动引导力）
- 兜底处理：route.ts 中 try-catch，JSON 解析失败返回 502

### 安全性

- `DEEPSEEK_API_KEY` 仅在 `route.ts` 服务端通过 `process.env` 读取
- 前端不 import / 读取任何环境变量
- API route 不做用户认证

---

## 视觉规范

| 属性 | 值 |
|---|---|
| 底色 | `#0f0f0f`（近黑） |
| 卡片底色 | `rgba(255,255,255,0.05)` + backdrop-blur |
| 主强调色（霓虹青） | `#00f5a0` |
| 辅助色（紫） | `#7c3aed` |
| 正文字体 | Inter（Google Fonts） |
| 显示字体 | 系统等宽（评分、标签） |

---

## 边界情况与错误处理

| 场景 | 处理 |
|---|---|
| API Key 未配置 | 500 → 提示 "未配置 API Key，请在 Vercel 环境变量中设置 DEEPSEEK_API_KEY" |
| DeepSeek 超时/网络错误 | 30s 超时 → "生成失败，请稍后重试" + 重试按钮 |
| AI 返回非 JSON | route.ts fallback 解析 → 502 "模型响应异常，请重试" |
| 输入为空 | 生成按钮置灰，placeholder 引导 |
| 生成结果 < 5 个 | 有几个展示几个，不做补齐 |
| localStorage 满 | try-catch，失败时 toast 提示 "历史记录未保存" |
| 历史过多 | 保留最近 50 条，超出自动清理 |
| Vercel 冷启动 | loading 动画可覆盖额外 2-3 秒 |

---

## 不做的事

- 不做登录 / 注册 / 用户系统
- 不做数据库持久化
- 不做内容类型多选（保持单选，减少复杂度）
- 不做 hook 编辑 / 收藏 / 分享（可在后续迭代加）
- 不做多平台选择（首发只做抖音）
- 不做暗色/亮色切换（只做暗色）
- 不做 SEO / ISR（纯客户端交互工具）

---

## 部署

1. 创建 GitHub 仓库，推送代码
2. Vercel 连接仓库，自动识别 Next.js
3. 在 Vercel 设置环境变量 `DEEPSEEK_API_KEY`
4. 部署完成
