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
