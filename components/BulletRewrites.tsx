import type { BulletRewrite } from "@/lib/types";

export function BulletRewrites({ items }: { items: BulletRewrite[] }) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-paper-500">
        No bullet lines detected in the resume to rewrite. Add &ldquo;-&rdquo; or
        &ldquo;•&rdquo; prefixed lines under Experience and re-run the analysis.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item, i) => (
        <div key={i} className="card p-4">
          <p className="field-label mb-3">{item.section}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-ink-600 bg-ink-900/60 p-3">
              <p className="mb-1.5 text-[11px] font-mono uppercase tracking-wide text-paper-500">
                Original
              </p>
              <p className="text-sm text-paper-300">{item.original}</p>
            </div>
            <div className="rounded-lg border border-marker-mint/25 bg-marker-mint/5 p-3">
              <p className="mb-1.5 text-[11px] font-mono uppercase tracking-wide text-marker-mint">
                Rewritten
              </p>
              <p className="text-sm text-paper-100">{item.rewritten}</p>
            </div>
          </div>
          {item.keywordsInjected.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1.5">
              {item.keywordsInjected.map((k) => (
                <span
                  key={k}
                  className="highlighter-chip bg-marker-yellow/15 text-marker-yellow border border-marker-yellow/30"
                >
                  + {k}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
