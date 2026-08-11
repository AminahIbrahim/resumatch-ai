"use client";

interface ScoreGaugeProps {
  label: string;
  value: number; // 0-100
  size?: number;
  accent?: "mint" | "yellow" | "coral";
  emphasis?: boolean;
}

const ACCENT_MAP = {
  mint: { stroke: "#5EEAD4", track: "#1B3733" },
  yellow: { stroke: "#F5D742", track: "#403B1E" },
  coral: { stroke: "#FF6B6B", track: "#3A2323" },
};

export function ScoreGauge({
  label,
  value,
  size = 132,
  accent = "mint",
  emphasis = false,
}: ScoreGaugeProps) {
  const stroke = emphasis ? 10 : 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, value));
  const offset = circumference - (clamped / 100) * circumference;
  const colors = ACCENT_MAP[accent];

  return (
    <div
      className="flex flex-col items-center gap-2"
      role="img"
      aria-label={`${label}: ${clamped} out of 100`}
    >
      <div
        className="relative"
        style={{ width: size, height: size }}
      >
        <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colors.track}
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={colors.stroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            className="animate-fill-arc"
            style={
              {
                "--circumference": circumference,
                "--offset": offset,
                strokeDashoffset: circumference,
              } as React.CSSProperties
            }
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center" aria-hidden="true">
          <span
            className={`font-mono font-medium tabular-nums ${
              emphasis ? "text-3xl" : "text-xl"
            }`}
          >
            {clamped}
          </span>
          <span className="text-[10px] text-paper-500 font-mono">/ 100</span>
        </div>
      </div>
      <span className="field-label text-center" aria-hidden="true">{label}</span>
    </div>
  );
}
