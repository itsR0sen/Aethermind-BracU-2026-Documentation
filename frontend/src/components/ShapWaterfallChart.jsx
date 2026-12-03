import React from 'react';

export const ShapWaterfallChart = ({ factors }) => {
  const maxAbs = Math.max(...factors.map((f) => Math.abs(f.impactPts)), 20);

  return (
    <div className="space-y-3">
      {factors.map((factor, idx) => {
        const isPositive = factor.impactPts >= 0;
        const widthPct = Math.max(
          8,
          Math.round((Math.abs(factor.impactPts) / maxAbs) * 100)
        );

        return (
          <div key={idx} className="space-y-1">
            <div className="flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-[#121A17]">
                <span className="rounded-sm bg-[#F1F3EF] px-1.5 py-0.5 text-[11px] font-medium text-[#5A6661]">
                  {factor.category}
                </span>
                <span className="font-medium">{factor.label}</span>
              </div>
              <span
                className={`font-mono tabular-nums shrink-0 font-semibold ${
                  isPositive ? 'text-[#0E5A47]' : 'text-[#B91C1C]'
                }`}
              >
                {isPositive ? `+${factor.impactPts}` : factor.impactPts} pts
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F1F3EF]">
              <div
                className={`h-full rounded-full ${
                  isPositive ? 'bg-[#0E5A47]' : 'bg-[#B91C1C]'
                }`}
                style={{ width: `${widthPct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
