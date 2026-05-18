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
