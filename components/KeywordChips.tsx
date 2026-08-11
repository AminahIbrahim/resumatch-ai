interface KeywordChipsProps {
  matched: string[];
  missing: string[];
}

export function KeywordChips({ matched, missing }: KeywordChipsProps) {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-marker-yellow" />
          <h3 className="field-label">Matched keywords ({matched.length})</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {matched.length === 0 && (
            <p className="text-sm text-paper-500">No overlap detected yet.</p>
          )}
          {matched.map((word) => (
            <span
              key={word}
              className="highlighter-chip bg-marker-yellow/15 text-marker-yellow border border-marker-yellow/30"
            >
              {word}
            </span>
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-marker-coral" />
          <h3 className="field-label">Missing keywords ({missing.length})</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {missing.length === 0 && (
            <p className="text-sm text-paper-500">Full coverage — nice work.</p>
          )}
          {missing.map((word) => (
            <span
              key={word}
              className="highlighter-chip bg-marker-coral/10 text-marker-coral border border-marker-coral/30"
            >
              {word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
