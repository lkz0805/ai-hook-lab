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
