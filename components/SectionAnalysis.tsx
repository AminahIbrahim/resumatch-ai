import type { SectionFinding } from "@/lib/types";

const STATUS_STYLES: Record<SectionFinding["status"], string> = {
  strong: "bg-marker-mint/15 text-marker-mint border-marker-mint/30",
  watch: "bg-marker-yellow/15 text-marker-yellow border-marker-yellow/30",
  weak: "bg-marker-coral/15 text-marker-coral border-marker-coral/30",
};

const STATUS_LABEL: Record<SectionFinding["status"], string> = {
  strong: "Strong",
  watch: "Watch",
  weak: "Weak",
};

export function SectionAnalysis({ findings }: { findings: SectionFinding[] }) {
  return (
    <div className="divide-y divide-ink-700">
      {findings.map((finding, i) => (
        <div key={finding.title + i} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
          <span
            className={`highlighter-chip shrink-0 border ${STATUS_STYLES[finding.status]}`}
          >
            {STATUS_LABEL[finding.status]}
          </span>
          <div>
            <p className="text-sm font-medium text-paper-100">{finding.title}</p>
            <p className="mt-1 text-sm text-paper-500">{finding.detail}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
